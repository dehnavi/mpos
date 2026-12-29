# MPOS — Markdown Project Operating System

**Ürün, yazılım mühendisliği ve yapay zekâyı Git’teki tek bir spesifikasyonda tutun — teslim edilen yazılım planlanan ürünle aynı kalsın.**

<p align="center">
  <img src="assets/logo.png" alt="MPOS logo" width="180">
</p>

![MPOS banner](assets/banner.png)

**Belgeler:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS, standart yazılım mühendisliği dokümantasyonu için **yerel bir CLI**dır. Ürün niyeti, teslim planı ve AI düzenlemeleri **repodaki aynı Markdown dosyalarında** durur. Ek veritabanı yoktur.

Ürün PRD, kurallar ve epikleri yazar. Mühendislik bunları story ve task’lara böler. AI asistanları (CLI, tarayıcı IDE veya MCP) dosyaları **tek bir `##` bölümü** olarak değiştirir; MCP yazmaları `revision` ile kilitlenir. İnsan, araç ve model üç çelişen kopya yerine tek planda kalır.

### Ne için

- **Ürün ↔ yazılım:** yol haritası → epic → story → task ve sprintler.
- **Mühendislik disiplini:** yaşayan belgeler (PRD, mimari, sözlük, iş kuralları), ADR, değişiklik talebi/raporu — sapmış bir wiki değil.
- **Sapmayan AI:** şablonlar başlıkları kilitler; `mpos doc update` ve MCP tüm dosyayı yeniden yazmaz; `doctor` / `validate` kırık bağlantı, eksik bölüm ve yinelenen id yakalar; işaretler kural, açık soru ve riski “temizlik”te silinmeden aranabilir tutar.

### Gerçekte neyi belgeler

`mpos init` ve `mpos doc create` bunları yönetir (YAML frontmatter + sabit `##` başlıklar):

| Artefakt | Yer | Rol |
|----------|--------|------|
| PRD, iş kuralları, sözlük, mimari | `docs/` | Ürün ve teknik sözleşme |
| Yol haritası | `planning/roadmap.md` | Epic’ler ve fazlar |
| Epic, story, task, sprint | `planning/`, `tasks/` | Teslim kırılımı |
| Karar (ADR) | `decisions/` | Neden bu seçim |
| Değişiklik talebi / raporu | `changes/` | Kontrollü spec değişikliği |
| Kurallar ve eğitim | `.mpos/rules/`, `tutorials/` | İnsan ve AI düzenleme sözleşmesi |

Satır içi işaretler (`[BUSINESS_RULE]`, `[OPEN_QUESTION]`, `[RISK]`, `[ASSUMPTION]`, `[DECISION]`, `[TODO]`, `[CONFLICT]`) `mpos search --marker` ile bulunur.

CLI `mpos` (`markdownmpos` aynı komut). Node.js 18+. **Açık kaynak** (MIT).

## Kurulum

```bash
npm install markdownmpos
```

Bu yeter. Proje klasöründen `npx mpos` ile çalıştırın. PATH için:

```bash
npm install -g markdownmpos
```

Paket: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

```bash
mpos --help
mpos -v
```

`--debug` ayrıntılı log. `--silent` yalnızca hatalar.

## Deneyin

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` var olan dosyaların üzerine yazmaz. Canlı belgeler bir kez oluşur; sonra tek `##` bölümünü `mpos doc update` ile değiştirirsiniz. `mpos plan` veya `mpos conflict scan` yoktur.

## Komutlar

`init` ve `--help` dışında komutları başlatılmış bir çalışma alanında çalıştırın.

### `mpos init`

Geçerli dizinde `.mpos/`, belgeler, planlama klasörleri ve şablonlar oluşturur.

```bash
mpos init --name "My Project"
mpos init --name "My Project" --description "Short note" --git-init
mpos init --dry-run
```

| Bayrak | Anlam |
|------|---------|
| `-n, --name` | Proje adı |
| `-d, --description` | Kısa açıklama |
| `--git-init` | Repo yoksa `git init` |
| `--dry-run` | Yalnızca önizleme |

### `mpos doctor`

Klasörler, zorunlu belgeler, yapılandırma ve doğrulama.

```bash
mpos doctor
```

### `mpos status`

Proje adı, türe ve duruma göre sayılar, aktif sprint, doğrulama, Git.

```bash
mpos status
```

### `mpos doc create`

Şablondan belge. Türler: `epic`, `story`, `task`, `sprint`, `decision`, `change-request`, `change-report`.

```bash
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc create task "Draw the form" --story STORY-001 --owner ada --priority high
mpos doc create decision "Use Postgres"
mpos doc create --dry-run epic "Preview only"
```

| Bayrak | Anlam |
|------|---------|
| `--epic <id>` | Üst epic (`story` için zorunlu) |
| `--story <id>` | Üst story (`task` için zorunlu) |
| `--owner <name>` | Sahip |
| `--priority` | `critical` \| `high` \| `medium` \| `low` |
| `--dry-run` | Yazma |

