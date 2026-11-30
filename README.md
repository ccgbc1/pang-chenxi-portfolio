# 庞晨曦 · 场景地编 / 场景美术

React + Vite 个人作品集。PC 版心最大宽度为 1700 px。场景影片横向排列，可滑动、拖动，或使用场景名称和画面两侧的三角箭头切换。当前影片下方显示它的截图。18 张摄影作品集中在同一个相册。

作品、摄影和关于区域共享 [React Bits Prism](https://reactbits.dev/backgrounds/prism) 背景，首页视频与联系区通过渐隐过渡衔接。许可证见 `public/licenses/react-bits.txt`。大图四周留白，页面在下方以毛玻璃效果呈现。可用方向键或横滑切换，点击页面或按 Esc 退出。

主要按钮使用 SpecularButton，导航使用 PillNav，滚动时由 GradualBlur 处理页眉渐变。TargetCursor 用于桌面鼠标交互，视频控件和大图查看区域使用系统光标。

GSAP 与 ScrollTrigger 负责首页运镜、标题逐字上浮，以及影片和图片的错峰进场。系统启用减少动态效果时，页面直接展示最终排版。

## 保存与分享

- 日常查看。打开 dist 文件夹，双击「打开作品集.html」。把整个 dist 文件夹放在一起，页面会从同一目录的 media 文件夹读取图片和视频。
- 发离线版。压缩整个 dist 文件夹，对方解压后双击「打开作品集.html」。
- 备份可编辑版。保存整个项目文件夹，尤其是 src、public/media、package.json 和 pnpm-lock.yaml。换电脑后可重新安装依赖并构建。
- 发布网址。把 dist 作为静态站点的发布目录，等平台生成访问网址后再分享。本站包含约 1.1 GiB 资源，最大的 4K 影片约 593 MiB，选择能上传这类文件的托管服务。

## GitHub 发行包

从 GitHub Releases 下载 `pang-chenxi-portfolio-full.zip` 并解压。双击 `dist/打开作品集.html` 可以离线浏览全部 4K 作品。需要继续编辑时，从发行包将 `dist/media` 复制到 `public/media`，再安装依赖并启动开发服务。

发行包包含源码和可直接查看的构建成品，媒体集中在 `dist/media`。GitHub Pages 工作流从已发布的版本读取这个 ZIP，并为《雾现》生成 4K 网页码率版，以符合站点容量上限。 [GitHub Pages 容量说明](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## 开发与构建

在本目录使用 Node.js 22.12 或更高版本。

```bash
npm install
npm run dev -- --host 127.0.0.1
```

打开终端显示的本地地址。已安装依赖时，只需运行第二条命令。使用 pnpm 时，可运行 `pnpm install --frozen-lockfile` 和 `pnpm dev`。

```bash
npm run build
npm run preview
```

生产构建输出到 `dist/`，第二条命令用于本地检查构建成品。

## EdgeOne 部署

连接此仓库的 `main` 分支，构建命令使用 `npm run build` 或 `pnpm build`，输出目录为 `dist`。仓库包含图片、首页视频和五部 4K 分段影片，构建时会检查所需媒体和分段。带有五部完整 MP4 的本地项目使用完整视频，并生成可双击打开的离线页面。

## 媒体与内容

- `src/portfolio.js` 管理场景名称、媒体、摄影和个人信息。
- `src/Gallery.jsx` 管理影片展映、缩略图、摄影相册及大图查看。
- `public/media/posters/` 存放从原图导出的高分辨率封面。缩略图及大图在 `public/media/gallery/`。
- `public/media/films/` 的五段 4K MP4 由桌面的 8K 原片转码，保留原片时长和音轨。首页 `hero-reel.mp4` 是从五部作品剪成的 19 秒静音循环。

| 作品 | 对应桌面源视频 | 本地预览片段地址 |
| --- | --- | --- |
| 雾现 | `11月25日_音频修复.mp4` | `#work/wuxian` |
| 裂谷 | `7月30日(3).mp4` | `#work/rift` |
| 荒林寺 | `9月27日.mp4` | `#work/ginkgo-courtyard` |
| 搁浅 | `10月2日 (1)(4).mp4` | `#work/stranded` |
| Cyberhouse | `7月1日.mp4` | `#work/cyberhouse` |

桌面源素材继续保留。点击首页片段名称可跳转到对应的影片。
