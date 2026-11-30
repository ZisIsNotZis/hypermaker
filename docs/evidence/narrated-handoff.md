# 交接有旁白的短片：原剪 v1 → 只改语速的 v2

[下载作者原剪 v1](narrated-handoff/approved.mp4) · [下载接手修订剪 v2](narrated-handoff/continued.mp4) · [看 Compare 两剪各自的语速和语音](narrated-handoff/compare.png) · [收据](narrated-handoff/receipt.json)

两剪都是 1280×720 的 H.264 MP4，**带自己的 AAC 音轨**：v1 长 4.12 秒，旁白 10 个词按 150 词/分量出 **148.1**；v2 只改语速到 105 词/分，量出 **105.3**，片长随之拉到 5.76 秒。两幕图、两句字幕和三条连线在两剪里完全相同——区别只在旁白的快慢。所以只按图片或字幕查看，会把两剪看成同一支；这也是 Compare 要显示每剪自己的语速的原因。

## 本地重跑

重放脚本是 `test/story-narrated-handoff.mjs`，它从空白画布走真实入口，不调用模型、不访问网络。**在任何一个含这个脚本的检出里都能跑**：本页两支样片出自已发布默认分支上的 `a1e0bec`，那也是整轮 232/232 的实测提交，现在是发布分支的祖先。

先前本页写的是“基线为公开固定提交 `2a707fe`”——那个提交里没有这个脚本，照它检出的人拿到的是一条跑不起来的命令。这是本页自己写错的入口，现改为按脚本存在与否取检出；脚本在 `a1e0bec` 与发布分支上逐字节相同。

需要：Linux x86-64（或对应 WSL 环境）、Node.js ≥20 和 `npm ci` 装好的依赖、可渲染且能播放 H.264/AAC 的本机 Chromium，以及**本机 eSpeak NG**。脚本没有兜底：没有语音引擎就直接拒绝，因为“内置共振峰嗓音念的片”不能代表这条路径。

```sh
# 两个目录都当场创建：STORY_OUT 留在本仓忽略的 .tmp/，TMPDIR 必须落在 Linux 文件系统上
# （WSL 的 /mnt/d 上 Chromium 开不了 profile）。
export TMPDIR="$(mktemp -d /var/tmp/hypermaker-scratch-XXXXXX)"
export STORY_OUT="$(mktemp -d "$PWD/.tmp/narrated-handoff.XXXXXX")"
HYPERMAKER_CHROME='/absolute/path/to/chromium' \
HYPERMAKER_ESPEAK='/absolute/path/to/espeak-ng' \
  node test/story-narrated-handoff.mjs
```

脚本启动时印一行 `Replay outputs: …`，**那只打印出来的子目录才是产物所在**（它在 `$STORY_OUT` 下再建一个 `narrated-handoff-…/`，不是直接写在 `$STORY_OUT` 里）。退出码 0 时那里有：`receipt.json`（两剪的实测值）、`approved.mp4`（作者下载件）、`recovered.mp4`（Compare 里按语速取回、与 `approved.mp4` **逐字节相同**的那一支）、`continued.mp4`（只改语速后的新剪）、`compare.png`，以及交接包 `Received project`、接手方副本 `Editor working copy`、被移走的 `Author closed project`。验完把两个目录都删掉：`rm -rf "$TMPDIR" "$STORY_OUT"`——一次重放会在 `TMPDIR` 里留下几百 MiB 的浏览器 profile 与渲染中间件，留着会越积越多。哈希用来识别本页这两支样片；重放时比较**自己那次**的原剪与找回件是否逐字节相同，不要求跨机器重新编码得到同一哈希。

## 经过真实画布的验收

