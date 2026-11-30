# 接手可编辑短片：原剪 v2 → 修订剪 v3

[下载作者原剪 v2](editable-handoff/approved-v2.mp4) · [下载接手修订剪 v3](editable-handoff/continued.mp4) · [看 Compare 三剪的图片和字幕](editable-handoff/find-three-takes.png)

两剪都是 6 秒的 1280×720 H.264 MP4，无音轨。0–3 秒是同一幅清晨港口、同一句字幕；3–6 秒用同一幅夜渡图，字幕由 “The last boat crosses as the lights come on.” 改为 “The night ferry brings the last crew home.”

## 本地重跑

基线为公开固定提交 `8a3e392d`。产品代码未改；[中文交接说明](../../README.zh-CN.md#交接可编辑短片)和 [English handoff](../../README.md#hand-off-an-editable-short)使用普通画布，没有额外导入或测试页面。

从候选检出的仓库根目录执行。需要 Linux x86-64（或对应的 WSL 环境）、Node.js ≥20 和 npm、锁文件依赖（包括 Playwright 和 Remotion 自带的 FFmpeg 工具）、可渲染且能播放 H.264 的本机 Chromium，以及可用的拉丁字体。先执行 `npm ci`；依赖已装好后，重放不需要账号、模型、语音引擎或外部素材。本次使用 Node.js 24.22.3 和 Chrome for Testing 149.0.7790.0。

```sh
mkdir -p .tmp
export STORY_OUT="$(mktemp -d "$PWD/.tmp/hand-off.XXXXXX")"
HYPERMAKER_CHROME='/absolute/path/to/chromium' \
  node test/story-captions-only.mjs --local-files --handoff
```

WSL 若把 `TMPDIR` 设在 `/mnt/...`，Chromium 可能在启动时崩溃；可在启动命令前加 `TMPDIR=/tmp`。这只改变浏览器等工具的临时文件位置，工作区和交付件仍留在 `$STORY_OUT`。

退出码 0 时，`$STORY_OUT/receipt.json` 记录验收结果，同目录有 Compare 截图和下载件。`hyper-captions-*` 里有 `Received project` 和 `approved-v2.mp4`；手工复验时按 README 从 `Received project` 另做可写副本，不要打开已经改为 v3 的 `Editor working copy`。验完后可删除此次创建的 `$STORY_OUT`。参考哈希用于识别这里的样片；用 `cmp` 比较**自己那次重放**的原剪和找回的 MP4，不要求不同机器重新编码得到同一哈希。

## 经过真实画布的验收

1. 作者从空白画布选择两张离线合成图片，写两行字幕，连线后出 v1。只替换第二幕图片出 v2，从影片卡 **Download** 取原剪。停服后只复制 `workspace.yml` 和四个编号目录（包含 `versions/`），没有 `.runs/`，并移走作者原工作区路径。
2. 新浏览器从另一端口打开可写副本，看到了文字、原连线、当前 v2 和保留的 v1。在 Compare 查看两剪各自的冻结素材，下载件与作者对应剪辑逐字节相同。修改第二行并点文字卡 **Make** 后，影片仍为 v2；再点影片卡 **Make** 才出 v3。两张图片和三条输入连线没变，两剪仍保留。v2 与 v3 的第一幕中点帧相同，第二幕中点帧不同；接收包的 `workspace.yml` 和 v2 文件哈希不变。
3. 用影片卡重新打开 Compare；按夜渡图和原字幕定位 v2，而不是只按版本号。把比对栏先切到黄昏剪，再由 **Preview** 选回夜渡原剪。下载保留的 MP4 与作者认可剪一致，画布仍是 v3。停服且确认端口拒绝连接后，浏览器直接用 `file://` 把取回的 v2 和新 v3 均播到 6 秒结束，没有 HTTP 请求。浏览器对非本地请求的检查和模型命令探针均无记录。

| 样片 | SHA-256 |
| --- | --- |
| v2 | `29e187805bc62566d89a4d7a001869a21d087c08cd7b4ca1d6651db6f35af8e8` |
| v3 | `6edb301ef2de706fdb0ebceb722b47f6160b93de007a396d9bc7c0cd27d25633` |

独立接手复核只用 README 和收到的文件，把第二幕改为 “The last ferry comes home as the lights come on.”。在 Compare 从黄昏剪切回夜渡认可剪、下载后，画布仍显示新剪。复核前后收到的 20 个工作区文件哈希全部相同；认可剪下载件和独立修订剪都在停服后播到了结尾。

这是同一设备上的隔离交接验证，不证明跨设备/跨版本兼容，也没有验证视觉模型、配音理解或外部交付渠道。
