# Plugin Compatibility

## 兼容等级

| 等级 | 含义                                     |
| ---- | ---------------------------------------- |
| A    | API 与运行时行为完整兼容，加入自动回归集 |
| B    | 主要 API 可用，少量边缘行为不同          |
| C    | 可加载，但功能受限或需要用户配置         |
| D    | 尚不兼容                                 |

## 当前策略

桌面端使用 Electron，以贴近 Obsidian 的 Chromium + Node.js 环境。插件运行在受限宿主中，不直接获得主进程权限。

### 第一批需要实现的 API

- `Plugin`、`PluginSettingTab`、`MarkdownView`、`ItemView`
- `App`、`Vault`、`Workspace`
- `TFolder`、`TFile`、`TCache` 基础元数据模型
- `Notice`、`Modal`、`Setting`、`Menu`、`Component`
- `editor` 与 `MarkdownView` 基础编辑接口
- `registerCommand`、`registerEvent`、`addCommand`
- `metadataCache` 的基础 frontmatter、tags、links 查询

### 明确不承诺的事项

- 依赖 Obsidian 内部私有 API 的插件。
- 依赖官方 Sync/Publish 服务端或账号体系的插件。
- 直接加载原生 Node 模块且未提供兼容版本的插件。
- 使用未公开 CSS 类名或内部 DOM 结构的 UI 插件。

## 回归集

每个兼容等级 A/B 的 API 必须至少有一个真实插件测试。测试插件应覆盖：

1. 加载与卸载生命周期。
2. 命令注册与执行。
3. 文件读取、监听与写入。
4. 编辑器操作与光标位置。
5. 设置持久化。
6. UI 注册与清理。

## 插件发现

标准目录：

```text
.obsidian/plugins/<plugin-id>/manifest.json
.obsidian/plugins/<plugin-id>/main.js
.obsidian/plugins/<plugin-id>/styles.css
```

社区插件市场不是第一里程碑；用户可以先手动安装插件目录。
