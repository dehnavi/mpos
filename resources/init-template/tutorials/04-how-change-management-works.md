---
id: tutorial-04-how-change-management-works
title: "How Change Management Works"
type: onboarding
status: stable
owner: mpos
created_at: {{date}}
updated_at: {{date}}
tags: [tutorial, onboarding, change-management]
related:
  - 03-how-planning-works.md
  - ../.mpos/rules/planning-rules.md
  - ../.mpos/templates/change-request.md
  - ../.mpos/templates/change-report.md
---

# How Change Management Works

Track a change that touches requirements or more than one document with a **change
request** (before) and a **change report** (after). Single-section typo fixes do not
need this.

## Change request

```bash
mpos doc create change-request "Add SSO login support"
```

Creates `changes/requests/CR-001-add-sso-login-support.md`. Fill in motivation, affected
documents, proposed section-level edits, and impact.

## Edits

Use `mpos doc update` (and `mpos doc create` for new epics/stories/decisions). Stay
inside the files listed in `## Affected Documents`.

```bash
mpos doc create epic "Enterprise SSO"
mpos doc create story "Configure SAML IdP" --epic EPIC-002
mpos doc update --id prd --section "Requirements" --file ./sso-requirement.md
mpos doc create decision "Use passport-saml for SSO"
```

## Change report

```bash
mpos doc create change-report "Add SSO login support"
```

Fill the report from the Git diff (`mpos doc diff --id CR-001` and related ids). There
is no generator command. Set the request `status` to `applied` when you are done:

```bash
mpos doc update --id CR-001 --status applied
mpos doctor
```

## Next Steps

- [How Conflicts Work](05-how-conflicts-work.md)
