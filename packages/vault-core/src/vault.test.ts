import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  listMarkdownFiles,
  readMarkdownFile,
  resolveInsideRoot,
  writeMarkdownFile,
} from './vault.js';

const roots: string[] = [];

async function createVault(): Promise<string> {
  const root = await fs.mkdtemp(path.join(process.env.TMPDIR ?? tmpdir(), 'openobsidian-vault-'));
  roots.push(root);
  return root;
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => fs.rm(root, { recursive: true, force: true })));
});

describe('vault filesystem', () => {
  it('lists Markdown recursively and ignores metadata directories', async () => {
    const root = await createVault();
    await fs.mkdir(path.join(root, 'notes'));
    await fs.mkdir(path.join(root, '.obsidian'));
    await fs.writeFile(path.join(root, 'Alpha.md'), '# Alpha');
    await fs.writeFile(path.join(root, 'notes', 'Beta.md'), '# Beta');
    await fs.writeFile(path.join(root, '.obsidian', 'hidden.md'), 'hidden');

    expect((await listMarkdownFiles(root)).map((file) => file.path)).toEqual([
      'Alpha.md',
      'notes/Beta.md',
    ]);
  });

  it('writes atomically and reads the saved content', async () => {
    const root = await createVault();
    await writeMarkdownFile(root, 'notes/New.md', '# New');
    expect(await readMarkdownFile(root, 'notes/New.md')).toBe('# New');
  });

  it('rejects paths that escape the vault root', async () => {
    const root = await createVault();
    expect(() => resolveInsideRoot(root, '../outside.md')).toThrow('Path escapes vault root');
  });
});
