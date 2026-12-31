import { promises as fs } from 'node:fs';
import path from 'node:path';
import { basename, normalizeVaultPath } from './markdown.js';
import type { VaultFile } from './types.js';

const IGNORED_DIRECTORIES = new Set(['.git', '.obsidian', 'node_modules', '.trash']);

export async function listMarkdownFiles(root: string): Promise<VaultFile[]> {
  const files: VaultFile[] = [];

  async function walk(directory: string): Promise<void> {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && IGNORED_DIRECTORIES.has(entry.name)) continue;
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await walk(absolute);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        const stat = await fs.stat(absolute);
        files.push({
          path: normalizeVaultPath(path.relative(root, absolute)),
          name: basename(entry.name),
          extension: '.md',
          size: stat.size,
          modifiedAt: stat.mtimeMs,
        });
      }
    }
  }

  await walk(root);
  return files.sort((a, b) => a.path.localeCompare(b.path));
}

export async function readMarkdownFile(root: string, relativePath: string): Promise<string> {
  return fs.readFile(resolveInsideRoot(root, relativePath), 'utf8');
}

export async function writeMarkdownFile(
  root: string,
  relativePath: string,
  content: string,
): Promise<void> {
  const absolute = resolveInsideRoot(root, relativePath);
  await fs.mkdir(path.dirname(absolute), { recursive: true });
  const temporary = `${absolute}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temporary, content, 'utf8');
  await fs.rename(temporary, absolute);
}

export function resolveInsideRoot(root: string, relativePath: string): string {
  const absoluteRoot = path.resolve(root);
  const absolute = path.resolve(absoluteRoot, relativePath);
  if (absolute !== absoluteRoot && !absolute.startsWith(`${absoluteRoot}${path.sep}`)) {
    throw new Error('Path escapes vault root');
  }
  return absolute;
}
