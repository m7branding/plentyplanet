# Requested changes — status

Client: Plenty Planet (https://plenty-planet.odoo.com)

## 1. Stage probabilities (Slagingskans / verwachte omzet)

| Stage | Target probability |
|---|---|
| Leads | 5% |
| Qualified | 10% |
| Opportunity | 15% |
| Proposal | 40% |
| Won | 100% |

**Status: blocked.** Script ready at `scripts/update-stage-probabilities.js` (dry-run by
default, `--apply` to write). Not yet run — see "Blocked on credentials" below.

## 2. Manual probability override per lead

Odoo's CRM already supports this out of the box: on an opportunity form, the probability
percentage next to the stage has an automatic/manual toggle — clicking the value lets a
user type a number, which pins it until the record moves stage or is recomputed on demand.
This normally requires no configuration change.

**Status: needs verification against this instance.** Two things can suppress the manual
override in practice and need to be checked once logged in:
- *Settings → CRM → Leads Scoring* (Predictive Lead Scoring) — if this recomputes
  probability aggressively, confirm the manual value still sticks after a save/reload.
- Any Studio customization that made the probability field readonly.

If manual override turns out to be blocked, the fix is to keep Predictive Lead Scoring for
new/moved leads but stop it from silently overwriting a value the user just typed — Odoo
tracks this via the `automated_probability` vs `probability` field pair. No code changes
are expected to be necessary; this is a one-line diagnosis once we're in.

## 3. Pipeline filter buttons for the five solutions

1. Solar Car Parks
2. Solar Parks
3. Solar on Roof
4. Battery Storage
5. Zero Emission Hubs

**Status: blocked.** Script ready at `scripts/setup-solution-tags.js` to create these as
`crm.tag` records (dry-run by default, `--apply` to create). See
`docs/pipeline-filter-buttons.md` for the two ways to expose them as filters in the
Pipeline view, and which one to use depends on how "filter buttons" should look —
flagged as an open question there.

## Blocked on credentials

The provided login (`hello@m7branding.com`) was rejected by Odoo's web login with
"Wrong login/password". The provided password string is 40 hex characters, which reads
like an **Odoo API key** rather than an account password — API keys authenticate
RPC/API calls in some contexts but do not work as the interactive/RPC-login password
via `common.login`, which is what all scripts in this repo use.

Next step: confirm/reset the real account password (or supply different working
credentials for an admin/CRM-capable user), export them as environment variables, and
run:

```bash
export ODOO_URL=https://plenty-planet.odoo.com
export ODOO_LOGIN=hello@m7branding.com
export ODOO_PASSWORD='...'
node scripts/update-stage-probabilities.js       # dry run
node scripts/update-stage-probabilities.js --apply
node scripts/setup-solution-tags.js              # dry run
node scripts/setup-solution-tags.js --apply
```
