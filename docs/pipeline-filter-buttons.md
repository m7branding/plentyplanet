# Pipeline filter buttons for the five solutions

Goal: from the Pipeline (CRM) kanban view, let users filter opportunities by which of
Plenty Planet's five solutions they're about:

1. Solar Car Parks
2. Solar Parks
3. Solar on Roof
4. Battery Storage
5. Zero Emission Hubs

There are two ways to do this in Odoo, and the right one depends on what "filter
buttons" should look like:

## Option A — Tags (recommended default, zero code)

`scripts/setup-solution-tags.js` creates a `crm.tag` for each solution. Once opportunities
are tagged, Odoo's Pipeline search bar already lets a user click into the search box and
filter by "Tags" in one or two clicks, and active tag filters show as removable chips
above the kanban. Tags also render as small colored labels directly on each kanban card,
so the current solution is visible at a glance without opening the record.

Setup after creating the tags:
1. Open each opportunity (or bulk-edit via list view) and set its Tags field.
2. Optionally add "Tags" as a default group-by so the pipeline is pre-split by solution.

This is the standard Odoo pattern and needs no view/module changes — just data (the tags)
plus tagging the records.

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
