# 歌手出道计划 · 杨佳滨《10块钱》推广提案

一个纯静态的提案网站，横屏投影用。不需要构建，也没有依赖。

- 线上地址：https://yangjiabin-10kuai.vercel.app/
- 代码仓库（公开）：https://github.com/ssssssanjiu/yangjiabin-10kuai

- **index.html（首页）**：标题「歌手 / 出道计划」逐字手写出来，随后一叠 3D 画布从右侧滑入，沿对角线匀速漂移（约 4 秒一张）。
  - 滚轮、拖动、方向键都能翻动画布，松手后很快接着漂移。
  - 每块画布对应提案的一页：正面是按那页内容画的画面（`paint.js` 里的 SCENES），背面写页码和标题。
  - 鼠标在一块画布上停一下，它前面的画布会让开，它自己翻到背面；只是划过不会打断漂移。
  - 点击任意画布：画布飞出来铺满全屏，叠上 P1 的标题和圆环，转白，然后进入投影页 P1。投影页接着用白底和圆环淡入。
- **deck.html（投影页）**：P1 起每页占满一屏，纯白底，分七个模块，另有备查：
  01 为什么做 · 02 人和作品 · 03 流量打法 · 04 AI 提效工具 · 05 现场、IP 与周边 · 06 长线规划 · 07 投入与执行 · 备查。
  - 每个模块先有一张开场页，背后的粒子写出模块号，右侧列出本模块各页，悬停可预览。
  - 翻页用翻页笔或方向键（→ ↓ PageDown 空格前进，← ↑ PageUp 后退），每页里的分步也跟着走。
  - 背后是一层 3D 粒子（`field.js`）。散开时（声波）点小、线淡；聚成唱片、球、文字时点大、连线多。播放歌曲时粒子随节拍跳动。
  - 底部播放条：主打歌可播放，波形就是整场讲述的进度。
  - **T**：目录。**L**：歌词窗口（苗语段落带释义，可隐藏）。**N**：讲述备注。**Esc**：关闭弹层。
- **page.html?id=…**：旧地址，会自动转到投影页的对应页。

## 内容

全部文字在 `assets/js/data.js`，由提案原件生成。还缺的材料都标成「待补／待核／待确认」，不写没有来源的数字。

页面上不写组员姓名，只写分工：统筹、内容组、运营组、分发组、门店组，以及歌手本人。

几页是在 `deck.js` 里另外搭的（文字仍从 data.js 取）：

| 页 | 内容 |
| --- | --- |
| TEN | 「十块钱」意象：梦想票等应援物，不用真钱 |
| MV | MV 播放（`assets/media/mv.mp4`） |
| LN | 固定栏目与直播连麦，含【边走边唱】 |
| MJ | AI 漫剧（`assets/media/manju.mp4` 与 `manju/` 里的帧） |
| PF | 平台入口：抖音·汽水音乐、腾讯音乐人、B 站的公开页面截图（`assets/js/platforms.js`） |
| EV | 一首歌接进四类活动（平台音乐人活动、AI 漫剧、线下音乐活动、话题与共创）。「换一首歌试试」按钮演示这套做法可以批量复制 |
| AT | AI 提效工具，每个工具附一张简单的流程图 |
| IP | Q 版形象与 IP |
| RM | 六个月路线图 |
| P10a / P10b | 小屋布置 / 周边 |

### 暂时撤下的页

- B1、B5、B6 已从投影页撤下。
- **B4 数字人分身**也撤下了，文字仍留在 data.js（`group: 'backup'`），版式在 deck.js 的 BUILD 里。
- 需要时放回：把 `'B4'` 加进 `SITE.chapters` 里某个模块的 `pages`（放在合适的位置，不必回到备查），如需整屏版式，在 `deck.js` 的 LAYOUT 里加 `B4: 'wide'`。

## 要替换的素材

| 位置 | 文件 |
| --- | --- |
| 主打歌（播放条、歌词窗口、粒子跳动） | `assets/media/shi-kuai-qian.mp3`：拿到单曲原声后，同名替换即可 |
| P9 直播间演示 | `assets/media/live.mp4` |
| LN 固定栏目样片 | `assets/media/columns/` 下放 `story.mp4`、`xiaowu.mp4`、`diange.mp4`、`walk.mp4`、`lianmai.mp4`；有文件就自动换掉示意画面 |
| 数字人口播样片 | `assets/media/columns/koubo.mp4`（同上） |
| P10a 小屋布置 | `assets/media/design/space-front.jpg`、`space-stage.jpg`、`space-bar.jpg`、`costume.jpg` |
| P10b 周边 | `assets/media/design/merch-*.jpg`（含 `-3v` 三视图） |
| P16 提效工具 | `assets/tools/hot.html`（热点与榜单监测）、`assets/tools/slice.html`（二创切片） |

图片没放进去之前，页面上显示带说明的占位框。

### 平台截图怎么重拍

- 只拍公开页面，不登录。网易云音乐人需要登录，所以没拍。
- 用 Chrome 无头模式按 2 倍像素截图，画面才清楚：

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=1280,800 --force-device-scale-factor=2 --virtual-time-budget=9000 --screenshot=out.png https://y.tencentmusic.com/
```

- 截完裁成 1600×1000 左右，存进 `assets/media/platforms/`，再在 `platforms.js` 里更新日期。

## 本地预览

```bash
python3 dev-server.py
```

打开 http://localhost:5173/ 。这个服务器关掉了缓存，改动文件后已打开的页面会自动刷新（`live.js`，只在本机生效）。歌曲频谱需要通过这个服务器打开，直接双击 html 文件时不显示。

## 更新线上版本

改完文件后，先推到 GitHub：

```bash
git add -A && git commit -m "更新提案" && git push
```

再在本文件夹里发布到 Vercel（项目 `yangjiabin-10kuai`，已关联）：

```bash
npx vercel deploy --prod
```

- 想改成「推送到 GitHub 就自动上线」：在 Vercel 项目的 Settings → Git 里连接这个仓库，或在本文件夹运行 `npx vercel git connect`。
- `.vercelignore` 和 `.gitignore` 排除了本机文件和用不到的旧文件（`artwork.html`、`assets/js/artwork.js`、`page.js.tmp`），它们不会公开。
- `assets/media/live.mp4` 约 59 MB，GitHub 会提示文件偏大，但能正常推送；超过 100 MB 就推不上去了，到时需要先压缩。

## 文件

| 文件 | 作用 |
| --- | --- |
| `assets/js/home.js` | 首页入场、画布堆叠和漂移、点击转场 |
| `assets/js/canvas3d.js` | 3D 画布：正面、背面、四条边 |
| `assets/js/paint.js` | 按每页内容绘制画布正面 |
| `assets/js/page.js` | 旧的 page.html 地址转到投影页 |
| `assets/js/deck.js` | 投影页：各页版式、模块开场、翻页、播放条、目录、备注、从首页进来的转场 |
| `assets/js/platforms.js` | PF 页的平台入口数据和截图 |
| `assets/js/field.js` | 投影页背后的 3D 粒子层（唱片、声波、球、文字） |
| `assets/js/ui.js` | 语言、手写动画、菜单、页间转场、歌曲、歌词窗口 |
| `assets/css/style.css` | 首页、菜单、转场和歌词窗口样式 |
| `assets/css/deck.css` | 投影页样式 |
| `dev-server.py` / `assets/js/live.js` | 本地预览和自动刷新 |

字体来自 Google Fonts（Long Cang、Reenie Beanie、Instrument Sans、Noto Serif SC）。没有网络时，浏览器会改用本机字体。
