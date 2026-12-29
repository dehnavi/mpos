# MPOS

**التوثيق:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

يحفظ MPOS وثائق المنتج والتخطيط كملفات Markdown عادية داخل المستودع. لا توجد قاعدة بيانات. أنت وأدواتك تقرآن وتعدّلان الملفات نفسها.

أمر سطر الأوامر هو `mpos`. `markdownmpos` هو الأمر نفسه. Node.js 18 أو أحدث.

المشروع **مفتوح المصدر** (MIT). انسخه وعدّله وطوّره كما تشاء.

## التثبيت

```bash
npm install markdownmpos
```

هذا يكفي. من مجلد المشروع شغّله بـ `npx mpos`. لوضع `mpos` على PATH:

```bash
npm install -g markdownmpos
```

الحزمة: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

## جرّبه

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` لا يستبدل ملفات موجودة. تُنشأ الوثائق الحيّة (`docs/prd.md` وغيرها) مرة واحدة؛ بعد ذلك تعدّل قسماً واحداً `##` بـ `mpos doc update`.

## الأوامر

| الأمر | الوظيفة |
|---------|----------------|
| `mpos init` | إنشاء المجلدات والقوالب |
| `mpos doctor` | فحص مساحة العمل |
| `mpos status` | العدّ، السبرنت، Git |
| `mpos doc create` | epic، story، task، sprint، decision، change-request، change-report |
| `mpos doc update` | قسم واحد و/أو `status` |
| `mpos doc validate` | المخطط، العناوين، الروابط |
| `mpos doc diff` | فرق Git لمعرّف واحد |
| `mpos search` | نص أو علامات |
| `mpos ide` | واجهة متصفح محلية |
| `mpos ai` | نموذج لغوي محلي اختياري |
| `mpos mcp` | MCP لمساعدي الذكاء الاصطناعي (قراءة وكتابة) |

لا يوجد `mpos plan` ولا `mpos conflict scan`. غيّر حالة المهمة بـ `mpos doc update --id TASK-001 --status active`.

## ربط MCP

يتحدث `mpos mcp` بروتوكول [Model Context Protocol](https://modelcontextprotocol.io) عبر **stdio**. وجّه Cursor أو Claude Desktop أو أي عميل MCP إلى مساحة عمل **مُهيَّأة**. استخدم مساراً **مطلقاً** مع `--root`.

القراءة والكتابة مفعّلتان افتراضياً. `--readonly` يوقف الكتابة. `--ai` يضيف أداة `complete_section` (مسودة فقط؛ لا يحفظ).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

يمكن أن يكون `command` هو `mpos` أو `markdownmpos`. إن لم يكن الأمر على PATH استخدم `npx`:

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

ملف المشروع `.cursor/mcp.json` أو ملف المستخدم `~/.cursor/mcp.json`:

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

بعد الحفظ أعد تشغيل Cursor (أو أعد تحميل MCP).

### Claude Desktop

عدّل إعداد Claude (على macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`) وضع كتلة `mcpServers` نفسها. أعد تشغيل Claude Desktop.

### الأدوات والتحرير الآمن

| الأداة | الدور |
|------|------|
| `list_documents` | سرد الوثائق مع تصفية اختيارية حسب النوع |
| `get_document` | تحميل وثيقة و`revision` |
| `search_documents` | بحث في النص أو العلامات |
| `validate_workspace` | المخطط والعناوين والروابط |
| `workspace_status` | العدّ والسبرنت |
| `update_document` | قسم `##` واحد و/أو `status` (يحتاج `revision`) |
| `create_document` | epic / story / task / … جديد |
| `complete_section` | مسودة نص عند تمرير `--ai` |

1. استدعِ `get_document` (`prd`، `EPIC-001`، …) واحتفظ بـ `revision`.
2. غيّر قسماً واحداً `##` (أو `status`) بـ `update_document` وبنفس `revision`.
3. عند اختلاف المراجعة اقرأ من جديد — عملية أخرى غيّرت الملف.
4. لا تخترع عناوين. MCP لا يملك `--force`.

الموارد بالشكل `mpos://doc/STORY-001`.

## ربط الذكاء الاصطناعي

الذكاء الاصطناعي اختياري. يتصل بخادم **محلي**: Ollama أو LM Studio أو أي واجهة HTTP متوافقة مع OpenAI. لا يُرسل شيء إلى نموذج سحابي ما لم توجّه `--url` إليه.

1. شغّل الخادم (افتراضي Ollama: `http://127.0.0.1:11434`، وغالباً LM Studio: `http://127.0.0.1:1234`).
2. فعّله في مساحة العمل:

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai config --provider openai-compatible --url http://127.0.0.1:1234 --model local-model
```

3. تحقق من الاتصال:

```bash
mpos ai models
mpos ai config
```

4. اكتب مسودة لقسم (يطبع النص ولا يكتب الملف):

```bash
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

للحفظ في Markdown استخدم `mpos doc update`.

`--disable` يوقف الذكاء الاصطناعي دون حذف الإعدادات. محادثة تفاعلية: `mpos ai interactive`.

ليتمكّن عميل MCP من المسودة نفسها أضف `--ai` إلى وسائط MCP. `complete_section` لا يكتب بعد؛ يجب أن يستدعي العميل `update_document` مع `revision` الحالي.

لا تستخدم `--force` لتعديلات الذكاء الاصطناعي أو MCP. أبقِ التغيير داخل عنوان `##` واحد.

## التطوير

المصدر هذا المستودع على GitHub. انسخه واعمل عليه كما تريد:

```bash
npm install
npm test
npm run build
```

## الرخصة

MIT
