# MPOS

**Belgeler:** [English](README.md) · [فارسی](README.fa.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Nederlands](README.nl.md)

MPOS ürün belgelerini ve planlamayı depodaki sıradan Markdown dosyaları olarak tutar. Veritabanı yoktur. Siz ve araçlarınız aynı dosyaları okur ve düzenler.

CLI komutu `mpos`. `markdownmpos` aynı komuttur. Node.js 18 veya daha yeni.

Bu proje **açık kaynaktır** (MIT). Fork edin, değiştirin, dilediğiniz gibi geliştirin.

## Kurulum

```bash
npm install markdownmpos
```

Bu yeter. Proje klasöründen `npx mpos` ile çalıştırın. `mpos` komutunu PATH’e almak için:

```bash
npm install -g markdownmpos
```

Paket: [npmjs.com/package/markdownmpos](https://www.npmjs.com/package/markdownmpos)

## Deneyin

```bash
mpos init --name "My Project"
mpos doctor
mpos doc create epic "Team workspaces"
mpos doc create story "Create a workspace" --epic EPIC-001
mpos doc update --id STORY-001 --section "Summary" --text "A user can create a workspace."
mpos status
```

`init` var olan dosyaların üzerine yazmaz. Canlı belgeler (`docs/prd.md` ve diğerleri) bir kez oluşturulur; sonra tek bir `##` bölümünü `mpos doc update` ile değiştirirsiniz.

## Komutlar

| Komut | Ne işe yarar |
|---------|----------------|
| `mpos init` | Klasörleri ve şablonları kurar |
| `mpos doctor` | Çalışma alanını kontrol eder |
| `mpos status` | Sayılar, sprint, Git |
| `mpos doc create` | epic, story, task, sprint, decision, change-request, change-report |
| `mpos doc update` | Bir bölüm ve/veya `status` |
| `mpos doc validate` | Şema, başlıklar, bağlantılar |
| `mpos doc diff` | Bir kimlik için Git diff |
| `mpos search` | Metin veya işaretler |
| `mpos ide` | Yerel tarayıcı arayüzü |
| `mpos ai` | İsteğe bağlı yerel LLM |
| `mpos mcp` | Yapay zekâ asistanları için MCP (okuma ve yazma) |

`mpos plan` veya `mpos conflict scan` yoktur. Görevi `mpos doc update --id TASK-001 --status active` ile değiştirin.

## MCP bağlantısı

`mpos mcp` [Model Context Protocol](https://modelcontextprotocol.io) konuşur (**stdio**). Cursor, Claude Desktop veya herhangi bir MCP istemcisini **başlatılmış** bir çalışma alanına yöneltin. `--root` için **mutlak** yol kullanın.

Okuma ve yazma varsayılan olarak açıktır. `--readonly` yazmayı kapatır. `--ai` `complete_section` aracını ekler (yalnızca taslak; kaydetmez).

```bash
mpos mcp --root /absolute/path/to/workspace
mpos mcp --root /absolute/path/to/workspace --readonly
mpos mcp --root /absolute/path/to/workspace --ai
```

`command` `mpos` veya `markdownmpos` olabilir. Binary PATH’te değilse `npx` kullanın:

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

Proje dosyası `.cursor/mcp.json` veya kullanıcı dosyası `~/.cursor/mcp.json`:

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

Kaydettikten sonra Cursor’ı yeniden başlatın (veya MCP’yi yenileyin).

### Claude Desktop

Claude yapılandırmasını düzenleyin (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`) ve aynı `mcpServers` bloğunu koyun. Claude Desktop’ı yeniden başlatın.

### Araçlar ve güvenli düzenleme

| Araç | Rol |
|------|------|
| `list_documents` | Belgeleri listeler, isteğe bağlı tür süzgeci |
| `get_document` | Bir belgeyi ve `revision` değerini yükler |
| `search_documents` | Metin veya işaret arar |
| `validate_workspace` | Şema, başlıklar, bağlantılar |
| `workspace_status` | Sayılar ve sprint |
| `update_document` | Bir `##` bölümü ve/veya `status` (`revision` gerekir) |
| `create_document` | Yeni epic / story / task / … |
| `complete_section` | `--ai` verdiyseniz taslak metin |

1. `get_document` çağırın (`prd`, `EPIC-001`, …) ve `revision` değerini saklayın.
2. Tek bir `##` bölümünü (veya `status`) `update_document` ve o `revision` ile değiştirin.
3. Revision uyuşmazsa yeniden okuyun — dosyayı başka bir süreç değiştirmiştir.
4. Yeni başlık uydurmayın. MCP’de `--force` yoktur.

Kaynaklar `mpos://doc/STORY-001` biçimindedir.

## Yapay zekâ bağlantısı

Yapay zekâ isteğe bağlıdır. **Yerel** bir sunucuya bağlanır: Ollama, LM Studio veya OpenAI uyumlu bir HTTP API. `--url` ile bir bulut adresine işaret etmedikçe veri bulut modeline gitmez.

1. Sunucuyu başlatın (Ollama varsayılanı: `http://127.0.0.1:11434`, LM Studio çoğu zaman `http://127.0.0.1:1234`).
2. Çalışma alanında açın:

```bash
mpos ai config --provider ollama --url http://127.0.0.1:11434 --model llama3.1
mpos ai config --provider lmstudio --url http://127.0.0.1:1234 --model local-model
mpos ai config --provider openai-compatible --url http://127.0.0.1:1234 --model local-model
```

3. Bağlantıyı kontrol edin:

```bash
mpos ai models
mpos ai config
```

4. Bir bölüm taslağı üretin (metni yazdırır; dosyaya yazmaz):

```bash
mpos ai complete "Acceptance criteria for a unique workspace name" --doc STORY-001 --section "Acceptance Criteria"
```

Markdown’a koymak isterseniz `mpos doc update` ile kaydedin.

`--disable` ayarları silmeden yapay zekâyı kapatır. Etkileşimli sohbet: `mpos ai interactive`.

MCP istemcisinin aynı şekilde taslak üretmesi için MCP argümanlarına `--ai` ekleyin. `complete_section` yine yazmaz; istemci güncel `revision` ile `update_document` çağırmalıdır.

AI veya MCP düzenlemelerinde `--force` kullanmayın. Değişikliği tek bir `##` başlığında tutun.

## Geliştirme

Kaynak bu GitHub deposudur. Klonlayın ve dilediğiniz gibi çalışın:

```bash
npm install
npm test
npm run build
```

## Lisans

MIT
