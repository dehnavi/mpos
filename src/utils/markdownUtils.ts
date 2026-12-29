import yaml from 'js-yaml';
import { DocumentFrontmatter, MarkdownSection } from '../domain/types';
import { findSection, parseHeadings } from '../markdown/SectionLocator';

/** Section marker names, per `.mpos/rules/markdown-rules.md` §3. */
export const MARKER_NAMES = [
  'BUSINESS_RULE',
  'OPEN_QUESTION',
  'CONFLICT',
  'DECISION',
  'ASSUMPTION',
  'RISK',
  'TODO',
] as const;

export type MarkerName = (typeof MARKER_NAMES)[number];

/**
 * Matches a marker line of the form:
 * `- **[MARKER]** (optional-id) text`
 */
const MARKER_LINE_RE =
  /^\s*-\s+\*\*\[(BUSINESS_RULE|OPEN_QUESTION|CONFLICT|DECISION|ASSUMPTION|RISK|TODO)\](?:\s+\(([A-Za-z0-9_-]+)\))?\*\*(?:\s+\(([A-Za-z0-9_-]+)\))?\s+(.*)$/;

export interface MarkerMatch {
  marker: MarkerName;
  localId?: string;
  text: string;
}

export interface ParsedMarkdown {
  frontmatter: Partial<DocumentFrontmatter>;
  content: string;
  sections: MarkdownSection[];
  markers: Record<string, MarkerMatch[]>;
}

function readMatter(raw: string): { data: Record<string, unknown>; content: string } {
  const text = raw.replace(/^\uFEFF/, '');
  if (/^---[^\r\n]*\S/.test(text) && !/^---(?:ya?ml)?[ \t]*\r?\n/.test(text)) {
    throw new Error('Expected YAML frontmatter starting with a line containing only "---".');
  }
  const match = text.match(/^---(?:ya?ml)?[ \t]*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return { data: {}, content: text };
  const loaded = yaml.load(match[1]) ?? {};
  const data = (typeof loaded === 'object' && loaded !== null && !Array.isArray(loaded)
    ? loaded
    : {}) as Record<string, unknown>;
  for (const key of Object.keys(data)) {
    if (data[key] instanceof Date) data[key] = (data[key] as Date).toISOString().split('T')[0];
  }
  return { data, content: text.slice(match[0].length) };
}

export function parseMarkdown(raw: string): ParsedMarkdown {
  const { data, content } = readMatter(raw);
  // Normalize Date objects to ISO date strings (js-yaml parses YYYY-MM-DD as Date)
  for (const key of Object.keys(data)) {
    if (data[key] instanceof Date) {
      data[key] = (data[key] as Date).toISOString().split('T')[0];
    }
  }
  const sections = parseSections(content);
  const markers = extractMarkers(content);
  return {
    frontmatter: data as Partial<DocumentFrontmatter>,
    content,
    sections,
    markers,
  };
}

export function stringifyMarkdown(frontmatter: Partial<DocumentFrontmatter>, content: string): string {
  const dumped = yaml.dump(frontmatter, { lineWidth: 120, noRefs: true, sortKeys: false });
  const body = content.replace(/^\r?\n/, '');
  return `---\n${dumped}---\n${body}`;
}

export function parseSections(content: string, includeSubsections = false): MarkdownSection[] {
  const lines = content.split('\n');
  const headings = parseHeadings(content);
  return headings.map(({ heading, level, start, end }, i) => {
    const until = includeSubsections ? end : headings[i + 1]?.start;
    const text = lines.slice(start + 1, until).join('\n').trim();
    return { heading, level, content: text, markers: extractMarkersFromText(text) };
  });
}

export function getSectionContent(content: string, sectionHeading: string): string | null {
  const sections = parseSections(content);
  const section = sections.find(
    (s) => s.heading.toLowerCase() === sectionHeading.toLowerCase()
  );
  return section?.content ?? null;
}

export function upsertSection(
  content: string,
  heading: string,
  newContent: string,
  level = 2
): string {
  const section = findSection(content, heading, level);
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const body = newContent.replace(/\r?\n/g, eol);
  if (!section) {
    return `${content.trimEnd()}${eol}${eol}${'#'.repeat(level)} ${heading}${eol}${eol}${body}${eol}`;
  }
  const lines = content.split(eol);
  return [...lines.slice(0, section.start + 1), '', body, '', ...lines.slice(section.end)].join(eol);
}

export function appendToSection(
  content: string,
  sectionHeading: string,
  newContent: string
): string {
  const section = findSection(content, sectionHeading);
  if (!section) return upsertSection(content, sectionHeading, newContent);
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const lines = content.split(eol);
  const previous = lines.slice(0, section.end).join(eol).replace(/(?:\r?\n)+$/, '');
  return [previous, '', newContent.replace(/\r?\n/g, eol), '', ...lines.slice(section.end)].join(eol);
}

export function extractMarkers(content: string): Record<string, MarkerMatch[]> {
  const result: Record<string, MarkerMatch[]> = {};
  for (const line of content.split('\n')) {
    const m = line.match(MARKER_LINE_RE);
    if (!m) continue;
    const marker = m[1] as MarkerName;
    const entry: MarkerMatch = { marker, text: m[4].trim() };
    const localId = m[2] || m[3];
    if (localId) entry.localId = localId;
    (result[marker] ??= []).push(entry);
  }
  return result;
}

export function extractMarkersFromText(text: string): string[] {
  const found = new Set<string>();
  for (const line of text.split('\n')) {
    const m = line.match(MARKER_LINE_RE);
    if (m) found.add(m[1]);
  }
  return [...found];
}

export function updateFrontmatter(
  raw: string,
  updates: Partial<DocumentFrontmatter>
): string {
  const { data, content } = readMatter(raw);
  // A section-only edit shouldn't reformat YAML or discard the author's comments.
  if (!Object.keys(updates).length) {
    const header = raw.slice(0, raw.length - content.length);
    const dateLine = /^(updated_at:[ \t]*)(['"]?)\d{4}-\d{2}-\d{2}\2(?=[ \t]*(?:#.*)?\r?$)/m;
    if (dateLine.test(header)) {
      return header.replace(dateLine, (_, prefix, quote) => `${prefix}${quote}${todayString()}${quote}`) + content;
    }
  }
  const merged = { ...data, ...updates, updated_at: todayString() };
  // Convert any Date objects back to ISO date strings (js-yaml auto-parses YYYY-MM-DD as Date)
  for (const key of Object.keys(merged)) {
    if ((merged as Record<string, unknown>)[key] instanceof Date) {
      (merged as Record<string, unknown>)[key] = ((merged as Record<string, unknown>)[key] as Date)
        .toISOString()
        .split('T')[0];
    }
  }
  return stringifyMarkdown(merged as Partial<DocumentFrontmatter>, content);
}

export function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function nowString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function markdownList(items: string[], ordered = false): string {
  return items
    .map((item, idx) => (ordered ? `${idx + 1}. ${item}` : `- ${item}`))
    .join('\n');
}

export function markdownTable(headers: string[], rows: string[][]): string {
  const header = `| ${headers.join(' | ')} |`;
  const separator = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((r) => `| ${r.join(' | ')} |`).join('\n');
  return [header, separator, body].join('\n');
}
