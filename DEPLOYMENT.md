# 部署说明（Vercel / Version）

本项目为 Vite + Vue 3 静态站点，支持一键部署到 Vercel（或任意静态托管平台）。

## 一、准备
- 代码推送到 Git 仓库（GitHub/GitLab/Bitbucket 均可）
- Node 运行时建议 18+（Vercel 默认即可）

## 二、通过 Vercel Web 界面部署
- 登录 https://vercel.com → New Project → Import Git Repository
- 选择你的仓库，配置：
  - Framework Preset：Vite
  - Build Command：`npm run build`
  - Output Directory：`dist`
- Deploy 完成后获得访问域名（如 `https://<app>.vercel.app`）

## 三、使用 Vercel CLI
- 安装：`npm i -g vercel`
- 首次部署：`vercel`（按提示选择项目与框架）
- 发布生产：`vercel --prod`

## 四、vercel.json（可选）
如需固定配置，可在项目根目录添加 `vercel.json`：

```json
{
  "builds": [{ "src": "package.json", "use": "@vercel/static-build", "config": { "distDir": "dist" } }],
  "framework": "vite"
}
```

## 五、其他平台
- Netlify / Cloudflare Pages：选择 Vite 或静态站点模板，构建命令 `npm run build`，输出目录 `dist`
- Nginx/静态主机：将 `dist/` 作为站点根目录即可

部署后如需我接入 CI（自动 lint/build）或环境变量管理，请告诉我你的平台与要求。

