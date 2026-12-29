# MPOS

[فارسی](README.fa.md)

MPOS keeps product docs and planning as ordinary Markdown files in your repo. There is no database. You (and your tools) read and edit the same files.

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

## MCP

Reads and writes documents. Use `--readonly` if you only want reads.

```bash
mpos mcp --root /absolute/path/to/workspace
```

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

`command` can be `markdownmpos`. Call `get_document`, then `update_document` with the `revision` it returned.

## Develop

The source is this GitHub repo. Clone it and work on it as you see fit:

```bash
npm install
npm test
npm run build
```

## License

MIT
