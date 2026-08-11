'use strict';

// Adds the five solution tags as one-click filter buttons in the Pipeline's
// search bar (Filters menu), right next to the built-in "My Pipeline" /
// "Open Opportunities" filters. Implemented as a small view extension
// (an <xpath> inserted into the Pipeline's search view) rather than editing
// the base view directly, so it survives Odoo upgrades and can be removed
// independently by deleting this one ir.ui.view record.
//
// Requires scripts/setup-solution-tags.js to have been run first (--apply) —
// this script errors out listing any tag it can't find instead of guessing.
//
// Safe by default: run with no flags to DRY-RUN. Pass --apply to create the view.
// Idempotent: skips if a view with the expected name already exists.
//
// Usage:
//   ODOO_URL=https://plenty-planet.odoo.com ODOO_LOGIN=... ODOO_PASSWORD=... \
//     node scripts/setup-pipeline-solution-filters.js [--apply]

const { OdooClient } = require('./odoo-client');

const SOLUTION_TAGS = [
  'Solar Car Parks',
  'Solar Parks',
  'Solar on Roof',
  'Battery Storage',
  'Zero Emission Hubs',
];

const VIEW_NAME = 'crm.lead.search.opportunity.pp.solution.filters';
const ANCHOR_FILTER = 'open_opportunities'; // the built-in "Open Opportunities" filter

function filterXmlName(tagName) {
  return 'filter_tag_' + tagName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function main() {
  const apply = process.argv.includes('--apply');
  const client = new OdooClient();
  await client.authenticate();

  const existingView = await client.searchRead('ir.ui.view', [['name', '=', VIEW_NAME]], ['id']);
  if (existingView.length) {
    console.log(`View "${VIEW_NAME}" already exists [id ${existingView[0].id}] — nothing to do.`);
    return;
  }

  const tags = await client.searchRead('crm.tag', [['name', 'in', SOLUTION_TAGS]], ['id', 'name']);
  const missing = SOLUTION_TAGS.filter((n) => !tags.some((t) => t.name === n));
  if (missing.length) {
    throw new Error(
      `Missing tag(s): ${missing.join(', ')}. Run "node scripts/setup-solution-tags.js --apply" first.`
    );
  }

  const searchView = await client.searchRead(
    'ir.ui.view',
    [['model', '=', 'crm.lead'], ['type', '=', 'search'], ['name', 'like', 'opportunity']],
    ['id', 'name'],
    { limit: 1 }
  );
  if (!searchView.length) {
    throw new Error('Could not find the Pipeline (crm.lead opportunity) search view to extend.');
  }
  const baseViewId = searchView[0].id;
  console.log(`Extending search view "${searchView[0].name}" [id ${baseViewId}].`);

  const filters = SOLUTION_TAGS.map((name) => {
    const tag = tags.find((t) => t.name === name);
    return `    <filter string="${escapeXml(name)}" name="${filterXmlName(name)}" domain="[('tag_ids','in', [${tag.id}])]"/>`;
  }).join('\n');

  const arch = `<xpath expr="//filter[@name='${ANCHOR_FILTER}']" position="after">\n    <separator/>\n${filters}\n  </xpath>`;

  console.log(apply ? '\nCreating view extension:' : '\nDRY RUN — would create this view extension (pass --apply to create it):');
  console.log(arch);

  if (!apply) {
    console.log('\nNo view created. Re-run with --apply once this looks correct.');
    return;
  }

  const viewId = await client.create('ir.ui.view', {
    name: VIEW_NAME,
    model: 'crm.lead',
    inherit_id: baseViewId,
    mode: 'extension',
    active: true,
    arch,
  });
  console.log(`\nCreated view [id ${viewId}]. Filter buttons now appear in the Pipeline's Filters menu.`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
