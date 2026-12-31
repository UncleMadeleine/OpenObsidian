export type CompatibilityLevel = 'A' | 'B' | 'C' | 'D';

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  minAppVersion: string;
  description?: string;
  author?: string;
  authorUrl?: string;
  isDesktopOnly?: boolean;
}

export interface PluginCapability {
  id: string;
  level: CompatibilityLevel;
  notes?: string;
}

export interface PluginCompatibilityReport {
  pluginId: string;
  pluginVersion: string;
  appVersion: string;
  capabilities: PluginCapability[];
  testedAt: string;
}

export interface TFile {
  path: string;
  name: string;
  extension: string;
  stat: {
    size: number;
    mtime: number;
    ctime: number;
  };
}

export interface TFolder {
  path: string;
  name: string;
  children: Array<TFile | TFolder>;
}

export interface EventRef {
  id: string;
}

export interface Command {
  id: string;
  name: string;
  callback?: () => void;
}

export interface VaultApi {
  read(file: TFile): Promise<string>;
  modify(file: TFile, data: string): Promise<void>;
  create(path: string, data: string): Promise<TFile>;
  getMarkdownFiles(): TFile[];
  on(event: 'create' | 'modify' | 'delete' | 'rename', callback: (file: TFile) => void): EventRef;
}

export interface WorkspaceApi {
  getActiveFile(): TFile | null;
  openLinkText(path: string): Promise<void>;
  on(event: 'active-change' | 'layout-change', callback: () => void): EventRef;
}

export interface AppApi {
  vault: VaultApi;
  workspace: WorkspaceApi;
  version: string;
}

export interface PluginContext {
  app: AppApi;
  manifest: PluginManifest;
  registerCommand(command: Command): EventRef;
  registerEvent(event: EventRef): void;
  saveData(key: string, value: unknown): Promise<void>;
  loadData(key: string): Promise<unknown>;
}

export abstract class Plugin {
  constructor(protected readonly context: PluginContext) {}

  abstract onload(): Promise<void> | void;
  abstract onunload(): Promise<void> | void;
}

export interface PluginModule {
  default: new (context: PluginContext) => Plugin;
}
