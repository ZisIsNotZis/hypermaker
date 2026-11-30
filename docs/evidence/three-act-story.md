# 三张图、三行字：一只瓢虫怎么过河

这次只扩展 `firstcut` 的本地无声字幕片：从空画布用 **+ File** 选择三张图，用 **+ Card** 新建 `plain` 文字卡，按播放顺序写三行非空字幕并点 **Make**。再用 **+ Card** 新建卡，把输出类型选为 `video`（默认 `firstcut`）。将文字卡和三张图的标题栏拖到影片卡标题栏，不连音频。影片卡的 **Next cut picture order** 列出实际次序，不必从连线猜。若第 2、3 幕连反，让要先播的图片点 **↑** 移到上一位；第 1 张图仍配第 1 行字幕，以此类推。确认后点名单下方的 **Make**；影片生成后，在同一排点 **Download**。预览在按钮下面展开。字幕已烧进 MP4，不需要画布或单独的字幕文件。

支持两幕或三幕，一图一行。首次以图片的连接次序为准，之后可用名单上的箭头纠正；重开画布仍保留当前顺序。移动只改下次 Make 的图片顺序，不编辑字幕，也不改写已有成片。四张图或行数不对应会被拒绝。链接音频仍选择原来的有声路径，错误的音频不会被默默丢掉。没有增加时间轴、模型发现或换乘动画。

## 从空画布纠正一次顺序

先请一位没看过源码或复跑脚本的同伴走公开基线。`+ Card` 会叠在旧卡下面；影片卡没有指出标题栏到标题栏的连线动作；Make 前只能凭连线时的记忆推断顺序。同伴手动移卡后完成了影片，但那一轮没有连错，不能算纠错验收。

同一位同伴随后从候选的另一个空工作区重走，不读脚本或接口。两张新卡都没有遮挡；同伴照影片草稿上的提示，直接从素材标题栏拖到影片标题栏，不必按 Shift。故意连成「车站 → 花园 → 桥」后，只看 **Next cut picture order** 就发现第二、三张图与对应字幕行不符；点一次桥那行的 **↑**，名单立即变成「车站 → 桥 → 花园」。没有重连、改字幕或先出一个错误版本。同伴最初在 1280×577 打开，三图连完后卡变长，调高窗口才看见 Make。我们后来把名单和影片的 Make / Download 放到卡片上方；见下方两种窗口高度的复跑。最初的两轮同伴试用由同一人完成，不是第二位新手的盲测。

实际下载 `film-v1.mp4` 后停掉本地服务，在新开的离线 Chromium 中从 `file://` 连续播完 0–9 秒；无 HTTP(S) 请求。文件只有一条 1280×720 的 H.264 视频轨。逐幕抽帧确认是「车站 / We set out from the station.」「桥 / We cross the bridge.」「花园 / We arrive at the garden.」，字幕已烧录。同伴试用时的画布截图和基线观察记在当时的试用工作目录（`novice-canvas/evidence/`）里，那份目录不在本仓库里；本页两个哈希对应的成片已随仓库提交，就在 [`three-act-story/first.mp4`](three-act-story/first.mp4) 和 [`three-act-story/short.mp4`](three-act-story/short.mp4)，下载后可直接从 `file://` 播放。下面这条命令从新画布重做一遍纠错，不需要那份试用目录。

## 首看反馈：只改最后一句

首版的同伴先只看了 MP4，再复述：瓢虫想去对岸的黄花丛；雨冲走树枝，把它困在石头上；最后它乘叶靠岸。第二幕结束时它还在石头上，第三幕已在叶子上，怎么换乘需要猜。我们只把末句从 `A leaf carries it the rest of the way.` 改为 `It steps off the rock and rides a leaf to shore.`，未改三张图、前两句或 0–3、3–6、6–9 秒的边界。

同一位同伴随后只打开终版 MP4，能直接从字幕复述「迈下石头，乘叶靠岸」，报告三秒内可读完。**字幕补足了换乘因果；画面仍未呈现叶漂到石边、迈步换乘或踏上岸。** 首看和复测依据 Chromium 连播顺序抽帧；复测不是新观众盲看，也不是实时真人观影。要独立复核，先只把 `first.mp4` 用中性文件名交给未看过制作的人，让对方先复述，再给终版。

