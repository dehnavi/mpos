# MPOS — Markdown Project Operating System

**Houd product, software engineering en AI op één Git-specificatie — zodat wat je levert nog het product is dat je plant.**

<p align="center">
  <img src="assets/logo.png" alt="MPOS logo" width="180">
</p>

![MPOS banner](assets/banner.png)

**Docs:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS is een **lokale CLI** voor standaard software-engineeringdocumentatie. Productintentie, leverplanning en AI-wijzigingen staan in **dezelfde Markdown-bestanden in je repo**. Geen extra database.

Product schrijft PRD, regels en epics. Engineering splitst dat in stories en taken. Assistenten (CLI, browser-IDE of MCP) wijzigen **één `##`-sectie**; MCP-schrijven vereist `revision`. Mens, tool en model blijven op één plan.

### Waarvoor

- **Product ↔ software:** hiërarchie van roadmap → epic → story → taak, plus sprints.
- **Engineeringpraktijk:** levende docs (PRD, architectuur, glossary, business rules), ADR’s, change requests — geen driftende wiki.
- **AI zonder afwijking:** sjablonen vergrendelen koppen; `mpos doc update` en MCP herschrijven geen heel bestand; `doctor` / `validate` vangen kapotte links, ontbrekende secties en dubbele ids; markers houden regels, open vragen en risico’s doorzoekbaar.

### Wat het écht documenteert

Wat `mpos init` en `mpos doc create` beheren (YAML-frontmatter + vaste `##`):

| Artefact | Plek | Rol |
|----------|--------|------|
| PRD, business rules, glossary, architectuur | `docs/` | Product- en technisch contract |
| Roadmap | `planning/roadmap.md` | Epics vs. fases |
| Epic, story, taak, sprint | `planning/`, `tasks/` | Leveropdeling |
| Besluit (ADR) | `decisions/` | Waarom deze keuze |
| Change request / report | `changes/` | gecontroleerde spec-wijziging |
| Regels en tutorials | `.mpos/rules/`, `tutorials/` | Bewerkcontract voor mens en AI |

Markers (`[BUSINESS_RULE]`, `[OPEN_QUESTION]`, `[RISK]`, `[ASSUMPTION]`, `[DECISION]`, `[TODO]`, `[CONFLICT]`) via `mpos search --marker`.

CLI: `mpos` (`markdownmpos` hetzelfde). Node.js 18+. **Open source** (MIT).

## Installatie

```bash
npm install markdownmpos
```

Dat is genoeg. Vanuit de projectmap: `npx mpos`. Voor PATH:

```bash
npm install -g markdownmpos
```

Pakket: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

```bash
mpos --help
mpos -v
```

`--debug` uitgebreide logs. `--silent` alleen fouten.

## Uitproberen

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` overschrijft bestaande bestanden niet. Levende docs ontstaan één keer; daarna één `##`-sectie met `mpos doc update`. Er is geen `mpos plan` of `mpos conflict scan`.

## Commando’s

Behalve `init` en `--help` in een geïnitialiseerde workspace uitvoeren.

### `mpos init`

Maakt `.mpos/`, docs, planningsmappen en sjablonen in de huidige map.

```bash
mpos init --name "My Project"
mpos init --name "My Project" --description "Short note" --git-init
mpos init --dry-run
```

| Vlag | Betekenis |
|------|---------|
| `-n, --name` | Projectnaam |
| `-d, --description` | Korte beschrijving |
| `--git-init` | `git init` als er nog geen repo is |
| `--dry-run` | Alleen voorvertoning |

### `mpos doctor`

Mappen, verplichte docs, config en validatie.

```bash
mpos doctor
```

### `mpos status`

Naam, telling per type en status, actieve sprint, validatie, Git.

```bash
mpos status
```

### `mpos doc create`

Document uit een sjabloon. Types: `epic`, `story`, `task`, `sprint`, `decision`, `change-request`, `change-report`.

```bash
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc create task "Draw the form" --story STORY-001 --owner ada --priority high
mpos doc create decision "Use Postgres"
mpos doc create --dry-run epic "Preview only"
```

| Vlag | Betekenis |
|------|---------|
| `--epic <id>` | Bovenliggende epic (nodig voor `story`) |
| `--story <id>` | Bovenliggende story (nodig voor `task`) |
| `--owner <name>` | Eigenaar |
| `--priority` | `critical` \| `high` \| `medium` \| `low` |
| `--dry-run` | Niet schrijven |

Taakkolom: `mpos doc update --id TASK-001 --status active`.

