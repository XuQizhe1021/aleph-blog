# 个人博客（Astro + 本地管理后台 + 配置驱动）
这是一个偏简洁、轻量、移动端优先的 Astro 个人博客模板，包含本地管理后台与 GitHub Pages 发布流程。当前版本已经从“源码硬编码”升级为“配置驱动”，新增功能可在后台进行开关、文案和参数管理，尽量减少后续手改源码。

## 功能总览
- 内容与基础能力：Markdown/MDX、KaTeX、搜索、分类浏览、响应式、深浅色主题、SEO 基础页面（sitemap/robots）
- 视觉与交互增强：页脚动态问候（按访问者本地时间分钟级判定）、可选节日短时动效、自定义鼠标皮肤（浅/深主题下支持正常态、点击态、加载态）、主题联动滚动条、可开关的 Astro ViewTransitions、切页后主题状态自动保持
- 内容呈现增强：目录滚动联动高亮、代码块一键复制、Mermaid 渲染（失败自动兜底）、文章页顶部阅读进度条
- 实用工具：可收纳侧边栏（切页保持开合状态，避免“先展开后收起”闪动）、页脚站点运行时长、随机文章入口（页脚 + 404）、支持年份锚点与月份收纳的时光机页面、右下角快捷栏（回到顶部 / 回到底部 / 当前页二维码 / 打赏）
- 社交互动：Giscus 评论（按页面类型控制，暂未完成）、链接/数字名片页面（支持后台配置排序）
- 管理后台：文章管理、分类管理、打赏图管理、配置中心（预览/保存/发布并记录时间）；配置区采用左侧导航驱动，点击对应条目才展示右侧配置卡片，侧边栏始终展开

## 快速开始
### 1) 安装与启动
```bash
npm install
npm run dev:all
```
- 博客预览：`http://localhost:4321/`
- 管理后台：`http://localhost:4322/admin`

### 2) 常用命令
```bash
npm run dev
npm run admin
npm run test
npm run build
npm run og:image -- https://example.com/cover.png
```

## 内容管理
文章仍然放在 `src/content/blog/*.md`（或 `.mdx`），Frontmatter 示例：
```md
---
title: 我的第一篇文章
description: 一句话简介（可选）
pubDate: 2026-01-17
categories:
  - 分类
draft: false
---
```
管理后台支持上传、覆盖、删除、分类批量调整、渲染预览、资源管理（`public/reward.*`）。

## 配置中心（重点）
统一配置文件：`data/site-settings.json`。  
前端通过 `src/config/site-settings.ts` 统一读取，不建议在页面组件里散读硬编码。

### 配置模型
- `site_features`：功能开关（视觉/内容/工具/社交）
- `site_texts`：文案配置（问候语、复制提示、侧边栏文案、链接页文案等）
- `site_theme_tweaks`：视觉参数（过渡时长/曲线、问候时段边界、动效时长、六槽位鼠标皮肤值、TOC 偏移、站点起始时间）
- `site_integrations`：第三方配置（Giscus）与链接名片列表

### 保存与发布
后台配置中心提供：
- 预览：查看当前配置 JSON
- 保存草稿：更新 `savedAt`
- 发布生效：更新 `publishedAt`

注意：这是静态站点，发布配置后若要线上立即生效，仍需按你的部署流程触发构建（例如 push 到 `main`）。

配置中心中的“视觉参数”卡片支持直接上传鼠标皮肤文件。上传时会自动按槽位重命名到 `public/cursors/`（例如 `cursor-normal-light.*`），并回写到配置文件；可勾选“上传后自动发布到 GitHub”一键完成 commit 与 push。

## 分享与 SEO（Open Graph）
所有使用 `Layout.astro` 的页面以及独立的 `software/release` 落地页都会输出 Open Graph 标签：

```html
<meta property="og:title" content="页面标题" />
<meta property="og:description" content="页面摘要" />
<meta property="og:image" content="https://example.com/og-image.png" />
<meta property="og:url" content="当前页面的完整 URL" />
```

分享图统一由 `src/site.config.ts` 的 `ogImage` 字段控制，默认使用站内 `/og-image.png`（白底黑色 aleph 图标版封面）。后续拿到最终图片链接后，可用脚本一键替换：

```bash
npm run og:image -- https://example.com/your-cover.png
# 或交互式输入
npm run og:image
```

脚本只修改 `ogImage` 一处配置，所有页面会自动同步；重新构建并部署后生效。微信朋友圈可能缓存旧卡片，必要时等待缓存刷新。

## 右下角快捷栏
页面右下角固定显示一条竖向工具条，从上到下依次为：回到顶部、回到底部、当前页二维码、打赏。二维码在构建期按页面规范链接生成，点击“扫码”后在左侧弹窗展示，默认不触发下载（需要保存时可右键图片另存为）。

## 新增页面与入口
- 时光机：`/time-machine`
- 链接/数字名片：`/links`
- 404 页面已增加随机文章入口

## 部署说明（GitHub Pages）
仓库中已包含 `.github/workflows/deploy.yml`。  
首次配置请在 GitHub 仓库 `Settings -> Pages` 中将 `Build and deployment` 设置为 `GitHub Actions`。之后 push 到 `main` 会自动构建发布。

## 兼容与降级策略
- Feature Flag 默认保守值，支持灰度和快速回滚（直接关闭对应开关）
- 浏览器增强逻辑均有客户端检测与失败兜底（复制、Mermaid、评论脚本）
- 全局 UI 状态（主题/侧边栏）由 Layout 统一管理，切页前后同步根节点状态，避免多组件重复写入导致状态抖动
- 不改变既有内容目录与主要路由结构，尽量保持现有视觉语言与性能基线

## 最近体验修复
- 代码块复制按钮改为挂载在独立外层容器上，移动端横向滚动代码时仍固定停留在右上角
- 自定义鼠标皮肤补齐整页默认态覆盖，并在主题切换时主动同步光标变量，减少状态切换瞬间回退系统鼠标的问题

## 最近页面增强
- 文章列表页新增轻量排序切换，支持“最新 / 最近更新 / 标题”三种浏览方式，且不打断原有分页节奏
- 文章详情页新增细线式阅读进度条，使用现有紫绿主题体系，保持简洁与流畅感
- 分类页卡片补充最近更新日期，让分类视图兼具目录索引与内容活跃度提示
- 时光机升级为年份锚点 + 月份分段收纳结构，更适合按时间回看内容轨迹

## 最近移动端修复
- 文章页目录按钮、回到顶部、回到底部改为基于全局事件委托的交互绑定，避免 Astro 切页后按钮失效
- 手机端移除原左侧侧边栏入口与面板，将其状态信息、快捷入口与活动提示并入顶栏抽屉菜单；PC 端侧边栏保持不变
- 目录当前阅读位置高亮改为在滚动、缩放和 Astro 切页后重新同步，避免切页后仍引用旧页面标题节点
- 手机端顶栏抽屉继续简化为纯菜单结构，彻底删除侧边栏信息卡片，并将时光机合并为普通菜单项；PC 端保持原导航与侧边栏结构