1. 空白画布写两句旁白（`plain`），连到 `readaloud` 卡片，按 150 词/分 **Make**；再把它和两张图片按幕序连到 `firstcut` 卡片，**Make** 出 v1，从影片卡 **Download**。卡片记录旁白的语音身份（`espeak-ng (en-us) 1.52.0`）和实测语速，影片自己的记录也冻结同一份音轨。
2. 停服后只复制 `workspace.yml` 和数字编号目录（含 `versions/`），并移走作者原路径，确认原路径已不可用。新浏览器从另一端口打开可写副本：看到当前 v1 和原连线。把音频卡语速改成 105，点 **Read again**——它从这一版自己的 `timeline.json` 重读，记录“只换了语速”，旧稿留成 kept。此时影片仍是 v1、字节未变。
3. 影片卡显示 **next Make uses** 新音轨后再点影片卡 **Make**，得 v2。两幕图、字幕、连线不变；第二幕起点从 v1 的 2.08 秒后移到 v2 的 2.94 秒，因为旁白更慢、第一幕要留更久。v1 与 v2 都存在。
4. 重开 Compare：**Find a take by picture, caption or narration** 每行列出该剪自己的语速与语音（148 / 105 words/min，`espeak-ng (en-us) 1.52.0`），旧剪没记的字段写 **not recorded** 而不是借用当前旁白卡的数。先在下拉里切到另一剪，再按语速用 **Preview** 选回原剪，两个比对栏各自 **Download vN**；画布仍是 v2，没有任何切换。
5. 停服并确认端口拒绝连接后，浏览器用 `file://` 直接打开两支下载件：都播到结尾（4.12 s / 5.76 s），非静音、音量 1，且全程没有 HTTP 请求。

| 样片 | 字节 | 片长 | 音轨 | 旁白 | 实测语速 |
| --- | ---: | ---: | --- | --- | ---: |
| `approved.mp4` (v1) | 315,000 | 4.12 s | H.264 + AAC | 作者认可剪 | 148.1（请求 150） |
| `continued.mp4` (v2) | 384,866 | 5.76 s | H.264 + AAC | 只改语速 | 105.3（请求 105） |

两支样片的 SHA-256 分别是 `356b21f8820f57e2b5184ec5ffef1802ad32d17db9e3dbf52748c4a0d23045a1` 与 `a3abcfb71ae43e69f370e1038f07895ebe7a139643631dd3904a68876f929067`。

## 成片音轨是量出来的，不是假定的

每支导出都解码自己的 AAC 轨，并与它声称的那条 WAV 逐窗相关：v1 最差窗口 **0.851**、v2 **0.727**，都在判定线之上，且各自有 33/39、43/55 个窗口检出说话。负对照是拿**另一条**旁白去核对。两次都被拒，且拒的理由不同——这正是每个导出都要做一次负对照的原因：

- 用 v1 的导出（4.12 s）去核对 v2 的慢旁白：**“成片只有 4.12 秒，旁白却有 5.70 秒，句尾被切掉”**。
- 用 v2 的导出（5.76 s）去核对 v1 的快旁白：**“成片的音轨不是给它的旁白：旁白最响的段落在成片里对不上（最好的一致度 0.67），这是另一段录音”**。

一对正负结果比单个相关系数更能说明“这支片里确实是这条旁白”：只看 0.727 无法知道那是“同一条旁白、只是慢”，还是“另一段录音恰好也能对上一点”。

## 旁白的可懂度：机器识别只恢复到 7/10 词

这是主管者独立复跑同一冻结提交的结论，不是本页作者自己量的，因此单独列出：