### `mpos doc update`

Vervangt of voegt **één** `##`-sectie toe en/of zet `status`. Geen nieuwe koppen zonder `--force` (niet voor AI).

```bash
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos doc update --id STORY-001 --section "Acceptance Criteria" --file ./notes.md --append
mpos doc update --id TASK-001 --status done
```

| Vlag | Betekenis |
|------|---------|
| `--id` | Document-id |
| `--section` | Exacte `##`-kop |
| `--text` | Nieuwe tekst |
| `--file` | Tekst uit bestand |
| `--append` | Toevoegen i.p.v. vervangen |
| `--status` | Frontmatter-status |
| `--force` | Koppenset of id/type wijzigen |

### `mpos doc validate`

Schema, koppen, links, dubbele ids. Zonder id de hele workspace.

```bash
mpos doc validate
mpos doc validate STORY-001
```

### `mpos doc diff`

Git-diff voor één document (`--staged` voor de index).

```bash
mpos doc diff --id STORY-001
mpos doc diff --id STORY-001 --staged
```

### `mpos search`

Titel, id, tags, tekst of marker zoals `OPEN_QUESTION`.

```bash
mpos search "workspace"
mpos search --type story
mpos search --marker OPEN_QUESTION
mpos search "api" --json
```

### `mpos ide`

Lokale browser-UI. Poort en host uit `.mpos/config.json`.

```bash
mpos ide
mpos ide --port 4310 --host 127.0.0.1
```

### `mpos ai`

Optioneel lokaal LLM.

| Commando | Betekenis |
|---------|---------|
| `mpos ai config` | Instellingen tonen of provider / url / model |
| `mpos ai models` | Modellen van de draaiende server |
| `mpos ai complete "<prompt>"` | Concept printen (slaat niet op) |
| `mpos ai interactive` | Chat |

Zie [AI verbinden](#ai-verbinden).

### `mpos mcp`

MCP-stdio voor assistenten. Zie [MCP verbinden](#mcp-verbinden).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

## MCP verbinden

`mpos mcp` spreekt het [Model Context Protocol](https://modelcontextprotocol.io) over **stdio**. Richt Cursor of Claude Desktop op een **geïnitialiseerde** workspace. `--root` **absoluut**.

Lezen en schrijven staan aan. `--readonly` zet schrijven uit. `--ai` voegt `complete_section` toe. `--write` wordt genegeerd.

Zonder PATH `npx`:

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

`.cursor/mcp.json` of `~/.cursor/mcp.json`:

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

Herstart Cursor na opslaan.

### Claude Desktop

macOS: `~/Library/Application Support/Claude/claude_desktop_config.json` — hetzelfde `mcpServers`-blok.

### Tools

| Tool | Rol |
|------|------|
| `list_documents` | Lijst |
| `get_document` | Document en `revision` |
| `search_documents` | Zoeken |
| `validate_workspace` | Validatie |
| `workspace_status` | Tellingen |
| `update_document` | Eén `##` en/of `status` |
| `create_document` | Nieuw document |
| `complete_section` | Concept met `--ai` |

1. `get_document`, bewaar `revision`.
2. Eén sectie met `update_document`.
3. Bij mismatch opnieuw lezen.
4. Geen koppen verzinnen. MCP heeft geen `--force`.

Resources: `mpos://doc/STORY-001`.

## AI verbinden

Optioneel. **Lokale** server: Ollama, LM Studio of OpenAI-compatibele HTTP.

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai models
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

Opslaan met `mpos doc update`. `--disable` zonder settings te wissen. `mpos ai interactive`. Voor MCP `--ai`. Geen `--force`.

## Workspace-indeling

Na `mpos init`:

```
.mpos/config.json
.mpos/templates/
.mpos/rules/
.mpos/examples/
docs/
planning/
tasks/
decisions/
changes/
tutorials/
```

Alles Markdown plus YAML-frontmatter. Git is optioneel.

## Ontwikkelen

```bash
npm install
npm test
npm run build
npm start
```

`npm start` → `dist/index.js`. `npm run dev` → `ts-node`. Tests: Vitest. Build: `tsc` → `dist/`.

### Bronboom

```
src/index.ts
src/cli/
src/mcp.ts
src/markdown/
src/config/
src/validation/
src/git/
src/ide/
src/ai/
src/search/
src/status/
src/templates/
src/domain/
src/utils/
resources/init-template/
resources/ide-web/
```

Wijzig levende docs in één `##`-sectie (`SectionEditor` / `applyDocUpdate`).

## Licentie

MIT
