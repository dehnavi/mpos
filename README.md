# MPOS

**Docs:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS keeps product docs and planning as ordinary Markdown files in your repo. There is no database. You and your tools read and edit the same files.

The CLI is `mpos`. `markdownmpos` is the same command. Node.js 18 or newer.

This project is **open source** (MIT). Fork it, change it, and develop it however you like.

## Install

```bash
npm install markdownmpos
```

That is enough. From the project folder you can run it with `npx mpos`. To put `mpos` on your PATH:

```bash
npm install -g markdownmpos
```

Package: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

## Try it

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` does not overwrite files that already exist. Living docs (`docs/prd.md` and the rest) are created once; later you edit a single `##` section with `mpos doc update`.

## Commands

| Command | What it does |
|---------|----------------|
| `mpos init` | Set up the folders and templates |
| `mpos doctor` | Check the workspace |
| `mpos status` | Counts, sprint, Git |
| `mpos doc create` | epic, story, task, sprint, decision, change-request, change-report |
| `mpos doc update` | One section and/or `status` |
| `mpos doc validate` | Schema, headings, links |
| `mpos doc diff` | Git diff for one id |
| `mpos search` | Text or markers |
| `mpos ide` | Local browser UI |
| `mpos ai` | Optional local LLM |
| `mpos mcp` | MCP for AI assistants (read and write) |

There is no `mpos plan` or `mpos conflict scan`. Change a task with `mpos doc update --id TASK-001 --status active`.

## Connect MCP

`mpos mcp` speaks the [Model Context Protocol](https://modelcontextprotocol.io) over **stdio**. Point Cursor, Claude Desktop, or any MCP client at an **initialized** workspace. Use an **absolute** path for `--root`.

Reads and writes are on by default. `--readonly` turns writes off. `--ai` adds the `complete_section` tool (draft only; it does not save).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

`command` can be `mpos` or `markdownmpos`. If the binary is not on PATH, use `npx`:

```json
{
  "mcpServers": {
    "mpos": {
      "command": "npx",
      "args": ["-y", "markdownmpos", "mcp", "--root", "/absolute/path/to/workspace"]
    }
  }
}
```

### Cursor

Project file `.cursor/mcp.json`, or the user file `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "mpos": {
      "command": "mpos",
      "args": ["mcp", "--root", "/absolute/path/to/workspace"]
    }
  }
}
```

Restart Cursor (or reload MCP) after you save the file.

### Claude Desktop

Edit the Claude config (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`) and use the same `mcpServers` block. Restart Claude Desktop.

### Tools and a safe edit

| Tool | Role |
|------|------|
| `list_documents` | List docs, optional type filter |
| `get_document` | Load one doc and its `revision` |
| `search_documents` | Search text or markers |
| `validate_workspace` | Schema, headings, links |
| `workspace_status` | Counts and sprint |
| `update_document` | One `##` section and/or `status` (needs `revision`) |
| `create_document` | New epic / story / task / … |
| `complete_section` | Draft text when you passed `--ai` |

1. Call `get_document` (`prd`, `EPIC-001`, …) and keep `revision`.
2. Change one `##` section (or `status`) with `update_document` and that `revision`.
3. On a revision mismatch, read again — something else changed the file.
4. Do not invent headings. MCP has no `--force`.

Resources look like `mpos://doc/STORY-001`.

## Connect AI

AI is optional. It talks to a **local** server: Ollama, LM Studio, or any OpenAI-compatible HTTP API. Nothing is sent to a cloud model unless you point `--url` at one.

1. Start the server (Ollama default: `http://127.0.0.1:11434`, LM Studio often `http://127.0.0.1:1234`).
2. Enable it in the workspace:

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai config --provider openai-compatible --url http://127.0.0.1:1234 --model local-model
```

3. Check the connection:

```bash
mpos ai models
mpos ai config
```

4. Draft a section (this prints text; it does not write the file):

```bash
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

Then save with `mpos doc update` if you want it in the Markdown.

`--disable` turns AI off without deleting the settings. Interactive chat: `mpos ai interactive`.

To let an MCP client draft the same way, add `--ai` to the MCP args. `complete_section` still does not write; the client must call `update_document` with a current `revision`.

Do not use `--force` for AI or MCP edits. Keep changes inside one `##` heading.

## Develop

The source is this GitHub repo. Clone it and work on it as you see fit:

```bash
npm install
npm test
npm run build
```

## License

MIT