- 只取两支最终 MP4 的**实际音轨**，丢掉画面与字幕，用本机 `faster-whisper tiny.en int8`、固定 `en`、beam 5、无前文提示识别：原剪转成 “The rope stole the boat, a lamp guides it home.”，慢剪转成 “Blue rope, skull, the boat, a lamp, guide it home.”；按仓内 `transcript.mjs`，**两支都只对 7/10 词、WER 0.30**。
- 开关 VAD 的**实际转写一致**。静音对照要分开说：VAD 关时被确认的是**慢档 MP4 的等长全静音对照误转出 `You`**（不是四个对照都如此）；VAD 开之后，MP4 对照与后续 WAV/MP4 配对的静音对照**都为空**。这支持“分数不是幻听得来的”这种说法，但不能扩大成“所有静音都曾幻听”。
- **错词在出片之前就有。** 同一轮配对对照：固定同一识别器与 VAD，直接从项目保留的 v1/v2 原旁白 WAV 识别，两支**都只有 5/10**；经 MP4 后各 7/10。也就是说编码链没有让转写变差，问题在语音源本身。
- 语音源也核过一遍：按实际时间线用 eSpeak NG 1.52.0、`en-us`、pitch 50 逐句合成再拼 PCM，与产品旁白在两档（149 / 109 实测）**逐字节相同**（178,698 / 251,314 字节）。所以差异来自 eSpeak 的输出与分句方式，旁白 WAV 的保存链没有改动样本。
- 同一轮的另一次尝试（一次读全段而非逐句）在 105 档能到 7/10、150 档仍 5/10，首句照样错听成 “The rope stole the boat”。

**它的份量要说准。** 这是一个识别器、两句短文、单次运行，不能当作“听懂了”或“没听懂”的判决，也不足以据此宣称“只降速就听清了”——恰恰相反，它让这个说法不能成立。信号测量（音轨存在、与声明的旁白对齐、不是静音）全部成立，所以交接的机械结论保留；**旁白内容是否可懂要单独判断，且目前是负面证据**。修口齿或换语音源，比继续调影片编码更值得先验证。

## 这里证明不了的

- **没有人耳听辨。** 收据写的是 `humanListening: "not assessed"`。上面全部是机器对信号的测量，包括那 7/10：它不能说一个人听懂了、也不能说哪一版更好听。要下这个判断，需要用 `node voice/listening-test.mjs` 的空白表交给一个独立听者，最好用最终 MP4 自带的音轨、隐藏字幕。
- **同机隔离，不是跨设备交付。** 两个服务与浏览器都在这台机器上；没有经过外部传输通道，也没有在第二台设备上播放。localhost 地址不是分享链接。
- **语速是两剪之间唯一的差别，这是按记录核对的**；更慢的读法会改变片长与分幕时间点，所以两剪的时长必然不同，不能用时长反推“是不是同一版”。
- 语音是 eSpeak，机械、非自然；这里只说明它比内置嗓音可辨认得多（见 [voice-not-understood.md](voice-not-understood.md)）。

## 这次修好的入口落在哪里

上面那段错的入口不是只在本机改掉：`master` 先从 `8f85512` **快进**到 `9bd9349`（改文档的那次），再由 `9bd9349` 快进到 `9a970f1`（修好那条命令形状的那次），此后只做过一次快进，到 `3df2b75`（就是读完这段的那次）。每次都没有 force、没有改写历史。

**核对不要盯着 `master` 的顶端。** 顶端每合入一次就前进，页面上写死的顶端 SHA 会在下次推送后过期——这一页就印过 `9a970f1`，而那时远端已经是 `3df2b75`，陌生人照抄得到的是对不上的值。要看这条证据链在不在，查一个**不会再动的对象**：`a1e0bec` 是上面那轮 232/232 的实测提交，它一旦发布就不再被改写，任何完整的检出或克隆都应当能解析它。

```sh
# 匿名、无凭据、一个陌生人能做到的读法（GIT_ASKPASS 是环境变量，写在 git 前面，
# 写成 `git ... GIT_ASKPASS=...` 会被 git 当成子命令而报错——这里曾经就写错过一次）。
# 输出是一行 `<sha>\trefs/heads/master`：只要命令成功退出、且这个 SHA 在本仓历史里，
# 就说明发布链没有断。这个值会随每次合入前进，不要拿去和页面上的任何数字比。
GIT_TERMINAL_PROMPT=0 GIT_ASKPASS=/bin/false \
  git -c credential.helper= ls-remote https://github.com/ZisIsNotZis/hypermaker.git refs/heads/master

# 真正的核对：实测提交在这段历史里。两步都不依赖顶端在哪里。
git cat-file -e a1e0bec38d14fb76feca57c98cf4546be78f9226^{commit} && echo "the measured commit is in this history"
git merge-base --is-ancestor a1e0bec38d14fb76feca57c98cf4546be78f9226 HEAD && echo "…and this checkout descends from it"
```

