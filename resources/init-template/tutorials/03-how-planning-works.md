---
id: tutorial-03-how-planning-works
title: "How Planning Works"
type: onboarding
status: stable
owner: mpos
created_at: {{date}}
updated_at: {{date}}
tags: [tutorial, onboarding, planning]
related:
  - 02-how-docs-work.md
  - ../.mpos/rules/planning-rules.md
---

# How Planning Works

MPOS planning artifacts form a strict hierarchy:

```
Roadmap
  └─ Epic
       └─ Story
            └─ Task

Sprint ── references Stories/Tasks for that iteration
```

Full rules: [`.mpos/rules/planning-rules.md`](../.mpos/rules/planning-rules.md).

## Creating an Epic

```bash
mpos doc create epic "Team Workspaces"
```

This creates `planning/epics/EPIC-001-team-workspaces.md` from
`.mpos/templates/epic.md` and assigns the next `EPIC-NNN` ID. Add a roadmap row
yourself if you keep an epic index.

## Creating a Story

```bash
mpos doc create story "Create a new workspace" --epic EPIC-001
```

Creates `planning/stories/STORY-001-create-a-new-workspace.md` with `epic: EPIC-001`.
Link it from the epic `## Stories` section when you want the reverse pointer.

## Creating Tasks

```bash
mpos doc create task "Implement workspace creation API" --story STORY-001
```

Creates `tasks/backlog/TASK-001-implement-workspace-creation-api.md` with
`story: STORY-001` and `epic: EPIC-001` (inherited from the story).

## Sprints & the Roadmap

```bash
mpos doc create sprint "Sprint 1 — Workspace Foundations"
```

That creates `planning/sprints/SPRINT-001-sprint-1-workspace-foundations.md`. Put story
and task ids in `## Scope` and set `sprint:` on those documents with `mpos doc update`.

`planning/roadmap.md` is the index of Epics and milestones — see
[`.mpos/rules/planning-rules.md`](../.mpos/rules/planning-rules.md) §4. It is not
edited directly for individual stories/tasks/sprints.

## Moving Tasks Through Statuses

A task's `status` field and the directory it lives in (`tasks/backlog|active|blocked|done`)
must always match. Use:

```bash
mpos doc update --id TASK-001 --status active
```

Then move the file from `tasks/backlog/` to `tasks/active/` so the folder matches
`status`. There is no combined `task move` command.

## Full Example

```bash
mpos doc create epic "Team Workspaces"
mpos doc create story "Create a new workspace" --epic EPIC-001
mpos doc create task "Implement workspace creation API" --story STORY-001
mpos doc create sprint "Sprint 1 — Workspace Foundations"
mpos doc update --id TASK-001 --status active
mpos status
```

After this, `.mpos/examples/` shows what each of these documents looks like once filled
in with real content — use them as a reference for tone and structure.

## Next Steps

- [How Change Management Works](04-how-change-management-works.md)
- [How Conflicts Work](05-how-conflicts-work.md)
