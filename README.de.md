# MPOS — Markdown Project Operating System

**Produkt, Software Engineering und KI auf einer Git-Spezifikation halten — damit gelieferte Software dem geplanten Produkt entspricht.**

<p align="center">
  <img src="assets/logo.png" alt="MPOS logo" width="180">
</p>

![MPOS banner](assets/banner.png)

**Docs:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS ist ein **lokales CLI** für standardmäßige Software-Engineering-Dokumentation. Produktabsicht, Lieferplanung und KI-Änderungen liegen in **denselben Markdown-Dateien im Repo**. Keine Extra-Datenbank.

Produkt schreibt PRD, Regeln und Epics. Engineering zerlegt sie in Stories und Tasks. Assistenten (CLI, Browser-IDE oder MCP) ändern **einen `##`-Abschnitt**; MCP-Schreibzugriff braucht `revision`. Mensch, Tool und Modell bleiben auf einem Plan.

### Wozu

- **Produkt ↔ Software:** Roadmap → Epic → Story → Task plus Sprints.
- **Engineering-Praxis:** lebende Docs (PRD, Architektur, Glossar, Business Rules), ADRs, Change Requests — kein driftendes Wiki.
- **KI ohne Drift:** Vorlagen fixieren Überschriften; `mpos doc update` und MCP schreiben keine ganze Datei neu; `doctor` / `validate` finden kaputte Links, fehlende Abschnitte, doppelte IDs; Marker halten Regeln, offene Fragen und Risiken suchbar.

### Was es wirklich dokumentiert

Was `mpos init` und `mpos doc create` verwalten (YAML-Frontmatter + feste `##`):

| Artefakt | Ort | Rolle |
|----------|--------|------|
| PRD, Business Rules, Glossar, Architektur | `docs/` | Produkt- und Technikvertrag |
| Roadmap | `planning/roadmap.md` | Epics vs. Phasen |
| Epic, Story, Task, Sprint | `planning/`, `tasks/` | Lieferaufbruch |
| Entscheidung (ADR) | `decisions/` | Warum diese Wahl |
| Change Request / Report | `changes/` | kontrollierte Spec-Änderung |
| Regeln und Tutorials | `.mpos/rules/`, `tutorials/` | Edit-Vertrag für Mensch und KI |

Marker (`[BUSINESS_RULE]`, `[OPEN_QUESTION]`, `[RISK]`, `[ASSUMPTION]`, `[DECISION]`, `[TODO]`, `[CONFLICT]`) findet `mpos search --marker`.

CLI: `mpos` (`markdownmpos` derselbe Befehl). Node.js 18+. **Open Source** (MIT).

## Installation

```bash
npm install markdownmpos
```

Das reicht. Im Projektordner: `npx mpos`. Für den PATH:

```bash
npm install -g markdownmpos
```

Paket: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

```bash
mpos --help
mpos -v
```

`--debug` detaillierte Logs. `--silent` nur Fehler.

## Ausprobieren

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` überschreibt vorhandene Dateien nicht. Lebende Docs entstehen einmal; danach einen `##`-Abschnitt mit `mpos doc update` ändern. Es gibt kein `mpos plan` und kein `mpos conflict scan`.

## Befehle

Außer `init` und `--help` im initialisierten Workspace ausführen.

### `mpos init`

Legt `.mpos/`, Docs, Planungsordner und Vorlagen im aktuellen Verzeichnis an.

```bash
mpos init --name "My Project"
mpos init --name "My Project" --description "Short note" --git-init
mpos init --dry-run
```

| Flag | Bedeutung |
|------|---------|
| `-n, --name` | Projektname |
| `-d, --description` | Kurzbeschreibung |
| `--git-init` | `git init`, wenn kein Repo da ist |
| `--dry-run` | Nur Vorschau |

### `mpos doctor`

Ordner, Pflicht-Docs, Config und Validierung.

```bash
mpos doctor
```

### `mpos status`

Name, Zähler nach Typ und Status, aktiver Sprint, Validierung, Git.

```bash
mpos status
```

### `mpos doc create`

Dokument aus Vorlage. Typen: `epic`, `story`, `task`, `sprint`, `decision`, `change-request`, `change-report`.

```bash
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc create task "Draw the form" --story STORY-001 --owner ada --priority high
mpos doc create decision "Use Postgres"
mpos doc create --dry-run epic "Preview only"
```

