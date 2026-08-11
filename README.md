# Plenty Planet — Odoo CRM configuration

Scripts and docs for a small set of CRM pipeline changes requested for the Plenty Planet
Odoo instance (https://plenty-planet.odoo.com). See `docs/tasks.md` for the current status
of each requested change — as of this writing, work is **blocked on valid Odoo
credentials** (see that file for details).

## What's here

- `scripts/odoo-client.js` — minimal Odoo JSON-RPC client (auth via env vars, no
  credentials ever committed).
- `scripts/update-stage-probabilities.js` — sets the pipeline stage success
  probabilities. Dry-run by default; `--apply` to write.
- `scripts/setup-solution-tags.js` — creates the five solution tags used for pipeline
  filtering. Dry-run by default; `--apply` to write.
- `scripts/verify-login.js` — browser-based login sanity check (Playwright), for
  anything that genuinely needs the interactive UI rather than the API.
- `docs/tasks.md` — status of each requested change.
- `docs/pipeline-filter-buttons.md` — the two ways to implement the solution filters,
  and an open question on which one the client wants.

## Running the scripts

None of these need to be committed anywhere or deployed — run them locally against the
live instance:

```bash
export ODOO_URL=https://plenty-planet.odoo.com
export ODOO_LOGIN=hello@m7branding.com
export ODOO_PASSWORD='...'          # real account password, not an API key

node scripts/update-stage-probabilities.js        # dry run — prints the plan
node scripts/update-stage-probabilities.js --apply

node scripts/setup-solution-tags.js                # dry run — prints the plan
node scripts/setup-solution-tags.js --apply
```

Every write script defaults to a dry run and only touches the live database with
`--apply`, since this targets a production client instance.
