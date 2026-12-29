# MPOS

**Docs:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS bewaart productdocs en planning als gewone Markdown-bestanden in je repo. Er is geen database. Jij en je tools lezen en bewerken dezelfde bestanden.

Het CLI-commando is `mpos`. `markdownmpos` is hetzelfde commando. Node.js 18 of nieuwer.

Dit project is **open source** (MIT). Fork het, pas het aan en ontwikkel het zoals je wilt.

## Installatie

```bash
npm install markdownmpos
```

Dat is genoeg. Vanuit de projectmap draai je het met `npx mpos`. Om `mpos` op je PATH te zetten:

```bash
npm install -g markdownmpos
```

Pakket: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

## Uitproberen

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` overschrijft bestaande bestanden niet. Levende docs (`docs/prd.md` en de rest) worden één keer aangemaakt; daarna wijzig je één `##`-sectie met `mpos doc update`.

## Commando’s

| Commando | Wat het doet |
|---------|----------------|
| `mpos init` | Mappen en sjablonen klaarzetten |
| `mpos doctor` | Workspace controleren |
| `mpos status` | Tellingen, sprint, Git |
| `mpos doc create` | epic, story, task, sprint, decision, change-request, change-report |
| `mpos doc update` | Eén sectie en/of `status` |
| `mpos doc validate` | Schema, koppen, links |
| `mpos doc diff` | Git-diff voor één id |
| `mpos search` | Tekst of markers |
| `mpos ide` | Lokale browser-UI |
| `mpos ai` | Optioneel lokaal LLM |
| `mpos mcp` | MCP voor AI-assistenten (lezen en schrijven) |

Er is geen `mpos plan` of `mpos conflict scan`. Wijzig een taak met `mpos doc update --id TASK-001 --status active`.

## MCP verbinden

`mpos mcp` spreekt het [Model Context Protocol](https://modelcontextprotocol.io) over **stdio**. Richt Cursor, Claude Desktop of een andere MCP-client op een **geïnitialiseerde** workspace. Gebruik een **absoluut** pad voor `--root`.

Lezen en schrijven staan standaard aan. `--readonly` zet schrijven uit. `--ai` voegt de tool `complete_section` toe (alleen concept; slaat niet op).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

`command` mag `mpos` of `markdownmpos` zijn. Staat het binaire bestand niet op PATH, gebruik dan `npx`:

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

Projectbestand `.cursor/mcp.json` of gebruikersbestand `~/.cursor/mcp.json`:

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

Herstart Cursor daarna (of herlaad MCP).

### Claude Desktop

Bewerk de Claude-config (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`) en zet hetzelfde `mcpServers`-blok erin. Herstart Claude Desktop.

### Tools en veilig bewerken

| Tool | Rol |
|------|------|
| `list_documents` | Docs lijsten, optioneel op type |
| `get_document` | Eén doc en `revision` laden |
| `search_documents` | Tekst of markers zoeken |
| `validate_workspace` | Schema, koppen, links |
| `workspace_status` | Tellingen en sprint |
| `update_document` | Eén `##`-sectie en/of `status` (`revision` nodig) |
| `create_document` | Nieuwe epic / story / task / … |
| `complete_section` | Tekst schetsen als je `--ai` doorgaf |

1. Roep `get_document` aan (`prd`, `EPIC-001`, …) en bewaar `revision`.
2. Wijzig één `##`-sectie (of `status`) met `update_document` en die `revision`.
3. Bij een revision-mismatch opnieuw lezen — iets anders wijzigde het bestand.
4. Verzin geen koppen. MCP heeft geen `--force`.

Resources zien eruit als `mpos://doc/STORY-001`.

## AI verbinden

AI is optioneel. Het praat met een **lokale** server: Ollama, LM Studio of een OpenAI-compatibele HTTP-API. Er gaat niets naar een cloudmodel tenzij je `--url` daarop zet.

1. Start de server (Ollama-standaard: `http://127.0.0.1:11434`, LM Studio vaak `http://127.0.0.1:1234`).
2. Zet het aan in de workspace:

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai config --provider openai-compatible --url http://127.0.0.1:1234 --model local-model
```

3. Controleer de verbinding:

```bash
mpos ai models
mpos ai config
```

4. Schets een sectie (print tekst; schrijft het bestand niet):

```bash
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

Om het in Markdown te zetten: `mpos doc update`.

`--disable` zet AI uit zonder de instellingen te wissen. Interactieve chat: `mpos ai interactive`.

Laat een MCP-client hetzelfde schetsen door `--ai` aan de MCP-args toe te voegen. `complete_section` schrijft nog steeds niet; de client moet `update_document` aanroepen met de huidige `revision`.

Gebruik geen `--force` voor AI- of MCP-wijzigingen. Houd de wijziging in één `##`-kop.

## Ontwikkelen

De bron staat in deze GitHub-repo. Clone en werk eraan zoals je wilt:

```bash
npm install
npm test
npm run build
```

## Licentie

MIT
