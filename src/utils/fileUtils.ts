import { copyFile as fsCopyFile, mkdir, readdir, readFile as fsReadFile, stat, writeFile as fsWriteFile } from 'node:fs/promises';
import * as path from 'path';

export async function ensureDir(dirPath: string): Promise<void> {
  await mkdir(dirPath, { recursive: true });
}

export async function writeFile(filePath: string, content: string): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await fsWriteFile(filePath, content, 'utf-8');
}

export async function readFile(filePath: string): Promise<string> {
  return fsReadFile(filePath, 'utf-8');
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await fsReadFile(filePath, 'utf-8')) as T;
}

export async function writeJson(filePath: string, data: unknown): Promise<void> {
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

export async function copyFile(src: string, dest: string): Promise<void> {
  await mkdir(path.dirname(dest), { recursive: true });
  await fsCopyFile(src, dest);
}

async function walkFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walkFiles(abs)));
    else if (entry.isFile()) files.push(abs);
  }
  return files;
}

export async function listMarkdownFiles(dir: string): Promise<string[]> {
  if (!(await fileExists(dir))) return [];
  return (await walkFiles(dir)).filter((f) => f.endsWith('.md')).sort();
}

export async function listFiles(dir: string, pattern: string): Promise<string[]> {
  if (!(await fileExists(dir))) return [];
  const names = await readdir(dir);
  const star = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  const re = new RegExp(`^${star}$`);
  return names.filter((n) => re.test(n)).map((n) => path.join(dir, n)).sort();
}

export function resolveProjectPath(projectRoot: string, ...parts: string[]): string {
  return path.resolve(projectRoot, ...parts);
}

export function relativePath(from: string, to: string): string {
  return path.relative(from, to).replace(/\\/g, '/');
}
