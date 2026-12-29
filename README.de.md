# MPOS

**Docs:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS hält Produktdokumentation und Planung als ganz normale Markdown-Dateien im Repository. Es gibt keine Datenbank. Du und deine Werkzeuge lesen und ändern dieselben Dateien.

Das CLI heißt `mpos`. `markdownmpos` ist derselbe Befehl. Node.js 18 oder neuer.

Das Projekt ist **Open Source** (MIT). Forken, ändern und weiterentwickeln, wie du möchtest.

## Installation

```bash
npm install markdownmpos
```

Das reicht. Im Projektordner startest du es mit `npx mpos`. Damit `mpos` auf dem PATH liegt:

```bash
npm install -g markdownmpos
```

Paket: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

## Ausprobieren

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` überschreibt vorhandene Dateien nicht. Lebende Docs (`docs/prd.md` und der Rest) entstehen einmal; danach änderst du einen einzelnen `##`-Abschnitt mit `mpos doc update`.

## Befehle

| Befehl | Funktion |
|---------|----------------|
| `mpos init` | Ordner und Vorlagen anlegen |
| `mpos doctor` | Workspace prüfen |
| `mpos status` | Zähler, Sprint, Git |
| `mpos doc create` | epic, story, task, sprint, decision, change-request, change-report |
| `mpos doc update` | Ein Abschnitt und/oder `status` |
| `mpos doc validate` | Schema, Überschriften, Links |
| `mpos doc diff` | Git-Diff für eine ID |
| `mpos search` | Text oder Marker |
| `mpos ide` | Lokale Browser-UI |
| `mpos ai` | Optionales lokales LLM |
| `mpos mcp` | MCP für KI-Assistenten (Lesen und Schreiben) |

Es gibt kein `mpos plan` und kein `mpos conflict scan`. Aufgabenstatus mit `mpos doc update --id TASK-001 --status active` setzen.

## MCP verbinden

`mpos mcp` spricht das [Model Context Protocol](https://modelcontextprotocol.io) über **stdio**. Richte Cursor, Claude Desktop oder einen anderen MCP-Client auf einen **initialisierten** Workspace. `--root` braucht einen **absoluten** Pfad.

Lesen und Schreiben sind standardmäßig an. `--readonly` schaltet Schreiben aus. `--ai` ergänzt das Tool `complete_section` (nur Entwurf, speichert nicht).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

`command` kann `mpos` oder `markdownmpos` sein. Liegt das Binary nicht auf dem PATH, nimm `npx`:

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

Projektdatei `.cursor/mcp.json` oder Nutzerdatei `~/.cursor/mcp.json`:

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

Danach Cursor neu starten (oder MCP neu laden).

### Claude Desktop

Claude-Config bearbeiten (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`) und denselben `mcpServers`-Block einfügen. Claude Desktop neu starten.

### Tools und sicheres Editieren

| Tool | Rolle |
|------|------|
| `list_documents` | Dokumente listen, optional nach Typ |
| `get_document` | Ein Dokument und `revision` laden |
| `search_documents` | Text oder Marker suchen |
| `validate_workspace` | Schema, Überschriften, Links |
| `workspace_status` | Zähler und Sprint |
| `update_document` | Ein `##`-Abschnitt und/oder `status` (braucht `revision`) |
| `create_document` | Neues epic / story / task / … |
| `complete_section` | Text entwerfen, wenn `--ai` gesetzt ist |

1. `get_document` aufrufen (`prd`, `EPIC-001`, …) und `revision` merken.
2. Einen `##`-Abschnitt (oder `status`) mit `update_document` und dieser `revision` ändern.
3. Bei Revisionskonflikt erneut lesen — eine andere Instanz hat die Datei geändert.
4. Keine Überschriften erfinden. MCP hat kein `--force`.

Ressourcen sehen so aus: `mpos://doc/STORY-001`.

## KI verbinden

KI ist optional. Sie spricht mit einem **lokalen** Server: Ollama, LM Studio oder einer OpenAI-kompatiblen HTTP-API. Es geht nichts in ein Cloud-Modell, außer du setzt `--url` dorthin.

1. Server starten (Ollama-Standard: `http://127.0.0.1:11434`, LM Studio oft `http://127.0.0.1:1234`).
2. Im Workspace einschalten:

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai config --provider openai-compatible --url http://127.0.0.1:1234 --model local-model
```

3. Verbindung prüfen:

```bash
mpos ai models
mpos ai config
```

4. Einen Abschnitt entwerfen (gibt Text aus, schreibt die Datei nicht):

```bash
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

Zum Speichern ins Markdown `mpos doc update` nutzen.

`--disable` schaltet KI aus, ohne die Einstellungen zu löschen. Interaktiver Chat: `mpos ai interactive`.

Damit ein MCP-Client denselben Entwurf nutzt, `--ai` an die MCP-Args hängen. `complete_section` schreibt weiterhin nicht; der Client muss `update_document` mit aktueller `revision` aufrufen.

Kein `--force` bei KI- oder MCP-Änderungen. Änderungen in einer `##`-Überschrift halten.

## Entwickeln

Der Quellcode liegt in diesem GitHub-Repository. Klonen und nach Belieben arbeiten:

```bash
npm install
npm test
npm run build
```

## Lizenz

MIT
