# 三张图、三行字：一只瓢虫怎么过河

这次只扩展 `firstcut` 的本地无声字幕片：从空画布用 **+ File** 选择三张图，在 `plain` 文字卡按播放顺序写三行非空字幕并点 **Make**。新建 `firstcut` 视频卡，把文字卡和三张图依次拖到影片卡标题栏连线，不连音频；看到 **Captions only (no audio): 3 acts** 后点 **Make**，然后 **Download**。字幕已烧进 MP4，不需要画布或单独的字幕文件。

支持两幕或三幕，一图一行，按图片连线顺序播放。四张图或行数不对应会被拒绝。链接音频仍选择原来的有声路径，错误的音频不会被默默丢掉。没有增加时间轴、模型发现或换乘动画。

## 首看反馈：只改最后一句

首版的同伴先只看了 MP4，再复述：瓢虫想去对岸的黄花丛；雨冲走树枝，把它困在石头上；最后它乘叶靠岸。第二幕结束时它还在石头上，第三幕已在叶子上，怎么换乘需要猜。我们只把末句从 `A leaf carries it the rest of the way.` 改为 `It steps off the rock and rides a leaf to shore.`，未改三张图、前两句或 0–3、3–6、6–9 秒的边界。

同一位同伴随后只打开终版 MP4，能直接从字幕复述「迈下石头，乘叶靠岸」，报告三秒内可读完。**字幕补足了换乘因果；画面仍未呈现叶漂到石边、迈步换乘或踏上岸。** 首看和复测依据 Chromium 连播顺序抽帧；复测不是新观众盲看，也不是实时真人观影。要独立复核，先只把 `first.mp4` 用中性文件名交给未看过制作的人，让对方先复述，再给终版。

## 复跑三幕和原有两幕

从公开基线 `aac1a3913757459d313c4ccc947e102dc2fa6f76` 派生的候选中，在项目根目录使用锁文件安装依赖，并指定已有 Chromium：

```sh
npm ci
export HYPERMAKER_CHROME=/path/to/chromium
STORY_OUT=.tmp/verify-three-acts node test/story-three-acts.mjs
STORY_OUT=.tmp/verify-two-acts node test/story-captions-only.mjs --local-files --restart
```

三幕脚本用原创矢量画生成 PNG，走真实浏览器的选择文件、输入、连线、Make 和 Download。它先下载 `first.mp4`，再只改末句并下载 `short.mp4`；验证首版仍在 **kept**、字节不变，三幕来源与边界不变。脚本停服并关闭原浏览器，用新 Chromium 从 `file://` 打开终版、拦截 HTTP(S)，等待自然播完。`receipt.json` 记录两版哈希、场景和终版播放器结果；`canvas.png` 留下重切后的实际画布。`--first-only` 只制作首看输入。

两幕复走使用基线未改动的脚本，覆盖本地图导入、仅更换第二幕、重开后从同一张卡取回当前和历史版本、下载与离线播放。详见[两幕本地图实走](local-picture-cut.md)和[重开工作区实走](reopen-film.md)。本里程碑只验证本机素材和下载文件，未跨设备传输，也未重试真实视觉发现。

## 候选实跑结果

- 三幕：`.tmp/verify-three-acts/receipt.json`。首版 SHA-256 `28cc169a1863ed9baa76ee3c3c778220c2cc8a9a8843e553bed59575ab755d37`，终版 `d1dceec361723183add55cfa19f3d45376671f00058cc4e00b6d866d25c9be31`，分别与上述观众实际播放的文件一致。终版经 ffprobe 确认只有一条 H.264 视频轨，1280×720；离线自然播完 9 秒。
- 两幕：`.tmp/verify-two-acts/receipt.json`。首切与重切均为 0–3、3–6 秒；重开后取回 `film-v1.mp4` 和 `film-v2.mp4`，下载字节各自一致。停止服务后，`delivery/film-v2.mp4` 无 HTTP 请求，自然播完 6 秒。
