import type { Backlink, WikiLink } from './types.js';

const WIKI_LINK = /(!?)\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g;

export function extractWikiLinks(markdown: string): WikiLink[] {
  return [...markdown.matchAll(WIKI_LINK)].map((match) => ({
    raw: match[0],
    target: match[2]?.trim() ?? '',
    alias: match[3]?.trim(),
    embed: match[1] === '!',
  }));
}

export function normalizeVaultPath(path: string): string {
  return path.replaceAll('\\', '/').replace(/^\.\//, '').replace(/^\/+/, '');
}

export function basename(path: string): string {
  return normalizeVaultPath(path).split('/').at(-1) ?? path;
}

export function stripMarkdownExtension(path: string): string {
  return path.replace(/\.md$/i, '');
}

export function resolveWikiLink(target: string, files: string[]): string | undefined {
  const normalized = stripMarkdownExtension(normalizeVaultPath(target)).toLowerCase();
  const exact = files.find(
    (file) => stripMarkdownExtension(normalizeVaultPath(file)).toLowerCase() === normalized,
  );
  if (exact) return exact;

  const byBasename = files.filter(
    (file) => stripMarkdownExtension(basename(file)).toLowerCase() === basename(normalized),
  );
  return byBasename.length === 1 ? byBasename[0] : undefined;
}

export function buildBacklinks(files: Map<string, string>): Backlink[] {
  const backlinks: Backlink[] = [];
  for (const [sourcePath, markdown] of files) {
    const lines = markdown.split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const link of extractWikiLinks(line)) {
        const targetPath = resolveWikiLink(link.target, [...files.keys()]);
        if (targetPath) backlinks.push({ sourcePath, targetPath, line: index });
      }
    });
  }
  return backlinks;
}