## 复跑三幕、一次排错和原有两幕

在项目根目录使用锁文件安装依赖，并指定已有 Chromium。原三幕发布版本是 `a653fb1552665ae614d9022a54b1bddc07502eb2`；`--correct-order` 需要有顺序控件的候选：

```sh
npm ci
export HYPERMAKER_CHROME=/path/to/chromium
# Chromium 的临时目录用本机 Linux 文件系统，不用 Windows 挂载盘。
export TMPDIR=$(mktemp -d /var/tmp/hypermaker-story.XXXXXX)
STORY_OUT=.tmp/verify-three-acts node test/story-three-acts.mjs
STORY_OUT=.tmp/verify-window-normal node test/story-three-acts.mjs --correct-order
STORY_OUT=.tmp/verify-window-short node test/story-three-acts.mjs --correct-order --short
STORY_OUT=.tmp/verify-two-acts node test/story-captions-only.mjs --local-files --restart
```

三幕脚本用原创矢量画生成 PNG，走真实浏览器的选择文件、输入、连线、Make 和 Download。它先下载 `first.mp4`，再只改末句并下载 `short.mp4`；验证首版仍在 **kept**、字节不变，三幕来源与边界不变。脚本停服并关闭原浏览器，用新 Chromium 从 `file://` 打开终版、拦截 HTTP(S)，等待自然播完。`receipt.json` 记录两版哈希、场景和终版播放器结果；`canvas.png` 留下重切后的实际画布。`--first-only` 只制作首看输入。

纠错模式在 1280×800 或 1280×577（`--short`）从空画布开始，两张新卡都用 **+ Card** 创建。故意把第 3 幕先于第 2 幕连上，只点一次 **↑** 纠正；重载确认顺序保留，再做第一次 Make。脚本不调整窗口高度或手动平移画布，检查纠错后和重载后 Make 都在视窗内且可点击，制作完成后同样检查 Download，再校验成片的幕和字幕对应。`wrong-order.png`、`corrected-order.png` 保存纠错前后画布，`canvas.png` 显示下载时的按钮和预览，`receipt.json` 记录窗口尺寸与停服后离线播放的结果。独立技术复测另用车站、桥、花园三张图逐幕查看了编码画面和烧录字幕，还验证了重排及再次制作前后的旧成片字节一致。技术复测与上面的同伴试用分开计。

两幕复走使用基线未改动的脚本，覆盖本地图导入、仅更换第二幕、重开后从同一张卡取回当前和历史版本、下载与离线播放。详见[两幕本地图实走](local-picture-cut.md)和[重开工作区实走](reopen-film.md)。本里程碑只验证本机素材和下载文件，未跨设备传输，也未重试真实视觉发现。

## 候选实跑结果

- 三幕纠错：修前用短窗口复跑，纠错后 **Make** 顶部在 y=597，整颗按钮超出 577px 视口。重跑时把 `STORY_OUT` 指到 `.tmp/verify-window-short` 和 `.tmp/verify-window-normal`，那两份 `receipt.json` 就是这一条记下的窗口尺寸和离线播放结果——它们是重跑的输出，不在仓库里。两个窗口下载字节一致，停服后各自从 `file://` 自然播完 9 秒。浏览器回归另测了 1280 → 1440 → 1280px：改变窗口宽度后，连线仍接在缩放后的卡片边缘。
- 三幕（`STORY_OUT=.tmp/verify-three-acts` 那一次重跑的输出）。首版 SHA-256 `28cc169a1863ed9baa76ee3c3c778220c2cc8a9a8843e553bed59575ab755d37`，终版 `d1dceec361723183add55cfa19f3d45376671f00058cc4e00b6d866d25c9be31`，分别与上述观众实际播放的文件一致。终版经 ffprobe 确认只有一条 H.264 视频轨，1280×720；离线自然播完 9 秒。
- 两幕（`STORY_OUT=.tmp/verify-two-acts` 那一次重跑的输出）。首切与重切均为 0–3、3–6 秒；重开后取回 `film-v1.mp4` 和 `film-v2.mp4`，下载字节各自一致。停止服务后，`delivery/film-v2.mp4` 无 HTTP 请求，自然播完 6 秒。
