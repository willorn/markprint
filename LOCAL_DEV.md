# 本地开发（Vue 3 方案）

## 环境要求
- Node.js 18+（推荐 20+）
- 包管理器任选：npm / pnpm / yarn

## 安装与运行
- 安装依赖：
  - npm：`npm i`
  - pnpm：`pnpm i`
  - yarn：`yarn`
- 启动开发：`npm run dev`
  - 自动在 `http://localhost:5173` 打开
- 类型检查：`npm run typecheck`
- 代码检查：`npm run lint`（自动修复 `npm run lint:fix`）
- 生产构建：`npm run build`
- 本地预览构建产物：`npm run preview`

## 目录结构（简要）
- `src/` 源码
  - `pages/` 页面（`Home.vue`、`Editor.vue`）
  - `router/` 路由
  - `stores/` Pinia 状态
  - `assets/` 样式与静态资源
- `vite.config.ts` Vite 配置（含别名 `@` → `src`）
- `tsconfig*.json` TypeScript 配置
- `.eslintrc.cjs` / `.prettierrc.json` / `.editorconfig` 工程化配置

## 开发约定
- 组件使用单文件组件（SFC）+ `<script setup lang="ts">`
- 模块路径统一使用 `@/xxx` 别名
- 提交前建议执行：`npm run lint:fix && npm run typecheck`

