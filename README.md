# Plenty Planet — Odoo CRM configuration

Scripts and docs for the CRM pipeline changes requested for the Plenty Planet Odoo
instance (https://plenty-planet.odoo.com). See `docs/tasks.md` for full status — all
three requested changes are live and verified as of this writing.

## What's here

- `scripts/odoo-client.js` — minimal Odoo JSON-RPC client (auth via env vars, no
  credentials ever committed).
- `scripts/setup-stage-probability-automations.js` — creates one Automation Rule per
  pipeline stage that sets the stage's success probability (this Odoo version has no
  static per-stage probability field — see `docs/tasks.md` for why). Dry-run by
  default; `--apply` to write.
- `scripts/setup-solution-tags.js` — creates the five solution tags. Dry-run by
  default; `--apply` to write.
- `scripts/setup-pipeline-solution-filters.js` — adds those five tags as one-click
  filters in the Pipeline's Filters menu, via a small search-view extension. Dry-run
  by default; `--apply` to write.
- `scripts/verify-login.js` — browser-based login sanity check (Playwright).
- `docs/tasks.md` — status of each requested change, plus one open question (an
  existing "Solar Carport" tag vs. the requested "Solar Car Parks").
- `docs/pipeline-filter-buttons.md` — the two ways to implement the solution filters
  and why the tag-based one was used.

## Running the scripts

None of these need to be committed anywhere or deployed — run them locally against the
live instance:

```bash
export ODOO_URL=https://plenty-planet.odoo.com
export ODOO_LOGIN=hello@m7branding.com
export ODOO_PASSWORD='...'          # real account password, not an API key

node scripts/setup-stage-probability-automations.js   # dry run — prints the plan
node scripts/setup-stage-probability-automations.js --apply

node scripts/setup-solution-tags.js                     # dry run — prints the plan
node scripts/setup-solution-tags.js --apply

node scripts/setup-pipeline-solution-filters.js          # dry run — prints the plan
node scripts/setup-pipeline-solution-filters.js --apply
```

Every write script defaults to a dry run and only touches the live database with
`--apply`, since this targets a production client instance. All three are idempotent —
safe to re-run; they skip anything already in place.
