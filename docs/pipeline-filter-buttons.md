# Pipeline filter buttons for the five solutions

**Status: implemented (Option A).** `scripts/setup-pipeline-solution-filters.js` added
all five as one-click filters in the Pipeline's Filters menu. This doc is kept for
context on the decision and as a guide to Option B, in case always-visible header
buttons (rather than one click into the Filters menu) turn out to be what's wanted.

Goal: from the Pipeline (CRM) kanban view, let users filter opportunities by which of
Plenty Planet's five solutions they're about:

1. Solar Car Parks
2. Solar Parks
3. Solar on Roof
4. Battery Storage
5. Zero Emission Hubs

There are two ways to do this in Odoo, and the right one depends on what "filter
buttons" should look like:

## Option A — Tags + a small search-view extension (implemented)

`scripts/setup-solution-tags.js` creates a `crm.tag` for each solution, and
`scripts/setup-pipeline-solution-filters.js` adds a small `ir.ui.view` extension
(inheriting the Pipeline's search view) that turns those five tags into named entries
in the Filters menu — same place as the built-in "My Pipeline" / "Open Opportunities"
filters, one click to toggle. Tags also render as small colored labels directly on each
kanban card, so the current solution is visible at a glance without opening the record.

Remaining manual step: open each opportunity (or bulk-edit via list view) and set its
Tags field — the filters only affect records that are actually tagged.

This needed one small, upgrade-safe view extension (not a hand-edit of the base view) —
see the script for the exact XML.

## Option B — Always-visible toggle buttons (custom, like "My Pipeline")

If the ask is specifically for permanent one-click buttons *always visible* above the
kanban (the way "My Pipeline" / "Open Opportunities" appear), that's a different UI
element — Odoo's `<filter>` search-view entries — and needs a small customization:

- Either build it in **Odoo Studio** (Settings → Studio, if the Studio app is enabled
  on this instance) by adding 5 filters to the Pipeline search view, each with a domain
  like `[('tag_ids', 'in', [<tag_id>])]`.
- Or a minimal custom module inheriting `crm.view_crm_case_opportunities_filter` to add
  the same `<filter>` elements via XML.

Studio is the faster/no-code path if it's available on this Odoo plan; the module route
is more portable but needs a deploy.

## Open question

Confirm with the client which of these they mean by "filter buttons" — tag-based
one-click filtering (Option A, nothing further to build once tags exist and are applied)
or permanent toggle buttons in the header bar (Option B, needs Studio or a small module).
The stage-probability and tag-creation scripts in this repo don't depend on this choice;
only the last step (surfacing the buttons) does.
