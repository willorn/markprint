# PDF Maker — Vue 3 Scaffold

这是一个基于 Vue 3 + Vite + TypeScript 的工程化脚手架，后续用于实现：Markdown/TXT 输入 → 分页预览 → 打印/导出（所见即所得）。

## 技术栈
- Vite 5 + Vue 3 + TypeScript
- Vue Router + Pinia
- ESLint + Prettier（与 TypeScript、Vue 规则集集成）
- Vitest（可选，后续补充测试）

## 快速开始

- 安装依赖：`npm i`（或 `pnpm i` / `yarn`）
- 开发运行：`npm run dev`
- 类型检查：`npm run typecheck`
- 代码检查：`npm run lint`（自动修复 `npm run lint:fix`）
- 生产构建：`npm run build`，本地预览：`npm run preview`

目录结构：
- `src/`：源码目录（`pages/`、`router/`、`stores/`、`assets/`）
- `vite.config.ts`：Vite 配置
- `tsconfig*.json`：TypeScript 配置
- `.eslintrc.cjs` / `.prettierrc.json` / `.editorconfig`：工程化配置

更多使用说明见 `LOCAL_DEV.md` 与 `DEPLOYMENT.md`。

