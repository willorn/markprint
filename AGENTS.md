# Repository Guidelines

## 强制

- 使用中文回答

## Project Structure & Module Organization
- `src/` — application code
  - `pages/` (views like `Home.vue`, `Editor.vue`)
  - `router/` (Vue Router setup)
  - `stores/` (Pinia stores)
  - `assets/` (global styles, static assets)
- `index.html` — Vite entry
- `vite.config.ts` — build/dev configuration
- `tsconfig*.json` — TypeScript settings
- `.eslintrc.cjs`, `.prettierrc.json`, `.editorconfig` — code style

## Build, Test, and Development Commands
- `npm run dev` — start Vite dev server at `http://localhost:5173`
- `npm run build` — type‑check then build to `dist/`
- `npm run preview` — preview the production build
- `npm run typecheck` — run `vue-tsc` type checking
- `npm run lint` / `npm run lint:fix` — run ESLint (optionally autofix)
- Tests: Vitest is available. Run with `npx vitest` (or add a script `"test": "vitest"`).

## Coding Style & Naming Conventions
- Formatting: Prettier (2‑space indentation, LF, single quotes).
- Linting: ESLint with `plugin:vue/vue3-recommended` and TypeScript rules.
- Vue SFCs: `<script setup lang="ts">` preferred.
- Naming:
  - Components: `PascalCase` (e.g., `PrintPreview.vue`).
  - Files/dirs: `kebab-case` (except SFCs).
  - Composables: `useXxx.ts` (e.g., `use-paged.ts`).
  - Stores: Pinia `defineStore` in `src/stores/` (e.g., `app.ts`).
  - Aliases: import via `@/…`.

## Testing Guidelines
- Framework: Vitest (unit tests), Vue Test Utils as needed.
- Location/pattern: `src/**/*.spec.ts` (and `.test.ts`).
- Goals: focus on pure functions, store actions, and critical UI logic.
- Run: `npx vitest` or `vitest --run` in CI.

## Commit & Pull Request Guidelines
- Commits: prefer Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`). Keep messages imperative and scoped (e.g., `feat(editor): add markdown paste`).
- PRs: include purpose, key changes, screenshots/recordings for UI, and linked issues. Pass `typecheck` and `lint` before requesting review.

## Security & Configuration Tips
- Node 18+ recommended. Keep secrets out of the repo; use environment files (`.env`, `.env.local`) and Vite `import.meta.env`.
- Do not introduce new build tools without discussion; keep Vite + Vue as the baseline.

## Agent‑Specific Instructions
- Make minimal, scoped changes; respect existing conventions and file layout.
- Update docs when changing commands or structure.
- Avoid unrelated refactors; run `npm run lint:fix` and `npm run typecheck` before handoff.

## 20251108前端规范

1. 单行代码块：单行代码块中使用空格，例如 function foo () { return true }
2. 大括号风格：统一使用 One True Brace Style（OTBS）风格，例如 if (foo) { bar() } else { baz() }
3. 变量命名：使用驼峰式命名（camelCase），例如 const userName = 'Tom'
4. 拖尾逗号：多行时可使用拖尾逗号，同一行时禁止使用
5. 逗号空格：逗号前不加空格，逗号后加空格，例如 const foo = 1, bar = 2
6. 逗号风格：使用标准风格（逗号放在行尾）
7. 计算属性的空格：禁止在计算属性内使用空格，例如 obj['foo']
8. 拖尾换行：文件末尾保留一个换行符
9. 函数调用：函数调用时禁止使用空格，例如 fn()
10. 缩进：使用 2 个空格进行缩进，不使用 Tab
11. 对象字面量键值：冒号后加空格，冒号前不加空格，例如 const obj = { 'foo': 'bar' }
12. 构造函数首字母大写：构造函数首字母大写以示区分，例如 const user = new Person()
13. 构造函数参数：即使无参数也要保留括号，例如 const person = new Person()
14. 链式调用：一行最多四个链式调用，超过需换行
15. 空行：最大连续空行数为 2
16. 链式赋值：禁止使用链式赋值
17. 变量声明：每个声明只声明一个变量
18. 分号：推荐不使用分号（遵循 ASI 自动插入规则）
19. 代码块空格：代码块前添加空格，例如 if (a) { b() }
20. 函数声明空格：命名函数在括号前加空格，例如 function func (x) {}
21. 操作符空格：操作符前后都添加空格，例如 const sum = 1 + 2
22. BOM：禁止使用带 BOM 的文件