| Flag | Bedeutung |
|------|---------|
| `--epic <id>` | Eltern-Epic (nötig für `story`) |
| `--story <id>` | Eltern-Story (nötig für `task`) |
| `--owner <name>` | Owner |
| `--priority` | `critical` \| `high` \| `medium` \| `low` |
| `--dry-run` | Nicht schreiben |

Task-Spalte: `mpos doc update --id TASK-001 --status active`.

### `mpos doc update`

Ersetzt oder ergänzt **einen** `##`-Abschnitt und/oder setzt `status`. Neue Überschriften nur mit `--force` (nicht für KI).

```bash
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos doc update --id STORY-001 --section "Acceptance Criteria" --file ./notes.md --append
mpos doc update --id TASK-001 --status done
```

| Flag | Bedeutung |
|------|---------|
| `--id` | Dokument-ID |
| `--section` | Genaue `##`-Überschrift |
| `--text` | Neuer Text |
| `--file` | Text aus Datei |
| `--append` | Anhängen statt ersetzen |
| `--status` | Frontmatter-Status |
| `--force` | Überschriften-Set oder id/type ändern |

### `mpos doc validate`

Schema, Überschriften, Links, doppelte IDs. Ohne ID den ganzen Workspace.

```bash
mpos doc validate
mpos doc validate STORY-001
```

### `mpos doc diff`

Git-Diff für ein Dokument (`--staged` für den Index).

```bash
mpos doc diff --id STORY-001
mpos doc diff --id STORY-001 --staged
```

### `mpos search`

Titel, ID, Tags, Text oder Marker wie `OPEN_QUESTION`.

```bash
mpos search "workspace"
mpos search --type story
mpos search --marker OPEN_QUESTION
mpos search "api" --json
```

### `mpos ide`

Lokale Browser-UI. Port und Host aus `.mpos/config.json`.

```bash
mpos ide
mpos ide --port 4310 --host 127.0.0.1
```

### `mpos ai`

Optionales lokales LLM.

| Befehl | Bedeutung |
|---------|---------|
| `mpos ai config` | Settings zeigen oder provider / url / model |
| `mpos ai models` | Modelle des laufenden Servers |
| `mpos ai complete "<prompt>"` | Entwurf ausgeben (speichert nicht) |
| `mpos ai interactive` | Chat |

Siehe [KI verbinden](#ki-verbinden).

### `mpos mcp`

MCP-stdio für Assistenten. Siehe [MCP verbinden](#mcp-verbinden).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

## MCP verbinden

`mpos mcp` spricht das [Model Context Protocol](https://modelcontextprotocol.io) über **stdio**. Cursor, Claude Desktop oder einen anderen Client auf einen **initialisierten** Workspace richten. `--root` **absolut**.

Lesen und Schreiben sind an. `--readonly` schaltet Schreiben aus. `--ai` ergänzt `complete_section`. `--write` wird ignoriert.

Ohne PATH `npx`:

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

`.cursor/mcp.json` oder `~/.cursor/mcp.json`:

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

Danach Cursor neu starten.

### Claude Desktop

macOS: `~/Library/Application Support/Claude/claude_desktop_config.json` — derselbe `mcpServers`-Block.

### Tools

| Tool | Rolle |
|------|------|
| `list_documents` | Liste |
| `get_document` | Dokument und `revision` |
| `search_documents` | Suche |
| `validate_workspace` | Validierung |
| `workspace_status` | Zähler |
| `update_document` | Ein `##` und/oder `status` |
| `create_document` | Neues Dokument |
| `complete_section` | Entwurf mit `--ai` |

1. `get_document`, `revision` merken.
2. Einen Abschnitt mit `update_document`.
3. Bei Konflikt erneut lesen.
4. Keine Überschriften erfinden. MCP hat kein `--force`.

Ressourcen: `mpos://doc/STORY-001`.

## KI verbinden

Optional. **Lokaler** Server: Ollama, LM Studio oder OpenAI-kompatibles HTTP.

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai models
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

Speichern mit `mpos doc update`. `--disable` ohne Settings zu löschen. `mpos ai interactive`. Für MCP `--ai`. Kein `--force`.

## Workspace-Layout

Nach `mpos init`:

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

Alles Markdown plus YAML-Frontmatter. Git ist optional.

## Entwickeln

```bash
npm install
npm test
npm run build
npm start
```

`npm start` → `dist/index.js`. `npm run dev` → `ts-node`. Tests: Vitest. Build: `tsc` → `dist/`.

### Quellbaum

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

Änderungen an lebenden Docs in einem `##`-Abschnitt halten (`SectionEditor` / `applyDocUpdate`).

## Lizenz

MIT
