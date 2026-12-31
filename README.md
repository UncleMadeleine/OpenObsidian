# OpenObsidian

> 开源、插件兼容、本地优先的 Obsidian 客户端。项目与 Obsidian.md 无隶属或背书关系。

OpenObsidian 的目标是直接读写标准 Obsidian vault，不转换、不锁定格式，并在兼容的 Electron/Chromium 运行时中逐步支持第三方 Obsidian 插件。

## 当前状态

早期脚手架阶段。当前已实现：

- Electron 桌面壳与安全 IPC 桥接
- 本地 vault 选择、Markdown 文件列表、读取与保存
- CodeMirror 6 Markdown 编辑器
- 实时预览与基础文件搜索
- WikiLink、Backlink 等 vault 核心工具
- 插件 API 类型与兼容性分级文档
- 单元测试与 CI

尚未实现完整 Obsidian API、插件市场、移动端或官方 Sync 协议。

## 开发

```bash
pnpm install
pnpm dev
```

## 验证

```bash
pnpm test
pnpm typecheck
pnpm build
```

## 架构

```text
apps/desktop        Electron + React + CodeMirror 客户端
packages/vault-core vault 文件模型、WikiLink、Backlink、Markdown 工具
packages/plugin-api 面向 Obsidian 插件的 API 类型与兼容层
docs/               架构、插件兼容性与路线图
```

## 设计原则

1. **Vault 是唯一事实来源**：直接使用 `.md`、`.canvas`、`.obsidian/`，不引入私有格式。
2. **本地优先**：默认离线可用；同步是可插拔能力。
3. **安全边界清晰**：渲染进程不直接获得 Node.js；插件运行在受限宿主中。
4. **兼容性可验证**：每个 Obsidian API 都有兼容等级、测试和已知限制。
5. **UI 熟悉但不抄袭**：保留侧栏、编辑器、预览、命令面板等高效工作流。

## 许可证

MIT。
