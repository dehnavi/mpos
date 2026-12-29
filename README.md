# MPOS — Markdown Project Operating System

**Keep product, engineering, and AI on one Git-backed spec — so the software you ship still matches the product you planned.**

<p align="center">
  <img src="assets/logo.png" alt="MPOS logo" width="180">
</p>

![MPOS banner](assets/banner.png)

**Docs:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS is a **local-first CLI** for standard software-engineering documentation. It puts product intent, delivery planning, and AI edits in the **same Markdown files in your repo**. There is no extra database and no server-side source of truth.

Product writes the PRD, rules, and epics. Engineering breaks that into stories and tasks. AI assistants (CLI, browser IDE, or MCP) read and change those files **one `##` section at a time**, with a revision check on MCP writes. Humans, tools, and models stay on one plan instead of three conflicting copies.

### What it is for

- **Product ↔ software:** one hierarchy from roadmap → epic → story → task, plus sprints.
- **Software engineering practice:** living docs (PRD, architecture, glossary, business rules), ADRs, and change requests/reports — not a wiki that drifts.
- **AI that cannot wander:** templates lock the headings; `mpos doc update` and MCP `update_document` refuse a whole-file rewrite; `doctor` / `validate` catch broken links, missing sections, and duplicate IDs; markers keep rules, open questions, and risks searchable instead of deleted in a “cleanup”.

### What it actually documents

These are the artifacts `mpos init` and `mpos doc create` manage (YAML frontmatter + fixed `##` headings):

| Artifact | Where | Role |
|----------|--------|------|
| PRD, business rules, glossary, architecture | `docs/` | Product and technical contract |
| Roadmap | `planning/roadmap.md` | Epics vs phases |
| Epic, story, task, sprint | `planning/`, `tasks/` | Delivery breakdown |
| Decision (ADR) | `decisions/` | Why we chose something |
| Change request / change report | `changes/` | Controlled spec change |
| Rules and tutorials | `.mpos/rules/`, `tutorials/` | How humans and AI must edit |

Inline markers (`[BUSINESS_RULE]`, `[OPEN_QUESTION]`, `[RISK]`, `[ASSUMPTION]`, `[DECISION]`, `[TODO]`, `[CONFLICT]`) flag items `mpos search --marker` can find.

The CLI is `mpos` (`markdownmpos` is the same command). Node.js 18 or newer. **Open source** (MIT) — fork and extend it if you want.

## Install

```bash
npm install markdownmpos
```

That is enough. From the project folder you can run it with `npx mpos`. To put `mpos` on your PATH:

```bash
npm install -g markdownmpos
```

Package: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

```bash
mpos --help
mpos -v
```

`--debug` turns on debug logs. `--silent` keeps only errors.

## Try it

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` does not overwrite files that already exist. Living docs (`docs/prd.md` and the rest) are created once; later you edit a single `##` section with `mpos doc update`. There is no `mpos plan` or `mpos conflict scan`.

## Commands

Run every command from an initialized workspace except `init` and `--help`.

### `mpos init`

Creates `.mpos/`, living docs, planning folders, and templates in the current directory.

```bash
mpos init --name "My Project"
mpos init --name "My Project" --description "Short note" --git-init
mpos init --dry-run
```

| Flag | Meaning |
|------|---------|
| `-n, --name` | Project name (prompted if omitted) |
| `-d, --description` | Short description |
| `--git-init` | `git init` when there is no repo yet |
| `--dry-run` | Print what would be written |

### `mpos doctor`

Checks folders, required docs, config, and validation. Use it after clone or before a release.

```bash
mpos doctor
```

### `mpos status`

Prints project name, counts by type and status, the active sprint, validation totals, and Git.

```bash
mpos status
```

### `mpos doc create`

Creates one managed document from a template. Types: `epic`, `story`, `task`, `sprint`, `decision`, `change-request`, `change-report`.

```bash
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc create task "Draw the form" --story STORY-001 --owner ada --priority high
mpos doc create decision "Use Postgres"
mpos doc create --dry-run epic "Preview only"
```

| Flag | Meaning |
|------|---------|
| `--epic <id>` | Parent epic (required for `story`) |
| `--story <id>` | Parent story (required for `task`) |
| `--owner <name>` | Owner field |
| `--priority` | `critical` \| `high` \| `medium` \| `low` (default `medium`) |
| `--dry-run` | Do not write |

