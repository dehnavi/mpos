# MPOS — سیستم عملیاتی پروژه با Markdown

مستندات محصول و برنامه‌ریزی همان فایل‌های Markdown داخل مخزن هستند. MPOS یک CLI است (و در صورت نیاز یک سرور MCP) که این فایل‌ها را می‌سازد، بخش‌به‌بخش به‌روز می‌کند، اعتبارسنجی می‌کند و جستجو می‌کند.

نیاز: **Node.js ۲۰ یا ۲۲ به بالا**. نام بسته: `markdownmpos`. فرمان: `mpos`.

## نصب

```bash
npm install -g markdownmpos
mpos --help
```

نسخهٔ `1.0.0` روی Node ۱۸ و ۲۰ با خطای `ERR_REQUIRE_ESM` متوقف می‌شد. `1.1.0` این را برطرف کرده است.

اگر npm در دسترس نیست، از فایل `.tgz` تست‌شده:

```bash
npm install -g ./markdownmpos-1.1.0.tgz
mpos --version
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

پیش‌فرض فقط خواندنی است. برای ویرایش `--write` بگذارید. `complete_section` فقط با `--ai` فعال می‌شود و فایل را نمی‌نویسد.

```bash
mpos mcp --root /مسیر/کامل/پروژه --write
```

نمونه برای Cursor:

```json
{
  "mcpServers": {
    "mpos": {
      "command": "mpos",
      "args": ["mcp", "--root", "/absolute/path/to/workspace", "--write"]
    }
  }
}
```

قبل از ویرایش `get_document` را صدا بزنید و همان `revision` را به `update_document` بدهید.
