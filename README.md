# Chinese Color Blindness｜色觉练习册

一个面向个人练习的俞自萍第六版色盲检查图考试网站。

项目把 48 张检查图整理成浏览器里的五选一练习：题目顺序和选项都会随机变化，答错达到可调上限后结束本次考试；答错的题目会进入错题本，可单独进行专项训练。

## 你可以用它做什么

- **五选一考试**：每题选择一个答案，选中后自动进入下一题。
- **随机出题**：每次开始或重新考试都会重新打乱 48 张题图的顺序。
- **可调失败上限**：默认失败 2 次，可在考试设置中调整为其他次数。
- **错题本**：记录错题、累计错误次数，并支持手动移除。
- **错题专项训练**：只练错题，每轮重新打乱题目和选项。
- **键盘复习**：错题列表获得焦点后，按 `↑` / `↓` 切换上一题或下一题。
- **自动保存**：考试进度、错题记录和主题设置保存在当前浏览器的 localStorage 中。

## 题图示例

题图来自项目内的 `public/plates/yu-sixth/` 目录，下面是实际练习图示例：

<table>
  <tr>
    <td><img src="./public/plates/yu-sixth/001.jpg" alt="第 1 题检查图" width="360"></td>
    <td><img src="./public/plates/yu-sixth/008.jpg" alt="第 8 题检查图" width="360"></td>
  </tr>
  <tr>
    <td align="center">第 1 题</td>
    <td align="center">第 8 题</td>
  </tr>
</table>

## 使用流程

1. 打开“练习台”，点击“开始考试”。
2. 观察检查图，从五个选项中选择答案；选择后会自动进入下一题。
3. 需要中途复习时，可使用右侧“快速跳题”。已作答题目会保留状态。
4. 答错的题目会自动进入“错题本”，列表中会显示累计错误次数。
5. 在错题本点击“专项训练”，开始只包含错题的新一轮练习。

## 本地运行

### 环境要求

- Node.js 18 或更高版本（推荐 Node.js 20+）
- npm、pnpm 或 yarn 任一包管理器

### 安装与启动

```bash
npm install
npm run dev
```

启动后访问终端输出的本地地址，通常是 `http://localhost:5173`。

### 常用命令

```bash
npm run lint       # ESLint 检查
npm run typecheck  # TypeScript / Vue 类型检查
npm run test:run   # 运行测试
npm run build      # 构建生产版本
npm run preview    # 预览生产构建
```

## 项目结构

```text
src/
├── data/yuSixth.ts          # 第六版题目与标准答案
├── pages/Home.vue           # 练习台、错题本和专项训练
├── components/              # PDF 编辑器与预览组件
├── services/                # 渲染、分页、导出和持久化服务
└── assets/main.css          # 全局样式
public/
├── plates/yu-sixth/         # 48 张检查图与答案来源记录
└── vendor/                  # Paged.js 浏览器端资源
```

## 题库来源

题图和答案参考开源项目中的“俞自萍第六版”目录：

- [color_weakness_detector / downloaded_images](https://github.com/lrm2017/color_weakness_detector/tree/main/downloaded_images)
- 本项目的来源与原始地址记录在 [`public/plates/yu-sixth/answers.json`](./public/plates/yu-sixth/answers.json)

本项目是个人练习工具，不提供医学诊断结论。题图、答案和第三方依赖的使用应遵循各自的来源说明与授权范围。

## 部署

这是一个纯前端 Vite 应用，可以部署到 Vercel、Netlify、Cloudflare Pages 或任意静态文件服务器：

```bash
npm run build
```

将生成的 `dist/` 目录作为静态站点目录即可。Vercel 的详细配置见 [`DEPLOYMENT.md`](./DEPLOYMENT.md)。

## 技术栈

Vue 3 · TypeScript · Vite · Vue Router · Pinia · Vitest · DOMPurify · Paged.js

