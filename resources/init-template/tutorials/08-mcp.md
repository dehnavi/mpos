---
id: tutorial-08-mcp
title: "MCP for AI assistants"
type: onboarding
status: stable
owner: mpos
created_at: {{date}}
updated_at: {{date}}
tags: [tutorial, onboarding, mcp, ai]
related:
  - 07-ai-safe-usage.md
  - ../.mpos/rules/ai-safety-rules.md
---

# MCP for AI assistants

`mpos mcp` speaks the Model Context Protocol over stdio. Point Cursor, Claude Desktop, or any MCP client at an initialized workspace.

## Run

```bash
mpos mcp --root /absolute/path/to/this/workspace
markdownmpos mcp --root /absolute/path/to/this/workspace --ai
mpos mcp --root /absolute/path/to/this/workspace --readonly
```

Reads and writes are on. `--readonly` turns writes off. `--ai` adds `complete_section`, which drafts text using `.mpos/config.json` → `ai` and does not save.

## Client config

```json
{
  "mcpServers": {
    "mpos": {
      "command": "mpos",
      "args": ["mcp", "--root", "/absolute/path/to/this/workspace"]
    }
  }
}
```

## Safe edit loop

1. `get_document` with the document id (`prd`, `EPIC-001`, …) and keep `revision`.
2. Change one `##` section (or `status`) with `update_document`, passing that `revision`.
3. If you get a revision mismatch, read again — another process changed the file.
4. Do not invent headings. Do not pass `--force` (MCP has no force flag).

Resource URIs look like `mpos://doc/STORY-001`.
