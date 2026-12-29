# MPOS

<p align="center">
  <img src="assets/logo.png" alt="MPOS logo" width="180">
</p>

![MPOS banner](assets/banner.png)

**مستندات:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

مستندات محصول و برنامه‌ریزی همان فایل‌های Markdown داخل مخزن هستند. پایگاه‌داده‌ای در کار نیست. شما و ابزارهایتان همان فایل‌ها را می‌خوانید و ویرایش می‌کنید.

فرمان CLI برابر است با `mpos`. `markdownmpos` همان فرمان است. Node.js ۱۸ به بالا.

این پروژه **متن‌باز** است (MIT). فورک کنید، تغییر دهید، و هر طور می‌خواهید توسعه دهید.

## نصب

```bash
npm install markdownmpos
```

همین کافی است. از پوشه پروژه با `npx mpos` اجرا کنید. برای گذاشتن `mpos` روی PATH:

```bash
npm install -g markdownmpos
```

بسته: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

```bash
mpos --help
mpos -v
```

`--debug` لاگ جزئیات را روشن می‌کند. `--silent` فقط خطا را نشان می‌دهد.

## امتحان

```bash
mpos init --name "پروژه من"
mpos doctor
mpos doc create epic "فضای کاری تیم"
mpos doc create story "ساخت فضای کاری" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "کاربر می‌تواند فضای کاری بسازد."
mpos status
```

`init` فایل موجود را بازنویسی نمی‌کند. سندهای زنده یک‌بار ساخته می‌شوند؛ بعد با `mpos doc update` فقط یک بخش `##` را عوض کنید. فرمان `mpos plan` یا `mpos conflict scan` وجود ندارد.

## فرمان‌ها

جز `init` و `--help`، بقیه را از فضای کاری مقداردهی‌شده اجرا کنید.

### `mpos init`

`.mpos/`، سندهای زنده، پوشه‌های برنامه‌ریزی و قالب‌ها را در پوشه جاری می‌سازد.

```bash
mpos init --name "پروژه من"
mpos init --name "پروژه من" --description "توضیح کوتاه" --git-init
mpos init --dry-run
```

| فلگ | معنی |
|------|---------|
| `-n, --name` | نام پروژه (اگر نباشد می‌پرسد) |
| `-d, --description` | توضیح کوتاه |
| `--git-init` | اگر مخزن نبود `git init` |
| `--dry-run` | فقط پیش‌نمایش |

### `mpos doctor`

پوشه‌ها، سندهای لازم، کانفیگ و اعتبارسنجی را چک می‌کند.

```bash
mpos doctor
```

### `mpos status`

نام پروژه، شمارش بر اساس نوع و وضعیت، اسپرینت فعال، جمع اعتبارسنجی و گیت.

```bash
mpos status
```

### `mpos doc create`

یک سند از قالب می‌سازد. نوع‌ها: `epic`، `story`، `task`، `sprint`، `decision`، `change-request`، `change-report`.

```bash
mpos doc create epic "فضای کاری تیم"
mpos doc create story "ساخت فضای کاری" --epic EPIC-001
mpos doc create task "کشیدن فرم" --story STORY-001 --owner ada --priority high
mpos doc create decision "استفاده از Postgres"
mpos doc create --dry-run epic "فقط پیش‌نمایش"
```

| فلگ | معنی |
|------|---------|
| `--epic <id>` | اپیک والد (برای `story` لازم) |
| `--story <id>` | استوری والد (برای `task` لازم) |
| `--owner <name>` | مالک |
| `--priority` | `critical` \| `high` \| `medium` \| `low` (پیش‌فرض `medium`) |
| `--dry-run` | ننویسد |

شناسه‌ها شبیه `EPIC-001` هستند. ستون تسک را با `mpos doc update --id TASK-001 --status active` عوض کنید.

### `mpos doc update`

**یک** بخش `##` را عوض یا اضافه می‌کند و/یا `status` را می‌گذارد. عنوان تازه نمی‌سازد مگر `--force` (برای AI استفاده نکنید).

```bash
mpos doc update --id STORY-001 --section "Summary" --text "کاربر می‌تواند فضای کاری بسازد."
mpos doc update --id STORY-001 --section "Acceptance Criteria" --file ./notes.md --append
mpos doc update --id TASK-001 --status done
```

| فلگ | معنی |
|------|---------|
| `--id` | شناسه سند (لازم) |
| `--section` | عنوان دقیق `##` |
| `--text` | متن جدید |
| `--file` | خواندن متن از فایل |
| `--append` | الحاق به‌جای جایگزینی |
| `--status` | وضعیت فرانت‌متر |
| `--force` | اجازه تغییر مجموعه عنوان یا id/type |

### `mpos doc validate`

اسکیما، عنوان، لینک، شناسه تکراری. بدون شناسه کل فضا را چک می‌کند.

```bash
mpos doc validate
mpos doc validate STORY-001
```

### `mpos doc diff`

دیف گیت برای یک سند (`--staged` برای ایندکس).

```bash
mpos doc diff --id STORY-001
mpos doc diff --id STORY-001 --staged
```

### `mpos search`

عنوان، شناسه، تگ، متن، یا نشانگر مثل `OPEN_QUESTION`، `RISK`، `BUSINESS_RULE`.

```bash
mpos search "فضای کاری"
mpos search --type story
mpos search --marker OPEN_QUESTION
mpos search "api" --json
```

### `mpos ide`

