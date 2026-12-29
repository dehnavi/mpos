# MPOS — سیستم عملیاتی پروژه با Markdown

مستندات محصول و برنامه‌ریزی همان فایل‌های Markdown داخل مخزن هستند. MPOS یک CLI است (و در صورت نیاز یک سرور MCP) که این فایل‌ها را می‌سازد، بخش‌به‌بخش به‌روز می‌کند، اعتبارسنجی می‌کند و جستجو می‌کند.

نیاز: **Node.js ۱۸ به بالا**. بسته: [markdownmpos در npm](https://www.npmjs.com/package/markdownmpos). فرمان‌ها: `mpos` و `markdownmpos` (یکی هستند). به‌روزرسانی: `npm install -g markdownmpos@latest`.

## نصب

```bash
npm install -g markdownmpos
mpos --help
markdownmpos --help
```

## کار روزمره

```bash
mpos init --name "پروژه من" --description "توضیح کوتاه" --git-init
mpos doctor
mpos doc create epic "فضای کاری تیم"
mpos doc create story "ساخت فضای کاری" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "کاربر می‌تواند فضای کاری بسازد."
mpos search "فضای کاری"
mpos status
```

`init` فایل موجود را بازنویسی نمی‌کند. سندهای زنده (`docs/prd.md` و بقیه) را فقط با `mpos doc update` ویرایش کنید.

## فرمان‌هایی که واقعاً وجود دارند

`init`، `doctor`، `status`، `doc create|update|validate|diff`، `search`، `ide`، `ai`، `mcp`.

فرمان‌هایی مثل `mpos plan` یا `mpos conflict scan` وجود ندارند. وضعیت تسک را با `mpos doc update --id TASK-001 --status active` عوض کنید.

## هوش مصنوعی محلی

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai complete "معیار پذیرش برای نام یکتا" --doc STORY-001 --section "Acceptance Criteria"
```

ویرایش باید همان بخش `##` باشد، نه کل فایل. `--force` را برای عامل هوش مصنوعی استفاده نکنید.

## MCP

هم خواندن و هم نوشتن روشن است. `--readonly` نوشتن را قطع می‌کند. `--ai` فقط پیش‌نویس می‌سازد.

```bash
mpos mcp --root /مسیر/کامل/پروژه
```

نمونه برای Cursor (`command` می‌تواند `markdownmpos` باشد):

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

قبل از ویرایش `get_document` را صدا بزنید و همان `revision` را به `update_document` بدهید.

npm: https://www.npmjs.com/package/markdownmpos
