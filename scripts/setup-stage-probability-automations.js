'use strict';

// This Odoo version has no static `probability` field on crm.stage — CRM uses
// Predictive Lead Scoring (a trained model) to compute probability per lead instead.
// To get the client's requested fixed probability per stage (while still letting
// users manually override it per lead — crm.lead.probability is a plain editable
// field, so that part needs no setup), this creates one Automation Rule per stage:
// trigger "Stage is set to <stage>" -> Python action `record.write({'probability': X})`.
// Automation Rules only fire on the actual stage transition, not on every save, so a
// manual override made afterwards (while the lead stays in that stage) is untouched.
//
// Safe by default: run with no flags to DRY-RUN. Pass --apply to create the rules.
// Idempotent: skips any stage that already has a rule with the expected name.
//
// Usage:
//   ODOO_URL=https://plenty-planet.odoo.com ODOO_LOGIN=... ODOO_PASSWORD=... \
//     node scripts/setup-stage-probability-automations.js [--apply]

const { OdooClient } = require('./odoo-client');

const TARGETS = [
  { match: /^lead|^new$/i, label: 'Leads', probability: 5 },
  { match: /qualif/i, label: 'Qualified', probability: 10 },
  { match: /opportunit/i, label: 'Opportunity', probability: 15 },
  { match: /propos/i, label: 'Proposal', probability: 40 },
  { match: /^won$/i, label: 'Won', probability: 100 },
];

function ruleName(stageName, probability) {
  return `Set probability: ${stageName} = ${probability}%`;
}

async function main() {
  const apply = process.argv.includes('--apply');
  const client = new OdooClient();
  await client.authenticate();

  const [leadModel] = await client.searchRead('ir.model', [['model', '=', 'crm.lead']], ['id']);
  if (!leadModel) throw new Error('Could not find the crm.lead model.');

  const stages = await client.searchRead('crm.stage', [], ['id', 'name'], { order: 'sequence asc' });
  console.log(`Found ${stages.length} crm.stage record(s): ${stages.map((s) => s.name).join(', ')}\n`);

  const existingRules = await client.searchRead(
    'base.automation',
    [['model_id', '=', leadModel.id], ['trigger', '=', 'on_stage_set']],
    ['id', 'name', 'trg_field_ref']
  );

  const plan = [];
  for (const target of TARGETS) {
    const stage = stages.find((s) => target.match.test(s.name));
    if (!stage) {
      console.warn(`WARNING: no stage found matching "${target.label}" — skipping.`);
      continue;
    }
    const name = ruleName(stage.name, target.probability);
    const already = existingRules.find((r) => r.trg_field_ref === stage.id);
    if (already) {
      console.log(`Already exists for "${stage.name}": "${already.name}" [automation ${already.id}] — skipping.`);
      continue;
    }
    plan.push({ stage, target, name });
  }

  if (!plan.length) {
    console.log('\nNothing to do — every stage already has a probability automation rule.');
    return;
  }

  console.log(apply ? '\nCreating automation rules:' : '\nDRY RUN — would create these automation rules (pass --apply to create them):');
  for (const p of plan) console.log(`  "${p.stage.name}" -> ${p.target.probability}%  ("${p.name}")`);

  if (!apply) {
    console.log('\nNo rules created. Re-run with --apply once this looks correct.');
    return;
  }

  for (const p of plan) {
    const actionId = await client.create('ir.actions.server', {
      name: p.name,
      model_id: leadModel.id,
      usage: 'base_automation',
      state: 'code',
      code: `record.write({'probability': ${p.target.probability}})`,
    });
    const autoId = await client.create('base.automation', {
      name: p.name,
      model_id: leadModel.id,
      trigger: 'on_stage_set',
      trg_field_ref: p.stage.id,
      action_server_ids: [[4, actionId]],
      active: true,
    });
    console.log(`  created "${p.stage.name}": action=${actionId} automation=${autoId}`);
  }
  console.log('\nDone. Verify under Settings > Technical > Automation Rules (developer mode).');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
