# MPOS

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

## امتحان

```bash
mpos init --name "پروژه من"
mpos doctor
mpos doc create epic "فضای کاری تیم"
mpos doc create story "ساخت فضای کاری" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "کاربر می‌تواند فضای کاری بسازد."
mpos status
```

`init` فایل موجود را بازنویسی نمی‌کند. سندهای زنده (`docs/prd.md` و بقیه) یک‌بار ساخته می‌شوند؛ بعد با `mpos doc update` فقط یک بخش `##` را عوض کنید.

## فرمان‌ها

| فرمان | کار |
|---------|----------------|
| `mpos init` | پوشه‌ها و قالب‌ها |
| `mpos doctor` | بررسی فضای کاری |
| `mpos status` | شمارش، اسپرینت، گیت |
| `mpos doc create` | epic، story، task، sprint، decision، change-request، change-report |
| `mpos doc update` | یک بخش و/یا `status` |
| `mpos doc validate` | اسکیما، عنوان‌ها، لینک‌ها |
| `mpos doc diff` | دیف گیت برای یک شناسه |
| `mpos search` | متن یا نشانگر |
| `mpos ide` | رابط مرورگر محلی |
| `mpos ai` | مدل زبانی محلی (اختیاری) |
| `mpos mcp` | MCP برای دستیار هوش مصنوعی (خواندن و نوشتن) |

فرمان‌هایی مثل `mpos plan` یا `mpos conflict scan` وجود ندارند. وضعیت تسک را با `mpos doc update --id TASK-001 --status active` عوض کنید.

## اتصال MCP

`mpos mcp` پروتکل [Model Context Protocol](https://modelcontextprotocol.io) را روی **stdio** حرف می‌زند. Cursor، Claude Desktop یا هر کلاینت MCP را به یک فضای کاری **مقداردهی‌شده** وصل کنید. برای `--root` مسیر **مطلق** بگذارید.

خواندن و نوشتن پیش‌فرض روشن است. `--readonly` نوشتن را قطع می‌کند. `--ai` ابزار `complete_section` را اضافه می‌کند (فقط پیش‌نویس؛ ذخیره نمی‌کند).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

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

بعد از ذخیره، Cursor را ری‌استارت کنید (یا MCP را دوباره بارگذاری کنید).

### Claude Desktop

فایل تنظیم Claude را ویرایش کنید (در macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`) و همان بلوک `mcpServers` را بگذارید. Claude Desktop را ری‌استارت کنید.

### ابزارها و ویرایش امن

| ابزار | نقش |
|------|------|
| `list_documents` | فهرست سندها، فیلتر اختیاری نوع |
| `get_document` | بارگذاری یک سند و `revision` |
| `search_documents` | جستجوی متن یا نشانگر |
| `validate_workspace` | اسکیما، عنوان، لینک |
| `workspace_status` | شمارش و اسپرینت |
| `update_document` | یک بخش `##` و/یا `status` (نیاز به `revision`) |
| `create_document` | epic / story / task / … جدید |
| `complete_section` | پیش‌نویس وقتی `--ai` داده باشید |

1. `get_document` را صدا بزنید (`prd`، `EPIC-001`، …) و `revision` را نگه دارید.
2. یک بخش `##` (یا `status`) را با `update_document` و همان `revision` عوض کنید.
3. اگر revision جور نبود دوباره بخوانید — فایل را چیز دیگری عوض کرده.
4. عنوان تازه نسازید. MCP فلگ `--force` ندارد.

منبع‌ها شبیه `mpos://doc/STORY-001` هستند.

## اتصال هوش مصنوعی

هوش مصنوعی اختیاری است. به یک سرور **محلی** وصل می‌شود: Ollama، LM Studio، یا هر API سازگار با OpenAI روی HTTP. تا `--url` را به ابر ندهید، چیزی به مدل ابری نمی‌رود.

1. سرور را روشن کنید (پیش‌فرض Ollama: `http://127.0.0.1:11434`، معمولاً LM Studio: `http://127.0.0.1:1234`).
2. در فضای کاری فعال کنید:

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai config --provider openai-compatible --url http://127.0.0.1:1234 --model local-model
```

3. اتصال را چک کنید:

```bash
mpos ai models
mpos ai config
```

4. یک بخش را پیش‌نویس کنید (متن را چاپ می‌کند؛ فایل را نمی‌نویسد):

```bash
mpos ai complete "معیار پذیرش برای نام یکتای فضای کاری" --doc STORY-001 --section "Acceptance Criteria"
```

اگر خواستید در Markdown بماند، با `mpos doc update` ذخیره کنید.

`--disable` هوش مصنوعی را بدون پاک کردن تنظیمات خاموش می‌کند. گفتگوی تعاملی: `mpos ai interactive`.

برای پیش‌نویس از کلاینت MCP، `--ai` را به آرگومان‌های MCP اضافه کنید. `complete_section` باز هم نمی‌نویسد؛ کلاینت باید `update_document` را با `revision` جاری صدا بزند.

برای ویرایش AI یا MCP از `--force` استفاده نکنید. تغییر را داخل یک عنوان `##` نگه دارید.

## توسعه

سورس همین مخزن گیت‌هاب است. کلون کنید و هر طور می‌خواهید کار کنید:

```bash
npm install
npm test
npm run build
```

## مجوز

MIT