Görev sütunu: `mpos doc update --id TASK-001 --status active`.

### `mpos doc update`

**Tek** bir `##` bölümünü değiştirir veya ekler ve/veya `status` yazar. `--force` olmadan yeni başlık açmaz (AI için kullanmayın).

```bash
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos doc update --id STORY-001 --section "Acceptance Criteria" --file ./notes.md --append
mpos doc update --id TASK-001 --status done
```

| Bayrak | Anlam |
|------|---------|
| `--id` | Belge kimliği |
| `--section` | Tam `##` başlığı |
| `--text` | Yeni gövde |
| `--file` | Dosyadan gövde |
| `--append` | Üzerine yazmak yerine ekle |
| `--status` | Frontmatter durumu |
| `--force` | Başlık kümesi veya id/type değişimine izin |

### `mpos doc validate`

Şema, başlıklar, bağlantılar, yinelenen id. Kimlik yoksa tüm alan.

```bash
mpos doc validate
mpos doc validate STORY-001
```

### `mpos doc diff`

Bir belge için Git diff (`--staged` indeks).

```bash
mpos doc diff --id STORY-001
mpos doc diff --id STORY-001 --staged
```

### `mpos search`

Başlık, id, etiket, gövde veya `OPEN_QUESTION`, `RISK`, `BUSINESS_RULE`.

```bash
mpos search "workspace"
mpos search --type story
mpos search --marker OPEN_QUESTION
mpos search "api" --json
```

### `mpos ide`

Yerel tarayıcı arayüzü. Port ve host `.mpos/config.json`.

```bash
mpos ide
mpos ide --port 4310 --host 127.0.0.1
```

### `mpos ai`

İsteğe bağlı yerel LLM.

| Komut | Anlam |
|---------|---------|
| `mpos ai config` | Ayarları göster veya provider / url / model |
| `mpos ai models` | Çalışan sunucudaki modeller |
| `mpos ai complete "<prompt>"` | Taslak yazdır (kaydetmez) |
| `mpos ai interactive` | Sohbet |

[Yapay zekâ bağlantısı](#yapay-zekâ-bağlantısı).

### `mpos mcp`

Asistanlar için MCP stdio. [MCP bağlantısı](#mcp-bağlantısı).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

## MCP bağlantısı

`mpos mcp` [Model Context Protocol](https://modelcontextprotocol.io) konuşur (**stdio**). Cursor, Claude Desktop veya başka bir MCP istemcisini **başlatılmış** alana yöneltin. `--root` **mutlak** yol olsun.

Okuma ve yazma varsayılan açık. `--readonly` yazmayı kapatır. `--ai` `complete_section` ekler. `--write` yok sayılır.

PATH yoksa `npx`:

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

`.cursor/mcp.json` veya `~/.cursor/mcp.json`:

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

Kaydettikten sonra Cursor’ı yeniden başlatın.

### Claude Desktop

macOS: `~/Library/Application Support/Claude/claude_desktop_config.json` — aynı `mcpServers` bloğu.

### Araçlar

| Araç | Rol |
|------|------|
| `list_documents` | Liste |
| `get_document` | Belge ve `revision` |
| `search_documents` | Arama |
| `validate_workspace` | Doğrulama |
| `workspace_status` | Sayılar |
| `update_document` | Bir `##` ve/veya `status` |
| `create_document` | Yeni belge |
| `complete_section` | `--ai` ile taslak |

1. `get_document`, `revision` sakla.
2. `update_document` ile tek bölüm.
3. Uyuşmazlıkta yeniden oku.
4. Başlık uydurma. MCP’de `--force` yok.

Kaynak: `mpos://doc/STORY-001`.

## Yapay zekâ bağlantısı

İsteğe bağlı. **Yerel** sunucu: Ollama, LM Studio veya OpenAI uyumlu HTTP.

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai models
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

Kaydetmek için `mpos doc update`. `--disable` ayarları silmeden kapatır. `mpos ai interactive`. MCP için `--ai`. `--force` kullanmayın.

## Çalışma alanı düzeni

`mpos init` sonrası:

```
.mpos/config.json     ayarlar
.mpos/templates/      şablonlar
.mpos/rules/          kurallar
.mpos/examples/       örnekler
docs/
planning/
tasks/
decisions/
changes/
tutorials/
```

Hepsi Markdown + YAML frontmatter. Git isteğe bağlı.

## Geliştirme

```bash
npm install
npm test
npm run build
npm start
```

`npm start` → `dist/index.js`. `npm run dev` → `ts-node`. Test: Vitest. Derleme: `tsc` → `dist/`.

### Kaynak ağacı

```
src/index.ts              CLI girişi
src/cli/                  commander
src/mcp.ts                MCP
src/markdown/             bölüm düzenleme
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

Canlı belge düzeni tek `##` bölümünde kalmalı (`SectionEditor` / `applyDocUpdate`).

## Lisans

MIT