在一次 `git clone` 出来的检出里这两步都应该成功，无论顶端此后又前进了几次。每次推送当场的 `ls-remote` 原始输出另行记在「推送回执」一节，那是有日期的历史，不是预期值。
改之前，从一个陌生人的匿名 `--depth 1` 克隆里能直接看到坏了什么：`test/story-narrated-handoff.mjs` 在，而页面上那句让你照 `2a707fe` 检出的话也在，那个提交里却没有这个脚本。改之后同样克隆一次：页面的重跑段不再点名一个没有脚本的提交，两支样片和「实测提交是本分支祖先」的说法都还在，重放命令自己建目录也在。**这是匿名克隆得到的结论，不是我看自己的工作树。**

### 推送回执

下面照抄修好之前读到的那一次顶端，以及修好之后第一次推送时 git 自己写出的那一行，都带时间。这一节永远比承载它的页面晚一次推送——记录回执的提交本身也要推，而它的输出只能等下一次才写得进来。它们是**有日期的历史，不是预期值**：这页每推一次顶端就再前进一次，所以最后一行的 SHA 一定比顶端旧——这不是错，这一节只记「那一刻读到/写出了什么」。上面那段命令块里没有任何一个数字可以拿去比。

```text
2026-11-30 18:24 +0800  GIT_TERMINAL_PROMPT=0 GIT_ASKPASS=/bin/false git -c credential.helper= ls-remote https://github.com/ZisIsNotZis/hypermaker.git refs/heads/master   (rc 0)
3df2b7507525a1e639baf69fbaa62b15e60a9351	refs/heads/master

2026-11-30 18:39 +0800  git push git@github.com:ZisIsNotZis/hypermaker.git <new>:refs/heads/master   (fast-forward, after the same ls-remote gate read 3df2b75)
   3df2b75..e315c4c  e315c4ce2b259ae73392b36fa114b98607e2e10c -> master
```

前两行是修好页面之前读到的顶端，也是推送前闸门再核对一次的同一个值；后两行是这次推送自己的输出。更早三次快进（`8f85512` → `9bd9349` → `9a970f1` → `3df2b75`）当时各留过同样形状的回执，它们都已被更新的行取代——顶端只有当下这一个值，这也是为什么命令块里干脆不印预期。**同一类缺陷在这页出现过两次**：先是把 `GIT_ASKPASS` 写在命令词之后（git 把它当子命令），再是把 `9a970f1` 印成预期的输出（一小时后就对不上）。两次都改掉了，并由 `test/docs.test.mjs` 各压一条守卫：前者查赋值的位置，后者查「跟随移动引用的命令旁不许写死预期对象，且同一个块里必须给出不变对象的核对」。

## 全套回归：三段，各有自己的提交与来源

这一节分成三段，因为它们是三个互不替代的断言。**历史读数一个字都没改**；被纠正的是**归属**：把某一次运行说成「当前产品代码」的那句话是错的，因为 `a1e0bec` 之后产品路径确实改过。

### 第 1 段 —— 历史全绿：`a1e0bec` 的 232/232

**本段无当次运行，结论引自 `a1e0bec38d14fb76feca57c98cf4546be78f9226` 的历史读数。** 那一轮是主管者在一套独立、无并发负载的环境里跑的（同一台宿主，不是另一台物理机），也不是我那轮。