IDs look like `EPIC-001`, `STORY-001`. Change a task’s column with `mpos doc update --id TASK-001 --status active`.

### `mpos doc update`

Replaces or appends **one** `##` section, and/or sets `status`. Does not create new headings unless you pass `--force` (avoid `--force` for AI).

```bash
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos doc update --id STORY-001 --section "Acceptance Criteria" --file ./notes.md --append
mpos doc update --id TASK-001 --status done
```

| Flag | Meaning |
|------|---------|
| `--id` | Document id (required) |
| `--section` | Exact `##` heading |
| `--text` | New body |
| `--file` | Read body from a file |
| `--append` | Append instead of replace |
| `--status` | Frontmatter status |
| `--force` | Allow heading-set or id/type changes |

### `mpos doc validate`

Schema, headings, links, duplicate ids. Omit the id to validate the whole workspace.

```bash
mpos doc validate
mpos doc validate STORY-001
```

### `mpos doc diff`

Git diff for one document (`--staged` for the index).

```bash
mpos doc diff --id STORY-001
mpos doc diff --id STORY-001 --staged
```

### `mpos search`

Title, id, tags, body, or a marker such as `OPEN_QUESTION`, `RISK`, `BUSINESS_RULE`.

```bash
mpos search "workspace"
mpos search --type story
mpos search --marker OPEN_QUESTION
mpos search "api" --json
```

### `mpos ide`

Local browser UI. Port and host default to `.mpos/config.json`.

```bash
mpos ide
mpos ide --port 4310 --host 127.0.0.1
```

### `mpos ai`

Optional local LLM. Subcommands:

| Command | Meaning |
|---------|---------|
| `mpos ai config` | Show settings, or set provider / url / model |
| `mpos ai models` | List models from the running server |
| `mpos ai complete "<prompt>"` | Print a draft (does not save) |
| `mpos ai interactive` | REPL chat |

See [Connect AI](#connect-ai).

### `mpos mcp`

MCP stdio server for assistants. See [Connect MCP](#connect-mcp).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

## Connect MCP

`mpos mcp` speaks the [Model Context Protocol](https://modelcontextprotocol.io) over **stdio**. Point Cursor, Claude Desktop, or any MCP client at an **initialized** workspace. Use an **absolute** path for `--root`.

Reads and writes are on by default. `--readonly` turns writes off. `--ai` adds the `complete_section` tool (draft only; it does not save). `--write` is accepted and ignored (writes stay on unless `--readonly`).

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

## Workspace layout

After `mpos init`:

```
.mpos/config.json     settings (ports, git, AI, counters)
.mpos/templates/      Markdown templates for new docs
.mpos/rules/          writing and safety rules
.mpos/examples/       sample documents
docs/                 prd, architecture, glossary, business-rules
planning/             epics, stories, sprints, roadmap
tasks/                active, backlog, blocked, done
decisions/
changes/              requests and reports
tutorials/
```

Everything is Markdown plus YAML frontmatter. Git is optional.

## Develop

The source is this GitHub repo. Clone it and work on it as you see fit:

```bash
npm install
npm test
npm run build
npm start
```

`npm start` runs `dist/index.js`. `npm run dev` runs TypeScript via `ts-node`. Tests: Vitest (`src/**/*.test.ts`). Build: `tsc` → `dist/`.

### Source tree

```
src/index.ts              CLI entry
src/cli/                  commander commands
src/mcp.ts                MCP stdio server
src/markdown/             load, section edit, revision-safe update
src/config/               .mpos/config.json
src/validation/           schemas and doctor rules
src/git/                  git via child_process
src/ide/                  local Express UI
src/ai/                   Ollama / LM Studio / OpenAI-compatible HTTP
src/search/               text and marker search
src/status/               counts for `mpos status`
src/templates/            template load/render
src/domain/               shared types
src/utils/
resources/init-template/  files copied by `mpos init`
resources/ide-web/        static IDE UI
```

Edits to living docs should stay in one `##` section (`SectionEditor` / `applyDocUpdate`). MCP write tools use the same path.

## License

MIT
