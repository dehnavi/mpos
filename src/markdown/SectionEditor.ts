import {
  appendToSection as appendToSectionRaw,
  upsertSection,
  updateFrontmatter,
} from '../utils/markdownUtils';
import { parseHeadings } from './SectionLocator';
import { DocumentFrontmatter } from '../domain/types';

/** Thrown when an edit would violate an AI-safety invariant without `--force`. */
export class SectionEditError extends Error {}

/**
 * Replace the body of a top-level (`##`) section. Per ai-safety-rules.md §3/§4,
 * this refuses to create a new section or change the document's heading set/order
 * unless `force` is set.
 */
export function replaceSection(
  raw: string,
  heading: string,
  newBody: string,
  opts: { force?: boolean; append?: boolean } = {}
): string {
  const force = opts.force ?? false;
  const outline = (text: string) => parseHeadings(text)
    .filter((h) => h.level <= 2)
    .map((h) => `${'#'.repeat(h.level)} ${h.heading}`);
  const before = outline(raw);
  const matches = before.filter((line) => line.toLowerCase() === `## ${heading.toLowerCase()}`);
  if (matches.length > 1) throw new SectionEditError(`Ambiguous section "${heading}".`);
  if (!matches.length && !force) {
    throw new SectionEditError(
      `Section "${heading}" not found. Use --force to add a new top-level section ` +
        '(not recommended — see .mpos/rules/ai-safety-rules.md).'
    );
  }

  const updated = opts.append
    ? appendToSectionRaw(raw, heading, newBody)
    : upsertSection(raw, heading, newBody, 2);
  const after = outline(updated);

  if (!force && JSON.stringify(before) !== JSON.stringify(after)) {
    throw new SectionEditError(
      `Editing section "${heading}" would change the document's top-level heading set ` +
        `(${before.join(', ')} -> ${after.join(', ')}). This is not allowed without ` +
        '--force (see .mpos/rules/ai-safety-rules.md §3/§4).'
    );
  }

  return updated;
}

/**
 * Update frontmatter fields and bump `updated_at`. Rejects changes to `id`/`type`
 * unless `force` is set (ai-safety-rules.md §3).
 */
export function updateFrontmatterFields(
  raw: string,
  updates: Partial<DocumentFrontmatter>,
  opts: { force?: boolean } = {}
): string {
  const force = opts.force ?? false;
  if (!force && ('id' in updates || 'type' in updates)) {
    throw new SectionEditError('Changing "id" or "type" requires --force.');
  }
  return updateFrontmatter(raw, updates);
}
