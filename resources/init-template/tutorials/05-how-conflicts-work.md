---
id: tutorial-05-how-conflicts-work
title: "How Conflicts & Drift Detection Work"
type: onboarding
status: stable
owner: mpos
created_at: {{date}}
updated_at: {{date}}
tags: [tutorial, onboarding, conflicts]
related:
  - 04-how-change-management-works.md
  - ../.mpos/rules/conflict-rules.md
---

# How Conflicts & Drift Detection Work

There is no `mpos conflict scan` command. Use:

```bash
mpos doctor
mpos doc validate
mpos search --marker CONFLICT
mpos search --marker OPEN_QUESTION
```

`doctor` / `doc validate` check frontmatter, headings, relative links, and duplicate
ids. They do not infer contradictory prose. Humans (or an MCP client) still mark
contradictions with `[CONFLICT]`.

## `[CONFLICT]` blocks

```markdown
> [CONFLICT] (2026-06-12, warning)
> Contradicts `docs/business-rules.md` § Workspace limits (1 workspace on the free tier).

- **[BUSINESS_RULE]** Free-tier orgs may create up to 3 workspaces.
```

Fix the underlying text, then delete the block. Do not delete only the marker.

## Next Steps

- [How the Browser IDE Works](06-how-browser-ide-works.md)
- [AI-Safe Usage](07-ai-safe-usage.md)
