export interface VaultFileDto {
  path: string;
  name: string;
  extension: string;
  size: number;
  modifiedAt: number;
}

export interface OpenObsidianBridge {
  selectVault(): Promise<string | null>;
  listFiles(root: string): Promise<VaultFileDto[]>;
  readFile(root: string, relativePath: string): Promise<string>;
  writeFile(root: string, relativePath: string, content: string): Promise<void>;
  watchVault(root: string): Promise<void>;
  onVaultChanged(callback: (relativePath: string) => void): () => void;
}

declare global {
  interface Window {
    openObsidian: OpenObsidianBridge;
  }
}