رابط مرورگر محلی. پورت و میزبان از `.mpos/config.json`.

```bash
mpos ide
mpos ide --port 4310 --host 127.0.0.1
```

### `mpos ai`

مدل زبانی محلی، اختیاری.

| فرمان | معنی |
|---------|---------|
| `mpos ai config` | نمایش یا تنظیم provider / url / model |
| `mpos ai models` | فهرست مدل‌های سرور در حال اجرا |
| `mpos ai complete "<prompt>"` | چاپ پیش‌نویس (ذخیره نمی‌کند) |
| `mpos ai interactive` | گفتگوی تعاملی |

[اتصال هوش مصنوعی](#اتصال-هوش-مصنوعی) را ببینید.

### `mpos mcp`

سرور MCP روی stdio. [اتصال MCP](#اتصال-mcp) را ببینید.

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

## اتصال MCP

`mpos mcp` پروتکل [Model Context Protocol](https://modelcontextprotocol.io) را روی **stdio** حرف می‌زند. Cursor، Claude Desktop یا هر کلاینت MCP را به یک فضای کاری **مقداردهی‌شده** وصل کنید. برای `--root` مسیر **مطلق** بگذارید.

خواندن و نوشتن پیش‌فرض روشن است. `--readonly` نوشتن را قطع می‌کند. `--ai` ابزار `complete_section` را اضافه می‌کند (فقط پیش‌نویس). `--write` پذیرفته می‌شود و نادیده گرفته می‌شود.

`command` می‌تواند `mpos` یا `markdownmpos` باشد. اگر روی PATH نبود از `npx` استفاده کنید:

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

فایل پروژه `.cursor/mcp.json` یا فایل کاربر `~/.cursor/mcp.json`:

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

بعد از ذخیره Cursor را ری‌استارت کنید.

### Claude Desktop

فایل تنظیم Claude را ویرایش کنید (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`) و همان بلوک `mcpServers` را بگذارید.

### ابزارها و ویرایش امن

| ابزار | نقش |
|------|------|
| `list_documents` | فهرست سندها |
| `get_document` | بارگذاری سند و `revision` |
| `search_documents` | جستجو |
| `validate_workspace` | اعتبارسنجی |
| `workspace_status` | شمارش و اسپرینت |
| `update_document` | یک بخش `##` و/یا `status` |
| `create_document` | سند جدید |
| `complete_section` | پیش‌نویس با `--ai` |

1. `get_document` و نگه داشتن `revision`.
2. یک بخش با `update_document` و همان `revision`.
3. اگر جور نبود دوباره بخوانید.
4. عنوان تازه نسازید. MCP فلگ `--force` ندارد.

منبع‌ها شبیه `mpos://doc/STORY-001` هستند.

## اتصال هوش مصنوعی

اختیاری است. به سرور **محلی** وصل می‌شود: Ollama، LM Studio، یا API سازگار با OpenAI.

1. سرور را روشن کنید (Ollama: `http://127.0.0.1:11434`، معمولاً LM Studio: `http://127.0.0.1:1234`).
2. فعال کنید:

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai config --provider openai-compatible --url http://127.0.0.1:1234 --model local-model
```

3. اتصال:

```bash
mpos ai models
mpos ai config
```

4. پیش‌نویس (فایل را نمی‌نویسد):

```bash
mpos ai complete "معیار پذیرش برای نام یکتا" --doc STORY-001 --section "Acceptance Criteria"
```

ذخیره با `mpos doc update`. `--disable` بدون پاک کردن تنظیمات خاموش می‌کند. گفتگو: `mpos ai interactive`.

برای پیش‌نویس از MCP، `--ai` را به آرگومان MCP اضافه کنید. `complete_section` نمی‌نویسد.

از `--force` برای AI یا MCP استفاده نکنید.

## چیدمان فضای کاری

بعد از `mpos init`:

```
.mpos/config.json     تنظیمات
.mpos/templates/      قالب سندهای جدید
.mpos/rules/          قواعد نوشتن و ایمنی
.mpos/examples/       نمونه
docs/                 prd، معماری، واژه‌نامه
planning/             اپیک، استوری، اسپرینت، نقشه راه
tasks/                active، backlog، blocked، done
decisions/
changes/
tutorials/
```

همه چیز Markdown با فرانت‌متر YAML است. گیت اختیاری است.

## توسعه

سورس همین مخزن گیت‌هاب است:

```bash
npm install
npm test
npm run build
npm start
```

`npm start` فایل `dist/index.js` را اجرا می‌کند. `npm run dev` با `ts-node` است. تست: Vitest. بیلد: `tsc` → `dist/`.

### درخت سورس

```
src/index.ts              ورود CLI
src/cli/                  فرمان‌های commander
src/mcp.ts                سرور MCP
src/markdown/             بارگذاری و ویرایش بخش
src/config/               .mpos/config.json
src/validation/           اسکیما و doctor
src/git/                  گیت
src/ide/                  رابط Express
src/ai/                   Ollama / LM Studio / OpenAI-compatible
src/search/
src/status/
src/templates/
src/domain/
src/utils/
resources/init-template/  کپی‌شده با `mpos init`
resources/ide-web/        UI استاتیک IDE
```

ویرایش سند زنده باید داخل یک بخش `##` بماند (`SectionEditor` / `applyDocUpdate`). ابزار نوشتن MCP همان مسیر را می‌رود.

## مجوز

MIT
