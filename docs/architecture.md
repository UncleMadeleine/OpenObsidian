# Architecture

## 目标

OpenObsidian 是一个本地优先、直接兼容 Obsidian vault 格式的开源客户端。桌面端优先采用 Electron，以获得与 Obsidian 接近的 Chromium + Node.js 插件运行环境；移动端将在核心逻辑稳定后通过 Capacitor 或独立 WebView 壳实现。

## 分层

```text
┌────────────────────────────────────────────┐
│ Renderer (React + CodeMirror)              │
│  - file explorer / editor / preview        │
│  - command palette / settings               │
├────────────────────────────────────────────┤
│ Plugin Host                                 │
│  - manifest discovery                      │
│  - capability-scoped API bridge             │
│  - lifecycle / event / command registry     │
├────────────────────────────────────────────┤
│ Vault Core                                  │
│  - path model / indexing / WikiLink         │
│  - backlinks / metadata / canvas model      │
├────────────────────────────────────────────┤
│ Electron Main                               │
│  - filesystem / dialogs / watchers          │
│  - secure IPC / window management           │
└────────────────────────────────────────────┘
```

## 安全模型

- `nodeIntegration: false`，`contextIsolation: true`。
- Preload 只暴露最小、类型化的 IPC API。
- 主进程维护允许访问的 vault 根目录；所有文件路径必须位于已授权根目录内。
- 插件不能直接访问 `fs`、`child_process` 或任意网络。
- 插件能力通过 manifest 与用户授权分级：只读、笔记写入、命令、UI、网络。

## Vault 模型

Vault 是目录，不是数据库。索引可以从目录重建，`.obsidian/` 中的配置与插件目录保持原样。所有写入采用原子替换，避免崩溃时截断笔记。

## 插件兼容策略

Obsidian 插件通常依赖 `window.obsidian`、`require('obsidian')`、DOM、Electron 和特定 CSS。OpenObsidian 不承诺第一天 100% 兼容，而是采用 API 兼容等级与真实插件回归集逐步扩大兼容面。

详见 [plugin-compatibility.md](./plugin-compatibility.md)。

## 同步

同步与 vault 核心解耦。第一阶段支持 Git/WebDAV 等通用后端；官方 Obsidian Sync 协议只在法律、安全和技术边界清晰时考虑，不读取或复用官方闭源代码。
