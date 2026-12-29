<!-- MPOS TEMPLATE: change-report | placeholders use {{...}} | see .mpos/rules/markdown-rules.md -->
<!-- Fill this after the matching change request is applied. -->
---
id: "{{id}}"
title: "{{title}}"
type: change-report
status: final
owner: "{{owner}}"
created_at: {{date}}
updated_at: {{date}}
tags: []
related:
  - "{{change_request_id}}"
---

# {{title}}

## Summary

_(Auto-generated: one paragraph describing the overall change.)_

## Files Changed

| File | Change Type | Sections Changed |
|------|-------------|--------------------|
| _(path)_ | _(addition/modification/removal)_ | _(section names)_ |

## Additions

- _(New documents or sections created.)_

## Modifications

- _(Existing sections that were edited, with a one-line diff summary each.)_

## Removals

- _(Content removed, with justification.)_

## Unresolved Questions

- _(Any `[OPEN_QUESTION]` markers still open across affected documents.)_

## Recommended Actions

- _(Follow-up actions a human should take — e.g. "review EPIC-003 scope", "schedule
  ADR review".)_

## Conflicts Detected

- _(Output of `mpos doctor` / `mpos search --marker CONFLICT .`, if any.)_

## Related Documents

- [Change Request {{change_request_id}}](../requests/{{change_request_id}}-{{change_request_slug}}.md)
