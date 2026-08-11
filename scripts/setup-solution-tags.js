'use strict';

// Creates the CRM tags used to filter the Pipeline by Plenty Planet's five
// solutions. Once these tags exist and are applied to leads/opportunities,
// Odoo's Pipeline kanban search bar exposes them as one-click filters under
// "Tags" (see docs/pipeline-filter-buttons.md for the always-visible-button
// alternative, which needs a small view change instead of just data).
//
// Safe by default: run with no flags to DRY-RUN (prints what would be created).
// Pass --apply to actually create the missing tags.
//
// Usage:
//   ODOO_URL=https://plenty-planet.odoo.com ODOO_LOGIN=... ODOO_PASSWORD=... \
//     node scripts/setup-solution-tags.js [--apply]

const { OdooClient } = require('./odoo-client');

const SOLUTION_TAGS = [
  'Solar Car Parks',
  'Solar Parks',
  'Solar on Roof',
  'Battery Storage',
  'Zero Emission Hubs',
];

async function main() {
  const apply = process.argv.includes('--apply');
  const client = new OdooClient();
  await client.authenticate();

  const existing = await client.searchRead('crm.tag', [], ['id', 'name']);
  const existingNames = new Set(existing.map((t) => t.name.trim().toLowerCase()));

  const toCreate = SOLUTION_TAGS.filter((name) => !existingNames.has(name.trim().toLowerCase()));

  console.log(`Found ${existing.length} existing crm.tag record(s).`);
  if (!toCreate.length) {
    console.log('All five solution tags already exist — nothing to do.');
    return;
  }

  console.log(apply ? 'Creating tags:' : 'DRY RUN — would create these tags (pass --apply to create them):');
  for (const name of toCreate) console.log(`  - ${name}`);

  if (!apply) {
    console.log('\nNo tags created. Re-run with --apply once this looks correct.');
    return;
  }

  for (const name of toCreate) {
    const id = await client.create('crm.tag', { name });
    console.log(`  created "${name}" [${id}]`);
  }
  console.log('\nDone. Apply these tags to existing opportunities as appropriate, then see');
  console.log('docs/pipeline-filter-buttons.md for how to surface them as pipeline filters.');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
