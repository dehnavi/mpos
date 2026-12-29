import * as path from 'path';
import { fileExists, readJson, writeJson } from '../utils/fileUtils';
import { ConfigSchema } from '../validation/schemas';
import { DocumentType, ID_PREFIXES, MPOSConfig } from '../domain/types';

const CONFIG_RELATIVE_PATH = path.join('.mpos', 'config.json');

export function configPath(root: string): string {
  return path.join(root, CONFIG_RELATIVE_PATH);
}

export async function configExists(root: string): Promise<boolean> {
  return fileExists(configPath(root));
}

export async function loadConfig(root: string): Promise<MPOSConfig> {
  // Never silently reset project settings or ID counters on a JSON error.
  const raw = await readJson<unknown>(configPath(root));
  return ConfigSchema.parse(raw);
}

export async function saveConfig(root: string, config: MPOSConfig): Promise<void> {
  await writeJson(configPath(root), config);
}

/**
 * Mint the next ID for a document type and persist the incremented counter.
 * This is the only place IDs are minted (naming-rules.md §5).
 */
export async function nextId(root: string, type: DocumentType): Promise<string> {
  const spec = ID_PREFIXES[type];
  if (!spec) {
    throw new Error(`Document type "${type}" does not use generated IDs`);
  }
  const config = await loadConfig(root);
  const next = (config.counters[spec.counterKey] ?? 0) + 1;
  config.counters[spec.counterKey] = next;
  await saveConfig(root, config);
  return `${spec.prefix}-${String(next).padStart(3, '0')}`;
}

export function resolvePath(
  config: MPOSConfig,
  root: string,
  key: keyof MPOSConfig['paths'],
  ...parts: string[]
): string {
  return path.join(root, config.paths[key], ...parts);
}
