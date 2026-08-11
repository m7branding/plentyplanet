'use strict';

// Sets the "probability of success" (Slagingskans / verwachte omzet) for each
// stage of the default CRM pipeline, per the client's request:
//   Leads       ->  5%
//   Qualified   -> 10%
//   Opportunity -> 15%
//   Proposal    -> 40%
//   Won         -> 100%
//
// Safe by default: run with no flags to DRY-RUN (prints what would change).
// Pass --apply to actually write the changes to the live database.
//
// Usage:
//   ODOO_URL=https://plenty-planet.odoo.com ODOO_LOGIN=... ODOO_PASSWORD=... \
//     node scripts/update-stage-probabilities.js [--apply]

const { OdooClient } = require('./odoo-client');

// Odoo's out-of-the-box default pipeline ships stages named "New", "Qualified",
// "Proposition", "Won". This client's stage names may differ (e.g. "Leads",
// "Opportunity", "Proposal") -- match loosely and report anything unmatched
// instead of guessing.
const TARGETS = [
  { match: /^lead|^new$/i, label: 'Leads', probability: 5 },
  { match: /qualif/i, label: 'Qualified', probability: 10 },
  { match: /opportunit/i, label: 'Opportunity', probability: 15 },
  { match: /propos/i, label: 'Proposal', probability: 40 },
  { match: /^won$/i, label: 'Won', probability: 100 },
];

async function main() {
  const apply = process.argv.includes('--apply');
  const client = new OdooClient();
  await client.authenticate();

  const stages = await client.searchRead('crm.stage', [], ['id', 'name', 'probability', 'is_won', 'sequence'], {
    order: 'sequence asc',
  });

  console.log(`Found ${stages.length} crm.stage record(s):`);
  for (const s of stages) {
    console.log(`  [${s.id}] "${s.name}" — current probability: ${s.probability}% (is_won=${s.is_won})`);
  }
  console.log('');

  const plan = [];
  const unmatchedTargets = [];
  for (const target of TARGETS) {
    const stage = stages.find((s) => target.match.test(s.name));
    if (!stage) {
      unmatchedTargets.push(target);
      continue;
    }
    if (stage.probability !== target.probability) {
      plan.push({ stage, target });
    }
  }

  if (unmatchedTargets.length) {
    console.warn('WARNING: could not confidently match these targets to an existing stage name:');
    for (const t of unmatchedTargets) console.warn(`  - ${t.label} (${t.probability}%)`);
    console.warn('Check the actual stage names above and adjust TARGETS in this script if needed.\n');
  }

  if (!plan.length) {
    console.log('Nothing to change — all matched stages already have the target probability.');
    return;
  }

  console.log(apply ? 'Applying changes:' : 'DRY RUN — would apply these changes (pass --apply to write them):');
  for (const { stage, target } of plan) {
    console.log(`  "${stage.name}" [${stage.id}]: ${stage.probability}% -> ${target.probability}%`);
  }

  if (!apply) {
    console.log('\nNo changes written. Re-run with --apply once the plan above looks correct.');
    return;
  }

  for (const { stage, target } of plan) {
    await client.write('crm.stage', [stage.id], { probability: target.probability });
    console.log(`  wrote "${stage.name}" -> ${target.probability}%`);
  }
  console.log('\nDone.');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
