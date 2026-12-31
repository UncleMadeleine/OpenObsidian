# Contributing

感谢参与 OpenObsidian。

## 本地开发

```bash
pnpm install
pnpm dev
```

提交前请运行：

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm lint
```

## 提交规范

- `feat:` 新功能
- `fix:` 修复
- `docs:` 文档
- `refactor:` 重构
- `test:` 测试
- `chore:` 构建或依赖

## 插件兼容性

修改插件 API 时，请同步更新 `docs/plugin-compatibility.md`，并为新增 API 添加测试。不要默认所有 Obsidian 插件都能工作；兼容性必须逐项验证。

## 安全

请不要在 Issue 或 PR 中提交真实 vault、令牌、密码或个人笔记。涉及插件执行、文件写入或同步协议的改动需要明确安全说明。
