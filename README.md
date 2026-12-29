# MPOS — Markdown Project Operating System

[راهنمای فارسی](README.fa.md)

Local Markdown files are the source of truth for product docs and planning. MPOS is a CLI (and optional MCP server) that creates, updates, validates, and searches those files without a database.

Requires **Node.js 20 or 22+**. Package name: `markdownmpos`. Command: `mpos`.

## Install

```bash
npm install -g markdownmpos
mpos --help
```

From a Git clone (development):

```bash
npm install
npm run build
npm link
mpos --help
```

`v1.0.0` on npm crashed on Node 18 and 20 with `ERR_REQUIRE_ESM` because `marked` was loaded at CLI startup. `1.1.0` loads the IDE renderer only when needed and targets Node 20+.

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

Default is **read-only**. `--write` allows revision-checked section edits. `--ai` exposes `complete_section` (draft only; it does not write).

```bash
mpos mcp --root /path/to/workspace
mpos mcp --root /path/to/workspace --write
mpos mcp --root /path/to/workspace --write --ai
```

Cursor / Claude example (`mcp.json`):

```json
{
  "mcpServers": {
    "mpos": {
      "command": "mpos",
      "args": ["mcp", "--root", "/absolute/path/to/workspace", "--write"]
    }
  }
}
```

Tools: `list_documents`, `get_document`, `search_documents`, `validate_workspace`, `workspace_status`, and with `--write`: `update_document`, `create_document`. Resource: `mpos://doc/{id}`. `update_document` needs the `revision` from `get_document`.

## Publish (maintainers)

Public npm is the install channel (`markdownmpos`). This tree cannot publish without `npm login`. After login, from a clean checkout of this version:

Tested tarball: `release/markdownmpos-1.1.0.tgz` (checksums in `release/SHA256SUMS`).

```bash
npm publish release/markdownmpos-1.1.0.tgz --access public --dry-run
npm publish release/markdownmpos-1.1.0.tgz --access public
npm view markdownmpos version
npm install -g markdownmpos@1.1.0
mpos --version   # expect 1.1.0
```

Without registry login, install the tarball:

```bash
npm install -g ./release/markdownmpos-1.1.0.tgz
mpos --version
```

GitHub Actions still publishes to GitHub Packages (`npm.pkg.github.com`), which is not `npm install -g markdownmpos`.

## License

MIT