- **它测的是哪棵树、哪些路径。** 从 `a1e0bec` 用 `git archive` 干净导出到 Linux 文件系统，按锁文件 `npm ci` 装了 247 个依赖，Node v24.22.3、独立临时目录、完整 Chrome、eSpeak NG 1.52.0，在共享命令池之外按仓库入口 `npm test` 顺序运行：**232 通过、0 失败、0 跳过，465.365 秒，退出码 0**。它测的就是**那个提交的整棵产品树**——`server/`、`public/`、`types/`、`voice/`、`vendor/`，加上 `test/` 下当时声明的 232 个用例——不是今天 `master` 上那棵树。
- **今天是哪棵树。** 本仓 `a1e0bec` 之后改过产品路径，所以「那轮全绿说明现在的产品」不再成立。范围当场量过：`git diff --name-only a1e0bec… HEAD -- server public types vendor voice package.json package-lock.json` 只输出两行——`public/index.html`、`server/index.mjs`；也就是这次修的那一处按钮词（面板）与那条记录字段（服务端）。两支样片、收据与重放脚本 `test/story-narrated-handoff.mjs` **逐对象相同**，这一点没有变，所以那轮 232/232 仍然是这两支样片和这套交接的发布依据；它**不是** `public/index.html` 与 `server/index.mjs` 当前版本的读数。
- **今天还能在同一提交上重跑吗。** 能：`git archive` 那个提交、`npm ci`、`npm test`，也就是 [impl.md 的复跑段](../../docs/impl.md#reproducing-the-receipt-for-a-round) 写的步骤。
- **本段没有当次运行。** 发布那一轮我试过三次从发布版本重跑整轮，三次都在**同一条每命令 192 任务上限**上被杀（不是断言失败）：最远的一次已从干净导出经真实入口做出了 v1，那一支的 SHA-256 与仓内 `approved.mp4` 一致（`356b21f8…`），v1 的语速/片长测量也过了，随后子进程被掐、报连接拒绝。所以那次只留下了「重放能做出同一支样片」的运行时产物哈希，**不构成一次完整的重跑**。

核对那轮跑的是哪个提交，用不会移动的对象：

```sh
git merge-base --is-ancestor a1e0bec38d14fb76feca57c98cf4546be78f9226 HEAD && echo "the measured commit is in this history"
git diff --stat a1e0bec38d14fb76feca57c98cf4546be78f9226 HEAD   # prose, plus two product files that the fix touched
git diff --name-only a1e0bec38d14fb76feca57c98cf4546be78f9226 HEAD -- server public test/story-narrated-handoff.mjs docs/evidence/narrated-handoff/
```

最后一行现在**不是空的**（`public/index.html`、`server/index.mjs`），这是修复本身；前一行命令块里没有任何会移动的值。

### 第 2 段 —— 最新版（`62afa81`）实际上核过的范围

本段每一项都是当次运行，不引自历史读数。分两类：**同机隔离**的读数，和**走真实入口**的端到端。

**端到端、真浏览器（`1f57664`，本页对应那次修复）：**

- 一个新建文本卡，把 `/api/registry` 的响应**扣住**（只扣发，不伪造），读同一个按钮两次：`Generate` @338.1 ms、`Make` @452.1 ms。第一次那个词是关于花钱的错误词，而它独占画面 114 ms。修后首次绘制就是 `Make`。
- 守卫在 `test/e2e.test.mjs` 已有的用例 `double-click creates a card…` 里，没有新开 `test(...)`，所以声明的用例总数仍是 232。它扣住注册表、在释放前读按钮、断言记录本身带着答案、把字段按「旧服务器会怎样」剥掉并断言沉默、再释放并断言语词不再变化。

**端到端、真 HTTP 入口（本次追加，无浏览器）：**

- 服务端那条记录现在是**三态**，不是真/假两态：面板自己跑的方法给名字（`"plain"`/`"firstcut"`/…），交给模型的方法给 `false`，**这个构建的注册表里根本没有这个方法**给 `null`。`test/own-material.test.mjs` 里已有用例内断言这三档（`builtin` = `null` / `"plain"` / `false` / `null`）。
- 面板侧同样三档，`test/html-syntax.test.mjs` 里已有用例内断言六条臂：服务端跑的方法→`Make`、花模型的方法→`Generate`、**记录说 `null`**→不命名且不给按钮、缺字段（旧服务器）且列表里有该方法→按列表命名、缺字段且列表也没有→沉默、`null` 且列表已到→仍沉默。
- 两处红臂都当场跑过，红在**预期的那条断言**上，恢复后转绿：把面板那行改回 `if(n.builtin!==undefined)…` ⇒ `a method this build cannot resolve reads "Generate", expected null`；把服务端改回 `methodFor(...)?.builtin ?? null` ⇒ `a method that spends a model says false, not unknown`。每次改动前后都先过 `node --check`（从页面抽出的脚本、改过的测试文件各自过一遍），这一条是硬规矩：上一次的负控就是一条多余 `}` 让页面没解析，失败落在卡片数量上，「证明」了守卫却什么也没证明。

**`builtin:null` 可达不可达（这是这条修复的核心问题，答案是：可达）：**

- 一个 `method` 在这个构建的注册表里查不到的卡片，`/api/workspace` 返回的记录就是 `builtin: null`（当场跑过：写入一份 `method: "two-act-old"` 的 `workspace.yml`，经 `/api/workspace` 打开，记录为 `{"method":"two-act-old","builtin":null,"status":"draft"}`，而同一进程的注册表给 text 的列表是 `["llm","plain","two-act"]`，不含它）。
- 所以面板把它读成「不是内置」并命名 `Generate`——正是会花钱的那个词——是**产品红**，不是理论边界。工作区文件是给人读的纯文本，`types/*/methods/*.mjs` 也是方法增减的地方，两条都不是手搓 API 才能到的路。
- 修法把两件事分开：`null` = 服务端查过、没有方法可问，谁也给不出答案 ⇒ 不命名、不给按钮；`undefined` = 这份记录早于该字段，列表可能还答得上 ⇒ 回落列表。代码注释与本节都写明「`null` 与缺失**不是**同一件事」，免得下一个人以为两种都守住了。

**同机隔离的读数（属于本项目一直有的边界，不是这次新加的）：** 上面每一次读数、每一个浏览器、每一个服务与样本播放都在这一台机器上。端到端说的是「从真实入口走通」，不是说「换一台设备也成立」。

**本轮没跑到的：** `test/e2e.test.mjs` 那条用例在加上 `null` 形状后**没有在浏览器里跑过**——浏览器只有一个槽，这一轮被另一个项目的作业占着。同样的六条臂已经在 `html-syntax.test.mjs` 里以无浏览器方式量过并通过；浏览器那一遍是**本段缺的一次运行**，不是「已通过」。

### 第 3 段 —— 尚未验证

- **整轮套件在 `62afa81` 上没有重跑，之后也没有。** 发布依据仍是第 1 段那轮 `a1e0bec` 的 232/232，而它测的不是这棵树；这处产品改动的证据是第 2 段那些有针对性的运行，不是一次全绿。
- **三条浏览器/渲染红按环境判，不按绿判。** `canvas-publish-checks` ×2 与 `captions` 在本机对着自己的夹具端口报 `ECONNREFUSED`，夹具进程在渲染影片时死于未处理的 `write EPIPE`；**未修改的已发布提交 `8a57732` 跑出同样的失败**（实测，不是推断），而 Remotion 单独渲染 7.9 s、libx264 单独可用。这是本机这套受管环境的边界，**不是一次绿跑**，也不是 `178 通过 / 0 失败 / 54 跳过` 那个形状。
- **旁白的人耳可懂度。** 机器识别仍是 **WER 0.30**，且没有人试听过这两支样片；信号层面的测量（音轨存在、与声明的旁白对齐、不是静音）全部成立，那只说明它响了，不说明人听懂了。
- **跨设备 / 跨操作系统交接。** 只有同机隔离与一份 ZIP 可读性证据，没有在第二台设备上播放过。

**仍然开放的：** 旁白的人耳可懂度（只有机器识别，且是负面证据，见上一节）；跨设备 / 跨操作系统交接（只有同机隔离与一份 ZIP 可读性证据，没有在第二台设备上播放）。这两条不因本节改归属而关闭。
