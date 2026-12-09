# 黄奕博 · Ethan Huang

极简个人项目展示页，保留简短介绍、公开项目、科研经历与联系方式。

网站：[ethanhuangebor.github.io](https://ethanhuangebor.github.io/)

## 本地预览

无需安装第三方依赖，使用 Node.js 20+ 与 Python 3：

```bash
npm run build
npm run serve
```

访问 `http://localhost:8000`。页面预渲染为 HTML，不依赖 JavaScript、GitHub API、外部字体或第三方脚本。

## 更新内容

- `data/site.json`：个人简介、公开项目、科研经历。
- `assets/css/style.css`：响应式样式。
- `scripts/build.mjs`：校验项目链接，生成根目录的 `index.html` 与发布目录 `dist/`。

编辑后运行 `npm run build`，把生成后的 `index.html` 一起提交。科研经历仅展示简介与个人贡献；代码链接只指向已确认公开的项目。新增项目前应重新检查仓库可见性及 README，Fork 不作为原创项目列入。

2026-12-09 核对了 GitHub 仓库与 README；科研简介依据本人 2026-11-12 简历，软体机械臂论文状态依据 2026-12-02 重投回执，表述为修订后在审。

## 部署

`.github/workflows/pages.yml` 在推送 `main` 后构建并部署 `dist/` 到 GitHub Pages。Vercel 同样使用 `dist/`。

发布目录仅包含生成的主页、样式、头像与 `.nojekyll`。原 `content/`、课程资料与刷题资源留在仓库中供本人归档，不参与构建或发布。学生工作数据、生活与知识栏目、旧页面路由和留言脚本已从主页移除。
