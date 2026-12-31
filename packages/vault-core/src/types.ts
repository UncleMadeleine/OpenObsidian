export interface VaultFile {
  path: string;
  name: string;
  extension: string;
  size: number;
  modifiedAt: number;
}

export interface WikiLink {
  raw: string;
  target: string;
  alias?: string;
  embed: boolean;
}

export interface Backlink {
  sourcePath: string;
  targetPath: string;
  line: number;
}
