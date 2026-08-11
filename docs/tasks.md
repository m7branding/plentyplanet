# Requested changes — status

Client: Plenty Planet (https://plenty-planet.odoo.com)

All three changes below are **live and verified** on the production instance as of this
writing.

## 1. Stage probabilities (Slagingskans / verwachte omzet)

| Stage | Target probability | Status |
|---|---|---|
| Leads | 5% | done |
| Qualified | 10% | done |
| Opportunity | 15% | done |
| Proposal | 40% | done |
| Won | 100% | done |

**How it's implemented.** This Odoo version has no static `probability` field on
`crm.stage` — CRM uses Predictive Lead Scoring (a trained statistical model) to compute
`probability` per lead instead, so there was no single field to just set per stage.

Instead, `scripts/setup-stage-probability-automations.js` created one **Automation Rule**
per stage (Settings > Technical > Automation Rules, developer mode) — trigger "Stage is
set to `<stage>`" → action "set `probability` to `<value>`". These fire only on the
transition *into* a stage, not on every save, so they set the default and then get out of
the way.

Verified end-to-end via RPC: moving a test lead into each of the 5 stages set the exact
target probability, then deleted the test leads.

## 2. Manual probability override per lead

Confirmed this needs **no configuration change** — it already works. `crm.lead.probability`
is a plain, non-readonly stored field; a user can type over it any time (the % next to the
stage on the opportunity form has an automatic/manual toggle already built into Odoo).

Verified via RPC: created a test lead, let the stage automation set its probability, then
manually overwrote it — including saving unrelated field changes afterward — and the
manual value stuck (it's only reset if the lead's stage changes again).

## 3. Pipeline filter buttons for the five solutions

1. Solar Car Parks
2. Solar Parks
3. Solar on Roof
4. Battery Storage
5. Zero Emission Hubs

**Status: done**, implemented as tag-based one-click filters (Option A from the original
plan — see below for why, and for Option B if always-visible header buttons are wanted
instead).

- `scripts/setup-solution-tags.js --apply` created the missing `crm.tag` records. Two of
  the five already existed on this instance: **"Solar on Roof"** and **"Battery Storage"**
  — reused as-is. The other three (Solar Car Parks, Solar Parks, Zero Emission Hubs) were
  created new.
- `scripts/setup-pipeline-solution-filters.js --apply` added the five tags as filter
  buttons in the Pipeline's search bar (click the dropdown arrow next to the search box →
  "Filters"), right below "Open Opportunities". Verified in a live browser session: all
  five appear, and clicking "Solar Car Parks" adds a filter chip and filters the kanban.

**Open item — please confirm:** there's an existing tag **"Solar Carport"** (and "Solar
Carport subsidie") that's very close to but not the same as the requested "Solar Car
Parks". I left it alone and created "Solar Car Parks" as a separate new tag per your
literal spec, rather than renaming/merging existing tagged deals into it. Let us know if
you'd rather consolidate "Solar Carport" → "Solar Car Parks" (would need re-tagging
whatever's currently on "Solar Carport").

**Also note:** none of the newly created tags are applied to any existing
leads/opportunities yet — they only affect new tagging going forward, or you can bulk-tag
current pipeline records via the list view.

## How to reproduce / extend

```bash
export ODOO_URL=https://plenty-planet.odoo.com
export ODOO_LOGIN=hello@m7branding.com
export ODOO_PASSWORD='...'

node scripts/setup-stage-probability-automations.js        # dry run
node scripts/setup-stage-probability-automations.js --apply

node scripts/setup-solution-tags.js                          # dry run
node scripts/setup-solution-tags.js --apply

node scripts/setup-pipeline-solution-filters.js               # dry run
node scripts/setup-pipeline-solution-filters.js --apply
```

All three are idempotent — safe to re-run; they skip anything already in place.
