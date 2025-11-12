# Polyglot Learning Frontend

React + TypeScript + Tailwind CSS 单页应用，聚焦 English (US) 学习，提供口语、单词与短文阅读三大页面，并与 Mastra 服务端的 GPT-4o-mini 接口对接。

## 功能概览
- 🎙️ **口语练习（/speaking）**：固定使用 English (US)，支持语音输入转写、纠错建议与朗读示范。
- 🔎 **单词查询（/vocabulary）**：查词即返音标、例句与同义词，可一键播放发音。
- 📖 **短文阅读（/reading）**：根据主题、语气与长度生成英语短文，附带词汇提示与理解问题。
- ⚙️ **工程化**：TypeScript + Vite + TailwindCSS，集成 Husky、lint-staged、Commitlint 与 Prettier。

## 本地运行
```bash
npm install
cp .env.example .env.local # 根据需要修改 API 地址
npm run dev
```

默认读取 `VITE_API_BASE_URL` 指向 Mastra 服务端；若暂未部署，可将 `VITE_USE_API_MOCKS` 设为 `true` 使用内置示例数据。所有功能固定输出英语内容，暂无语言切换。

## Cloudflare Pages 部署
`wrangler.toml` 已声明 build 命令与输出目录，可通过以下指令部署：
```bash
cd frontend
wrangler pages deploy --project-name=<your-pages-project> --branch=main dist
```
可在 Cloudflare 后台或 `wrangler` 中配置 `VITE_API_BASE_URL` 等环境变量对接 Workers。

## 重要脚本
- `npm run dev`：本地开发调试。
- `npm run build`：类型检查 + 产物构建。
- `npm run lint` / `lint:fix`：ESLint 检查或自动修复。
- `npm run format`：Prettier 排版（内置 Tailwind class 排序）。

提交前 Husky 会自动执行 lint-staged 与 Commitlint（需在仓库根目录执行 `git init && npm run prepare` 初始化钩子）。
