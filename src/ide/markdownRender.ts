import { MARKER_NAMES } from '../utils/markdownUtils';

const MARKER_STRONG_RE = new RegExp(`<strong>\\[(${MARKER_NAMES.join('|')})\\]</strong>`, 'g');

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] ?? ch));
}

function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

/** Small Markdown subset for the IDE preview — no extra parser package. */
export async function renderMarkdownHtml(body: string): Promise<string> {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let i = 0;
  let list: string | undefined;
  const closeList = () => {
    if (list) {
      html.push(`</${list}>`);
      list = undefined;
    }
  };

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('```')) {
      closeList();
      const fence: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        fence.push(escapeHtml(lines[i]));
        i += 1;
      }
      html.push(`<pre><code>${fence.join('\n')}</code></pre>`);
      i += 1;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      i += 1;
      continue;
    }
    const item = line.match(/^[-*]\s+(.*)$/);
    if (item) {
      if (list !== 'ul') {
        closeList();
        html.push('<ul>');
        list = 'ul';
      }
      html.push(`<li>${inline(item[1])}</li>`);
      i += 1;
      continue;
    }
    if (!line.trim()) {
      closeList();
      i += 1;
      continue;
    }
    closeList();
    html.push(`<p>${inline(line)}</p>`);
    i += 1;
  }
  closeList();
  return html.join('\n').replace(MARKER_STRONG_RE, '<span class="marker marker-$1"><strong>[$1]</strong></span>');
}
