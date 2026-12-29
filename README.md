# MPOS — Markdown Project Operating System

[راهنمای فارسی](README.fa.md)

Local Markdown files are the source of truth for product docs and planning. MPOS is a CLI (and optional MCP server) that creates, updates, validates, and searches those files without a database.

Requires **Node.js 18+**. Package: [`markdownmpos` on npm](https://www.npmjs.com/package/markdownmpos). Commands: `mpos` and `markdownmpos` (same CLI). Update: `npm install -g markdownmpos@latest`.

## Install

```bash
npm install -g markdownmpos
mpos --help
markdownmpos --help
```

From a Git clone (development):

```bash
npm install
npm run build
npm link
mpos --help
```

`1.0.0` crashed on Node 18/20 (`ERR_REQUIRE_ESM`). `1.2.0` starts on Node 18+ and keeps a small dependency set.

## Usage

```bash
mpos init --name "My Project" --description "What this project does" --git-init
mpos doctor
mpos doc create epic "Team Workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc create task "API" --story STORY-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos search "workspace" --marker OPEN_QUESTION
mpos status
mpos ide
```

`mpos init` never overwrites existing files. Living docs (`docs/prd.md`, `business-rules.md`, `glossary.md`, `architecture.md`, `planning/roadmap.md`) are created once by init; later edits go through `mpos doc update`.

## Commands that exist

| Command | Purpose |
|---------|---------|
| `mpos init` | Scaffold `.mpos/`, living docs, planning folders, tutorials |
| `mpos doctor` | Structure + validation. Non-zero exit on critical findings |
| `mpos status` | Counts, active sprint, validation, Git |
| `mpos doc create` | epic, story, task, sprint, decision, change-request, change-report |
| `mpos doc update` | One `##` section and/or `status` |
| `mpos doc validate` | Schema, headings, links, duplicate ids |
| `mpos doc diff` | Git diff for one id |
| `mpos search` | Text / type / marker |
| `mpos ide` | Local browser IDE |
| `mpos ai` | Local LLM (Ollama / LM Studio / OpenAI-compatible) |
| `mpos mcp` | MCP stdio server |

There is no `mpos plan`, `mpos task move`, `mpos conflict scan`, or `mpos change report` command. Create those document types with `mpos doc create`. Change a task status with `mpos doc update --id TASK-001 --status active` and move the file if you keep status folders in sync.

## AI

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai models
mpos ai complete "Draft acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

`mpos doc update` refuses to change `id`/`type` or the `##` heading set unless you pass `--force`. MCP never passes `--force`.

## MCP

Read and write are both on. `--readonly` turns writes off. `--ai` adds `complete_section` (draft only; it does not write).

```bash
mpos mcp --root /path/to/workspace
mpos mcp --root /path/to/workspace --ai
mpos mcp --root /path/to/workspace --readonly
```

Cursor / Claude (`mcp.json`):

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

`command` may be `markdownmpos`. Tools: `list_documents`, `get_document`, `search_documents`, `validate_workspace`, `workspace_status`, `update_document`, `create_document`. Resource: `mpos://doc/{id}`. `update_document` needs the `revision` from `get_document`.

## npm

- Package: https://www.npmjs.com/package/markdownmpos
- Install / update: `npm install -g markdownmpos@latest`
- Publish (maintainers, after `npm login`): `npm publish --access public` then check the same URL.

## License

MIT
