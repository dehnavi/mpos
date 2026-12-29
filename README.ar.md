# MPOS — نظام تشغيل المشروع بملفات Markdown

**أبقِ المنتج وهندسة البرمجيات والذكاء الاصطناعي على مواصفة واحدة في Git — حتى يطابق ما تُسلّمه ما خططتم له.**

<p align="center">
  <img src="assets/logo.png" alt="MPOS logo" width="180">
</p>

![MPOS banner](assets/banner.png)

**التوثيق:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS **واجهة سطر أوامر محلية** لتوثيق هندسة البرمجيات القياسية. نية المنتج وتخطيط التسليم وتعديلات الذكاء الاصطناعي تبقى في **ملفات Markdown نفسها داخل المستودع**. لا قاعدة بيانات إضافية.

المنتج يكتب PRD والقواعد والملحمات. الهندسة تقسمها إلى قصص ومهام. المساعدون (CLI أو IDE أو MCP) يعدّلون **قسماً `##` واحداً**؛ كتابة MCP مقفلة بـ `revision`. يبقى الإنسان والأداة والنموذج على خطة واحدة.

### لماذا

- **المنتج ↔ البرمجيات:** تسلسل من خارطة الطريق → الملحمة → القصة → المهمة، مع السبرنتات.
- **ممارسة هندسية:** وثائق حيّة (PRD، معمارية، مسرد، قواعد أعمال)، قرارات، طلبات تغيير — لا ويكي منحرف.
- **ذكاء اصطناعي لا ينحرف:** القوالب تثبّت العناوين؛ `mpos doc update` وMCP لا يعيدان كتابة الملف كاملاً؛ `doctor` / `validate` يلتقطان الروابط المكسورة والأقسام الناقصة والمعرّفات المكررة؛ العلامات تُبقي القواعد والأسئلة والمخاطر قابلة للبحث.

### ماذا يوثّق فعلاً

ما يديره `mpos init` و`mpos doc create` (YAML + عناوين `##` ثابتة):

| الأثر | المكان | الدور |
|----------|--------|------|
| PRD، قواعد الأعمال، المسرد، المعمارية | `docs/` | عقد المنتج والتقنية |
| خارطة الطريق | `planning/roadmap.md` | الملاحم مقابل المراحل |
| ملحمة، قصة، مهمة، سبرنت | `planning/`، `tasks/` | تفكيك التسليم |
| قرار (ADR) | `decisions/` | لماذا هذا الاختيار |
| طلب / تقرير تغيير | `changes/` | تغيير مضبوط للمواصفة |
| قواعد وتعليم | `.mpos/rules/`، `tutorials/` | عقد تحرير الإنسان والـ AI |

العلامات (`[BUSINESS_RULE]`، `[OPEN_QUESTION]`، `[RISK]`، `[ASSUMPTION]`، `[DECISION]`، `[TODO]`، `[CONFLICT]`) تُبحث بـ `mpos search --marker`.

الأمر `mpos` (`markdownmpos` نفسه). Node.js 18+. **مفتوح المصدر** (MIT).

## التثبيت

```bash
npm install markdownmpos
```

هذا يكفي. من مجلد المشروع: `npx mpos`. لوضع `mpos` على PATH:

```bash
npm install -g markdownmpos
```

الحزمة: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

```bash
mpos --help
mpos -v
```

`--debug` يسجّل التفاصيل. `--silent` يُظهر الأخطاء فقط.

## جرّبه

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` لا يستبدل ملفات موجودة. تُنشأ الوثائق الحيّة مرة واحدة؛ بعد ذلك تعدّل قسماً `##` واحداً بـ `mpos doc update`. لا يوجد `mpos plan` ولا `mpos conflict scan`.

## الأوامر

نفّذ الأوامر من مساحة عمل مُهيَّأة عدا `init` و`--help`.

### `mpos init`

ينشئ `.mpos/` والوثائق والمجلدات والقوالب في المجلد الحالي.

```bash
mpos init --name "My Project"
mpos init --name "My Project" --description "Short note" --git-init
mpos init --dry-run
```

| الخيار | المعنى |
|------|---------|
| `-n, --name` | اسم المشروع |
| `-d, --description` | وصف قصير |
| `--git-init` | `git init` إن لم يوجد مستودع |
| `--dry-run` | معاينة فقط |

### `mpos doctor`

يفحص المجلدات والوثائق المطلوبة والإعداد والتحقق.

```bash
mpos doctor
```

### `mpos status`

الاسم، العدّ حسب النوع والحالة، السبرنت النشط، التحقق، Git.

```bash
mpos status
```

### `mpos doc create`

ينشئ وثيقة من قالب. الأنواع: `epic`، `story`، `task`، `sprint`، `decision`، `change-request`، `change-report`.

```bash
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc create task "Draw the form" --story STORY-001 --owner ada --priority high
mpos doc create decision "Use Postgres"
mpos doc create --dry-run epic "Preview only"
```

