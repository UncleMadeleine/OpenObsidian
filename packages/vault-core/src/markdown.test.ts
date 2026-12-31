import { describe, expect, it } from 'vitest';
import { buildBacklinks, extractWikiLinks, resolveWikiLink } from './markdown.js';

describe('markdown vault utilities', () => {
  it('extracts wiki links, aliases and embeds', () => {
    expect(extractWikiLinks('See [[Notes/Alpha|first]] and ![[image.png]]')).toEqual([
      { raw: '[[Notes/Alpha|first]]', target: 'Notes/Alpha', alias: 'first', embed: false },
      { raw: '![[image.png]]', target: 'image.png', alias: undefined, embed: true },
    ]);
  });

  it('resolves unique basenames but rejects ambiguous matches', () => {
    const files = ['a/Alpha.md', 'b/Beta.md'];
    expect(resolveWikiLink('Alpha', files)).toBe('a/Alpha.md');
    expect(resolveWikiLink('Missing', files)).toBeUndefined();
    expect(resolveWikiLink('Same', ['a/Same.md', 'b/Same.md'])).toBeUndefined();
  });

  it('builds backlinks with source line numbers', () => {
    const files = new Map([
      ['Alpha.md', '# Alpha'],
      ['Beta.md', 'Links to [[Alpha]]\nand [[Alpha|again]]'],
    ]);
    expect(buildBacklinks(files)).toEqual([
      { sourcePath: 'Beta.md', targetPath: 'Alpha.md', line: 0 },
      { sourcePath: 'Beta.md', targetPath: 'Alpha.md', line: 1 },
    ]);
  });
});