| الخيار | المعنى |
|------|---------|
| `--epic <id>` | الملحمة الأم (لازم لـ `story`) |
| `--story <id>` | القصة الأم (لازم لـ `task`) |
| `--owner <name>` | المالك |
| `--priority` | `critical` \| `high` \| `medium` \| `low` |
| `--dry-run` | بلا كتابة |

عمود المهمة: `mpos doc update --id TASK-001 --status active`.

### `mpos doc update`

يستبدل أو يلحق **قسماً** `##` واحداً و/أو يضبط `status`. لا ينشئ عناوين جديدة دون `--force` (لا تستخدمه مع الذكاء الاصطناعي).

```bash
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos doc update --id STORY-001 --section "Acceptance Criteria" --file ./notes.md --append
mpos doc update --id TASK-001 --status done
```

| الخيار | المعنى |
|------|---------|
| `--id` | معرّف الوثيقة |
| `--section` | عنوان `##` حرفياً |
| `--text` | النص الجديد |
| `--file` | قراءة النص من ملف |
| `--append` | إلحاق بدل الاستبدال |
| `--status` | حالة الواجهة الأمامية |
| `--force` | السماح بتغيير العناوين أو id/type |

### `mpos doc validate`

المخطط والعناوين والروابط والمعرّفات المكررة. بلا معرّف: المساحة كلها.

```bash
mpos doc validate
mpos doc validate STORY-001
```

### `mpos doc diff`

فرق Git لوثيقة (`--staged` للفهرس).

```bash
mpos doc diff --id STORY-001
mpos doc diff --id STORY-001 --staged
```

### `mpos search`

العنوان أو المعرّف أو الوسوم أو النص أو علامة مثل `OPEN_QUESTION`.

```bash
mpos search "workspace"
mpos search --type story
mpos search --marker OPEN_QUESTION
mpos search "api" --json
```

### `mpos ide`

واجهة متصفح محلية. المنفذ والمضيف من `.mpos/config.json`.

```bash
mpos ide
mpos ide --port 4310 --host 127.0.0.1
```

### `mpos ai`

نموذج لغوي محلي اختياري.

| الأمر | المعنى |
|---------|---------|
| `mpos ai config` | عرض أو ضبط provider / url / model |
| `mpos ai models` | نماذج الخادم |
| `mpos ai complete "<prompt>"` | طباعة مسودة (لا يحفظ) |
| `mpos ai interactive` | محادثة |

انظر [ربط الذكاء الاصطناعي](#ربط-الذكاء-الاصطناعي).

### `mpos mcp`

خادم MCP عبر stdio. انظر [ربط MCP](#ربط-mcp).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

## ربط MCP

يتحدث `mpos mcp` [Model Context Protocol](https://modelcontextprotocol.io) عبر **stdio**. وجّه Cursor أو Claude Desktop إلى مساحة **مُهيَّأة**. `--root` مسار **مطلق**.

القراءة والكتابة مفعّلتان. `--readonly` يوقف الكتابة. `--ai` يضيف `complete_section`. `--write` يُتجاهل.

إن لم يكن الأمر على PATH استخدم `npx`:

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

`.cursor/mcp.json` أو `~/.cursor/mcp.json`:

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

أعد تشغيل Cursor بعد الحفظ.

### Claude Desktop

على macOS: `~/Library/Application Support/Claude/claude_desktop_config.json` ونفس كتلة `mcpServers`.

### الأدوات

| الأداة | الدور |
|------|------|
| `list_documents` | سرد |
| `get_document` | وثيقة و`revision` |
| `search_documents` | بحث |
| `validate_workspace` | تحقق |
| `workspace_status` | عدّ |
| `update_document` | قسم `##` و/أو `status` |
| `create_document` | وثيقة جديدة |
| `complete_section` | مسودة مع `--ai` |

1. `get_document` والاحتفاظ بـ `revision`.
2. قسم واحد عبر `update_document`.
3. عند الاختلاف اقرأ مجدداً.
4. لا تخترع عناوين. لا `--force` في MCP.

الموارد: `mpos://doc/STORY-001`.

## ربط الذكاء الاصطناعي

اختياري. خادم **محلي**: Ollama أو LM Studio أو HTTP متوافق مع OpenAI.

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai models
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

للحفظ: `mpos doc update`. `--disable` يوقف دون حذف الإعدادات. `mpos ai interactive`. لـ MCP أضف `--ai`. لا تستخدم `--force`.

## تخطيط مساحة العمل

بعد `mpos init`:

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

كلها Markdown مع YAML. Git اختياري.

## التطوير

```bash
npm install
npm test
npm run build
npm start
```

`npm start` → `dist/index.js`. `npm run dev` → `ts-node`. الاختبارات: Vitest. البناء: `tsc` → `dist/`.

### شجرة المصدر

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

عدّل الوثائق الحيّة داخل قسم `##` واحد (`SectionEditor` / `applyDocUpdate`).

## الرخصة

MIT
