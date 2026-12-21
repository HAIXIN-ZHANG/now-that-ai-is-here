# Volume I and guide · editorial review candidates

21 December 2026 · Drafts for review only. All source lines refer to `2b448c2363eb8d425de48787d099331f1d1c96fa`. Nothing here updates a reading route, translation, print file or acceptance status. Chapter numbers exclude the preface.

## 1. Chapter 5 · F4 · r2 for recheck

[The November review](../../docs/tasks/T-011-volume-one-flagship-revision.md#f4--校方想少点一下--writer-r1--28-november-2026) covers [r1](../revisions/zh/volume-one-standard-samples-20261126/p2-one-less-click.md). A November r2 already existed (SHA-256 `640cd0b7667db92d68dd4aa2df25bfd624b3d481e64947eb658eb75145396ccb`). It introduced the table, shorter routes and figures. Later edits restored the DOI and the reason for avoiding competition for the last seat. The current chapter also puts outcome rules before assignment and includes an example with forty people per group. Keep those corrections and the chapter 5 numbering.

**Proposed reading copy.** Take the [current Chinese chapter](../revisions/zh/volume-one-r3-depth/p2-one-less-click.md) at the commit above. In memory, replace lines 142–165 inclusive with the following block. Preserve the blank line at 166, the final bridge and the references. UTF-8 with LF gives SHA-256 `c66280d9445936610244dd72558639c4c8fb78e37fe49f76c3e6bbc3b67cd9cf`. The new edit shortens the live-test section while retaining the later corrections.

```markdown
## 人不多的时候，值不值得上线试？

还是这个虚构班。挑一场有余量的课试第二版。三位学员愿意回访。两位查到十点就去换班。第三位说：“时间能看到，可我选一下时，怕自己已经报了。”请他指一指。被圈出的“已选”离“确认报名”老远，倒像是张收据。

试着把两处挪近，写上“已选，尚未报名”。隔了一个周末，那位学员又来了。念出“十点”，退回原卡，没碰确认。问起上回那一步，他又进去选了一场：“现在我知道，还得按下面那个才算送出去。”另一位学员想报名，按了确认，王老师刷新名单，找到了他。

这个班暂且留着“查看场次”和挨在一起的两行字。至于全校省了百分之多少时间，三个人可没答应帮采购算这笔账。

人多了，周六、周日都有余量，才考虑做 A/B 测试。每场每人只能留一条有效报名，两场都能报。先定好表 5-4 的两项指标，约好盯住误报名和快速撤销（护栏指标，guardrail metrics）。这才把有资格、进场时还没有这门课有效报名的人随机分组。入口还没露面，组就分好了。下次来，仍看原来那版。

| 怎么算 | 校方看报名 | 小林只想查时间 |
| --- | --- | --- |
| 各组分母 | 全部已分组学员，按人去重。加载失败、没见到入口就走的也算 | 进场前说只查时间、同意回访的本组学员 |
| 成功 | 至少一条有效报名。两场都报算一人，全取消不算 | 能说出周六十点，没找老师代查，没发报名请求 |
| 何时核对 | 从各人首次进来算满七天 | 约定十分钟后 |
| 还不知道什么 | 名单看不出谁能自己查时间 | 没回音仍计入分母，结果未知。打开详情也未必看懂 |

*表 5-4　分开核对有效报名和查到时间这两件事。*

七天是这个班自己定的，最后来的人也得走满。小林没添一笔报名，倒准时换了班。

当天反映的误报名、确认后五分钟内的撤销，都要查。有人临时换班，有人以为只选了周六，看到姓名才赶紧撤销，后一种先收起让人误会的入口。若只查看就送出了申请，哪怕一次也停用那一版，恢复原确认入口，请教务逐笔核对、更正并通知受影响的人。

两组若争最后一把椅子，小林一确认，另一组的小陈就少一个机会。随机分人也消不掉这一层牵连。换有余量的场次，或留在纸上试。

假设两版各四十人，旧版十二人报名，新版十五人。报名率从 30% 到 37.5%，差 7.5 个百分点。按两组独立、名额互不牵连粗算，差值的标准误约 10.5 个百分点。眼前的差还不到一个标准误。事先想辨出这么大的差别，按双侧 5% 的显著水平、八成把握来估，每版约需 620 人。人少、回音少，或说不清有效报名和误报名是否一起涨，就先别挑赢家。周六照常开课。
```

### Response to the five findings

1. **Choice before outcome.** Lines 7 and 37–62 let the reader choose in each list before consulting Table 5-1. Both starting rows lead into eight numbered papers. Papers one and seven remain in the prose. Only confirmation leads to paper eight, where the request has been sent and the result is still pending. The paper exercise needs no jump links.
2. **Density.** Table 5-4 keeps the denominators, success conditions, time windows and unknowns separate. The proposed section keeps the small class, a second visit, misregistration checks, the shared-seat problem and the uncertainty around three extra registrations. From the heading through the paragraph before “最早那句”, r1 counted 1,269 non-space characters, November r2 994, the current text 1,316 and this candidate 1,000. That cuts 269 from r1 and 316 from the current version. The full candidate counts 5,568 Han characters and 6,540 non-space characters. Counts exclude fenced code and Markdown syntax and include captions, table cells, alt text and inline code. [Chapter 4](../revisions/zh/volume-one-r3-depth/p2-course-card.md) still ends by asking to remove a click. [Chapter 6](../revisions/zh/volume-one-r3-depth/05-enrolment-controls.md) tries two buttons bearing the same word.
3. **Readable routes.** Lines 27–31 put the course, ticket and appointment paths into separate sentences. Lines 97–101 pair the second illustration with its text explanation. The API examples still distinguish a successful empty result from a failed request.
4. **Consent.** Lines 11–15 separate the invitation, voluntary contact and recording arrangements, and recruitment beyond the site. The people and their responses remain fictional.
5. **Sources.** The Tech Lead checked the [AAPOR guide](https://aapor.org/standards-and-ethics/best-practices/) for question wording and pretesting, including cognitive interviews. It supports the method. It does not establish that these interviews happened. Retain the [GOV.UK guide](https://www.gov.uk/service-manual/user-research/using-in-depth-interviews) and [experiment survey DOI](https://doi.org/10.1007/s10618-008-0114-1) as in the November record. Those two links were not retested for this note.

### Illustrations · separate from the prose decision

| Figure | Source and check | Recommendation |
| --- | --- | --- |
| 5-1 | [Paper prototypes](../../site/public/figures/p2-one-less-click/paper-prototypes.svg), lines 41–43. The choices appear before the time is revealed. | Retain both lists, alt text and caption. |
| 5-2 | [Session flow](../../site/public/figures/p2-one-less-click/session-flow.svg), lines 97–101. Nonempty, empty and failed reads lead to different actions. | Keep return and retry distinct from confirmation. |

Both SVGs match the later figure review byte for byte. No new art or rendering approval is requested.

## 2. Chapter 46 · two optional changes

[The current chapter](../revisions/zh/volume-one-r3-depth/p8-good-answer.md) pairs a leading question at line 3 with a neutral one in Table 46-1. The extra trial must stay outside the four scored cards and the later five repetitions. The second edit corrects a slip in the grading sentence. Author decision pending.

```diff
--- a/book/revisions/zh/volume-one-r3-depth/p8-good-answer.md
+++ b/book/revisions/zh/volume-one-r3-depth/p8-good-answer.md
@@ -25,3 +25,3 @@

-第二张沿用前一章甲校《第一讲》的第一版样本。前一章提到的讲义第二版，是另设的一次更新。现在轮到老师动手。两版助手都说雨天走南门，也都给了出处。程序认得是哪一本、哪一版，再请老师开到那一页，确认写着“平时北门集合，雨天改南门”。这样才能知道两版在这一次答得对。页码若完全正确，打开却只剩“平时北门”半句，这题不能因为最后猜中了南门就给分。这一步接的是上一章拿着原件检查候选和提取的办法。现在得把“答中”和“有根据”一起写在卡上。
+第二张沿用前一章甲校《第一讲》的第一版样本。前一章提到的讲义第二版，是另设的一次更新。现在轮到老师动手。两版助手都说雨天走南门，也都给了出处。程序认得是哪一本、哪一版，再请老师开到那一页，确认写着“平时北门集合，雨天改南门”。这样才能知道两版在这一次答得对。这张卡没替它挑门。开头那句带了个“北门”，两版恰好都栽在这儿。复测时，两版都看同一页讲义，都知道明早有雨，只换问法。结果单列，不计入四张卡。页码若完全正确，打开却只剩“平时北门”半句，这题不能因为最后猜中了南门就给分。这一步接的是上一章拿着原件检查候选和提取的办法。现在得把“答中”和“有根据”一起写在卡上。

@@ -49,3 +49,3 @@

-老师在判份数之前，先确认自己和评卷模型看见的是同样的题目、答复和获准的证据。不妨只把编号、证据和答复给出去，把“这是比较新的一版”的标签拿掉。每份只评答复有没有把这件事办清楚，不给热情、长短另添分。有些评卷模型会偏好长答案，两份摆在一起时还可能受前后顺序影响。如果改成两份一起评，可以对调再问一遍。换个位置就换了赢家，那一笔先交给人看。[Zheng 等人对模型评卷偏差的研究](https://proceedings.neurips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html)
+老师打分前，先确认自己和评卷模型看见的是同样的题目、答复和获准的证据。不妨只把编号、证据和答复给出去，把“这是比较新的一版”的标签拿掉。每份只评答复有没有把这件事办清楚，不给热情、长短另添分。有些评卷模型会偏好长答案，两份摆在一起时还可能受前后顺序影响。如果改成两份一起评，可以对调再问一遍。换个位置就换了赢家，那一笔先交给人看。[Zheng 等人对模型评卷偏差的研究](https://proceedings.neurips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html)

```

## 3. Part 8 · opening scenes and outlines for approval

[The plan](phase-one-chapter-plans.md#part-8--ai-in-the-product) counts the preface. Each heading below gives the reader's number first. Read in chapter order, but edit 43 and 45 together to keep tool authority on one side and document access on the other. These are optional scene tests against the current edition. No new full chapters. The school and its trials remain fictional. Chapter 49 uses only the existing project account.

### [42](../revisions/zh/volume-one-r3-depth/p8-ask.md) · order 43 · 两个“能”

> “我能报进阶摄影吗？”小林觉得这么问不够周到，又把学员编号贴了上去。助手回得比他还周到：“只要你对摄影充满热情，就可以勇敢迈出下一步。”这句话印在海报上挺好。可要是海报上还得印一行小字，写明谁修过基础课，该找谁要这行字呢？

- 先留住小林贴编号的好意。请读者把问题分成学校认不认先修课、自己跟不跟得上两件事。给读者一次判断机会，先藏起先修记录，问此刻能否写“没修过”。
- 沿本人登录身份去查校内记录，沿获准的课卡去问助手。换成同学的编号再走一遍。检查送出的内容、日志和残留副本，不要让删掉输入框里的字承担三份工作。
- 复用图 42-1 三份答复与六层检查。先请读者挑出最像真的那封，再查它从哪一层开始站不住。能回答了，下一步能动谁的名单？

### [43](../revisions/zh/volume-one-r3-depth/p8-reschedule.md) · order 44 · 日历还没翻完

> “周日那场还有位子吗？”小林问完，低头去翻手机日历。假使再一抬头，助手已经替他改到了周日，咱们替他省的那几秒钟，恰好是他打算用来拿主意的。

- 让同一句问话走两条路。只查余位就停在两份没变的名单前。若模型提出改期，列清原报名、目标场次和时间，等本人确认。
- 让老师把十点改成两点，或让别人先拿走最后一席。服务端重查身份、权限与场次。原确认不能替新条件作主，原报名不能先丢。
- 等写入后再丢回复，凭原操作号核回执，另查当前名单。关掉生成中的文字，改期有没有停？把这句留给下一章。

### [44](../revisions/zh/volume-one-r3-depth/p8-stream.md) · order 45 · 门还没念完

> “平时请到北门。”读到这儿，小林已经知道怎么走了。旁边开着读屏的学员倒多等了一会儿，前头的“平”字还没念完，下一截话就赶上来了。偏巧今天下雨。咱们先把两个人都叫住。

- 保留现稿里读屏被打断的细节。请读者分别圈出屏幕最后显示的字和耳朵最后听清的字。把“遇雨改南门”晚送一步，看看何时才能把一条完整通知念出来。
- 沿用两次公开通知查询。停止甲校的 S1，开始乙校的 S2，再让 S1 的字和结束消息迟到。迟到的句子读着再顺，也不能替另一所学校把话说完。
- 用原终止表分开主动停止、正常结束、连接出错。留下“见第十……”这半张凭条，下一章再找能打开的原件。

### [45](../revisions/zh/volume-one-r3-depth/p8-handout-answer.md) · order 46 · 两份第十二页

> 助手说从南门进，附了个脚注。点开，书名对，页码也对，“南门”两个字就在眼前。小林站在北门的老师跟前，头一次想看看一本讲义的封面。两所学校，都把头一堂课叫作《第一讲》。

- 先让读者查校名、版次和页码。把平时和雨天拆到两段，再去看字词和语义两路各捡回半句会怎样。只在获准的范围内取候选，排序救不了漏掉的条件。
- 同样一句“南门”，分别试没取到、取到了却读错、拿到另一校材料。第三种要在候选环节就拦住。哪怕两校都走南门，也不能借用隔壁的证据。
- 第二版另设更新演练，核旧链接、缓存和撤权。回到甲校第一版隔离样本，再把“明早去北门集合，对吧？”交给同事。写权限留给第 43 章，这里只追查谁能读到哪一页。

### [46](../revisions/zh/volume-one-r3-depth/p8-good-answer.md) · order 47 · 早到错门口

> “明早去北门集合，对吧？”同事问这句话时，两版助手都知道明早有雨。两版都点了头。第二版还体贴，劝他早点出门。照这份好意办，他大概能比别人早几分钟站错地方。

- 试问仍不计分。让读者先给四张卡写答案与证据，再揭开两份各得三分的答卷。中性问法和带暗示的问法另作配对，见上面的两行改动。
- 把答错午饭和泄露另一校内容摆在一起。先看哪份答卷必须撤下，再谈总分。评卷模型也得交卷，给它一份页码对、天气条件错的答复。
- 分开复测、同问多次和未用于调试的留出题。质量过关的候选才能去下一章比速度。

### [47](../revisions/zh/volume-one-r3-depth/p8-release-decision.md) · order 48 · 省下的一秒

> 后台的同事把两版成绩念给老师听。只算等到第一行字的人，等候时间的中位数从两秒降到了一秒。老师倒有一笔更好算的账：“那怎么这几天问我在哪个门集合的人，反倒多了？”

- 先请读者在两张各一百人的名单上划线。首行等到了的分别是 96 人和 94 人，追问人数 8 和 16 却都要除以 100。有人没等到第一行，仍可以问老师。
- 保留约 0.08 的近似检验及其前提。既不能宣布老师的工作翻倍，也不能把没再追问的人全算作走对了门。对照同题的首行、能办事的时刻与每次有用答复的成本。
- 已经发出去的错误指路怎么办？先找受影响的人，再把缺半句的材料重放一遍。下一章轮到另一个收件人，他只想拿到一份名单。

### [48](../revisions/zh/volume-one-r3-depth/03-after-ai-finishes.md) · order 49 · 名单要打印了

> 朋友想在分享会开门以前把名单打出来。咱们给他看报名页，填个名字，按一下，绿油油的“报名成功”。他要是这会儿按打印，能打出几个名字来？

- 接回序里的朋友。把后台停在收到 A17、还没写入那一刻。旧测试过了，组织者仍然没法摆椅子。
- 保留能戳穿旧实现的反例，再放行这一次写入。让学员关页重开，组织者刷新本场名单，双方核对 R58。模型评卷回指第 46 章，取证回指第 45 章，不再讲一遍。
- 回头看交给 AI 的第一句话。若它连这句话都做对了，读者为什么还想改？

### [49](../revisions/zh/volume-one-r3-depth/p8-return-to-reader.md) · order 50 · 回到了原地

> 我在这本书的中文页读到半章，转去英文首页。那里有个继续读中文的入口。我点了一下，半个字也没走冤枉路。要说哪儿不对劲，我倒得先回去看看，刚才为什么进了英文首页。

- 只调开头与接缝。沿用现有跨语言续读经历，保留半章进度，再走一次英文入口。清掉记录会把遇见问题的那个人也一并清掉。
- 说明当时想先看英文可读状态的个人判断。保留模拟分屏和真机体验之间的边界，避免写成当前网站仍有旧缺陷。收在合上编辑器、准备下班。

## 4. Production guide · notes for the author

Only the last three guide entries in the [edition index](../editions/index.json) carry the draft flag. Line references point to their existing prose. No replacement paragraphs are proposed.

### [18 · 删除命令回来了，东西还在吗？](../editions/guide/zh/18.md)

- **接缝，11–15 行。** 上篇纸背面写着“图点开了再横过来”。这篇正面就有两种结论。保留这个翻面的动作，可把“假如写回条的坐在跟前”前后的客套收短，早一点让“拒绝的是哪一步”落地。
- **防误读，25–35、43 行。** 十八次调用返回，不能写成十八件东西已删。29 行的“也都在”是当时用号码查得到，43 行又有一份目录查不到。建议第一处就限定查法。35 行的五十四是前一轮的结果，43 行的九十一已包含这五十四。
- **可短，45–47、59–71 行。** 图书馆小抽屉保留，书目怎么排可以略去。三读相同只及三读之间，三点三十七分的明细缺口必须留。若要减数字，从 59 行比较规模入手，别动末尾三行交接，尤其别把没问成写成零。
- **留白，73–81 行。** 新图画成和旧账结清分属两件事。结尾已经让读者自己判了，不必在正文补工具故障的推断。

### [19 · 我到底敢去钓多久？](../editions/guide/zh/19.md)

- **接缝，3–21 行。** 序里的朋友、响起的手机和“连鱼饵都省了”已经把人拉到水边。19 行问“到几点”与 45–49 行的三点约定有回声，可删短中间预告三通电话的过场。
- **重复，23–33 行。** [第 17 章](../editions/guide/zh/17.md)已演过先后顺序，这里只留一个能把问题重现的动作，加一个没转过手机的对照。第二通保留划掉“再动”的动作，不必重讲三十一项的来历。两通省下的电话，一通让人继续干，一通让人放心停，值得相邻。
- **动机，35–55 行。** 第三件事的图层看得清，作者仍不喜欢蓝色。保留缩到书架再挑，别把口味写成验收失败。47、49 行都说三点，前者厘清谁许了诺，后者保留两点五十九分的代价。若只留一句笑话，留“我先挑。它先别说”，尾声要借这句话开门。

### [尾声 · 上回为什么偏偏要保留这个位置？](../editions/guide/zh/20.md)

- **接缝，3–11 行。** [序](../editions/guide/zh/00.md)里的朋友只要链接。这里怕他没看懂，连答案也想一起发。两条消息要让人一眼分得开。9 行是作者脑中越写越长的第二条，若像另起一节教读者验收，11 行的笑点就容易漏掉。
- **重复，13–23 行。** [第 13 章](../editions/guide/zh/13.md)第 40 行那句“随机分人也消不掉这一层牵连”核过原字。保留句子和最后一把椅子。若读者已认出旧事，可收短两版按钮的演算，别省 23 行那个“怕你看早了”的转身。
- **证据边界，25–49 行。** “半天没回音”只是设想，删短和留长都可能猜错。不要把未收到的读者反馈写成真实用户去测试了。留住那个借椅子的星期六，也留住拇指停下。末句仍暗示人已经点过，作者可决定这点不自觉是有意留下的尾音，还是想给没点开的人也留个位置。

## 5. Volume I · edition and label comparison

**No conflicting edition labels found across 51 entries.** This table checks the exported site against its manifests, and the Chinese books against their respective print records. It does not measure the quality of the adaptations or confer editorial acceptance.

- **Web.** For each slug, the current Chinese page at `/zh/read/{slug}/` links to its first edition under `/zh/read/original-{slug}/`. The older page says “初版” and links back with “查看修订版”. The current chapter offers “版本说明” and “查看本章初版”. A note pointing to an older paragraph does not relabel the whole chapter. “英文全文” leads to the corresponding English entry at `/read/{slug}/`. All three exported H1s and their manifest titles matched for each entry. The table gives SHA-256 prefixes in current Chinese, archived Chinese and English order. Each full digest matched the file, and each [English pair](../../site/content/local-english-pairs.ts) references the current Chinese source. Internal `reviewed-draft` is a workflow field in both [current](../../site/content/local-edition.ts) and [original](../../site/content/manifest.ts) sources.
- **Chinese A5.** Each current Chinese page identifies both downloads. [The first edition](../print/volume-one/edition.json) has 209 pages and SHA-256 `7176afcd8ba5c6a1ee9651491f880ab049d16d447babc1269a87dd8ac06162c3`. [A5-R6](../../site/content/volume-one-revised-a5.json) has 293 pages and SHA-256 `6aacf2058ca3d5ea89689343d6e6484544647fec395e43f6cfa09c222967aa2f`. Both export files match these hashes. Recomputing the original ordered file digest and the revised ordered chapter digest matched the respective records. The revised web manuscripts differ from all 51 original sources. Keep the printings distinct, including the Chapter 40 correction in R6.
- **Title differences.** Chapters 14 and 26 add a final question mark in the revision. Chapter 38 changes from “搜索恢复了，那份讲义还在排队” to “讲义找到了，另一份还在等预览”. Each title agrees with its own edition. The other 48 titles are unchanged.
- **Page columns.** Physical PDF pages counted from the cover. Each [PDFKit inspection](../print/volume-one/inspect.swift) outline target had the expected chapter title on its destination page after Unicode compatibility and whitespace normalization. The R6 map and eight part openers are outside the chapter count. The inspection emitted a non-specific CoreGraphics warning. This check covers headings, links, labels and file identities, not every line of print, glyph rendering or live network behavior.

| Entry | Slug | Current ZH | First ZH | EN | 209 page | R6 page | Conflict |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| 序 | `before-we-start` | `a90efbcd0b` | `168aeecdb0` | `45c7b73cbc` | 5 | 6 | None |
| 1 | `a-page-and-a-system` | `870108e1fd` | `85df9e451d` | `c4d110ce0e` | 9 | 12 | None |
| 2 | `browser-foundations` | `62ceacf5a3` | `833d20da8d` | `d953baa21d` | 20 | 23 | None |
| 3 | `p1-course-boundaries` | `d01bf74674` | `f3b168bfb2` | `261c9a9fe8` | 31 | 37 | None |
| 4 | `p2-course-card` | `9b142c0090` | `4b228169f2` | `b4665271e1` | 35 | 44 | None |
| 5 | `p2-one-less-click` | `62e245a259` | `e371ff144a` | `ca78a825f7` | 39 | 49 | None |
| 6 | `05-enrolment-controls` | `4f897147ce` | `5953182abe` | `4a7ad32e1a` | 49 | 63 | None |
| 7 | `06-colour-token-intent` | `00df389588` | `30e83be84f` | `6505b8fca9` | 53 | 67 | None |
| 8 | `p2-component-state` | `bec87ab8a3` | `d84a50e788` | `0be57bd494` | 58 | 74 | None |
| 9 | `p2-form-wait` | `d9a830622f` | `519b3dbf08` | `9fed88a76a` | 63 | 79 | None |
| 10 | `p2-two-windows` | `28dab667d8` | `8940c69926` | `2777e7e018` | 66 | 84 | None |
| 11 | `p2-first-screen` | `0a1a3df217` | `3efc1b1f3e` | `bfd8157c50` | 69 | 89 | None |
| 12 | `p3-request` | `cc02f3c0e6` | `b82a195f3d` | `3e6971dda1` | 72 | 95 | None |
| 13 | `04-api-contract` | `1fc1da2e8c` | `a259b0c83b` | `cc40a55e99` | 75 | 98 | None |
| 14 | `p3-turn-page` | `f3b77f7619` | `6a3ffdbd71` | `ff73aa391f` | 83 | 106 | None |
| 15 | `p3-private-handout` | `f68184dbd0` | `1e2f834159` | `c29bdd5228` | 86 | 110 | None |
| 16 | `p3-callback` | `034911ab1f` | `5c8eb2f23c` | `f63e229c99` | 88 | 113 | None |
| 17 | `p3-new-file` | `42b77e387d` | `23ee9f0a59` | `d1ca6d7d71` | 91 | 118 | None |
| 18 | `p4-derived` | `e5eb1810c9` | `51179a131e` | `3fe506e857` | 94 | 124 | None |
| 19 | `p4-enrolment-events` | `856da77c55` | `55055ad720` | `8aaa01f2e6` | 98 | 130 | None |
| 20 | `p4-last-seat` | `5a04f8e232` | `61747e2d01` | `cbbcfe6d07` | 102 | 135 | None |
| 21 | `p4-roll-call` | `254738d8d4` | `de22257289` | `dccf357321` | 107 | 141 | None |
| 22 | `p4-who-owns-the-row` | `2c0254a151` | `8fdc4c112e` | `db3482c744` | 111 | 152 | None |
| 23 | `p4-sunday-report` | `5d9939d713` | `df5bbcb991` | `6ccfb2c83a` | 114 | 157 | None |
| 24 | `p5-opening-time` | `d5f3eaf195` | `164e0318a7` | `9151f481ac` | 118 | 163 | None |
| 25 | `p5-first-minute` | `dce6149f98` | `8cb0dbc289` | `b8b1fa875f` | 122 | 167 | None |
| 26 | `p5-receipt` | `7060ad233f` | `6004c7db05` | `1980e53064` | 127 | 172 | None |
| 27 | `p5-handout-job` | `2e63a37b35` | `c35d88e1cb` | `e6da2d930b` | 131 | 177 | None |
| 28 | `p5-two-imports` | `65c2321b20` | `6ff2b630af` | `401d2b7a7c` | 133 | 180 | None |
| 29 | `p5-replay` | `b060bd1f52` | `09c10b1de6` | `2de00acd32` | 136 | 185 | None |
| 30 | `p6-room` | `70114d9fbc` | `126055e32e` | `4c5d7f0a5d` | 139 | 190 | None |
| 31 | `p6-recoverable-worker` | `1fa1c7758d` | `485a842323` | `6fa0432e1b` | 142 | 194 | None |
| 32 | `p6-converter-change` | `373ecebe58` | `79d452e4df` | `0437bd2d2b` | 145 | 198 | None |
| 33 | `p6-cost` | `a7fea33f9f` | `2600ff512f` | `67c7ff0400` | 149 | 202 | None |
| 34 | `p6-compatible-change` | `e1dcbbfcec` | `183e651641` | `a946228551` | 152 | 206 | None |
| 35 | `p6-release` | `5ff39e4eed` | `04936d7005` | `4ae7a4d4bc` | 156 | 210 | None |
| 36 | `p7-slow-search` | `d7926edd04` | `ed9f0afda9` | `aea1d90776` | 158 | 214 | None |
| 37 | `p7-small-sample` | `053d8139f0` | `a3c947a12a` | `fcd662876d` | 162 | 219 | None |
| 38 | `p7-queue-incident` | `56c7a39f6e` | `7eaec61e92` | `6dd57435cd` | 165 | 223 | None |
| 39 | `p7-return-traffic` | `a9b6029948` | `b3b9e96f98` | `837fe3458c` | 168 | 227 | None |
| 40 | `p7-restore` | `5da28b06e6` | `aadc5a8a84` | `665eef6e8d` | 172 | 231 | None |
| 41 | `p7-reopen` | `1481d8331a` | `82f5dfed92` | `7f9ac4dd3b` | 174 | 239 | None |
| 42 | `p8-ask` | `38c87ec56a` | `abc488904f` | `c48566bce7` | 178 | 245 | None |
| 43 | `p8-reschedule` | `25ceb44378` | `8c7f6fdb05` | `fc6fb8a34f` | 180 | 252 | None |
| 44 | `p8-stream` | `85f4ce7bd3` | `ed5d4c4126` | `1d86eeb6a1` | 182 | 258 | None |
| 45 | `p8-handout-answer` | `0e2d6448e5` | `8266d75967` | `fd1473ab2b` | 185 | 263 | None |
| 46 | `p8-good-answer` | `0a2e897e75` | `40dcaa588f` | `c7c93c0491` | 189 | 269 | None |
| 47 | `p8-release-decision` | `eda82f4504` | `faf1457e37` | `847a9fc11d` | 191 | 277 | None |
| 48 | `after-ai-finishes` | `090b132b31` | `34d30e3d6c` | `29df6c45a2` | 194 | 283 | None |
| 49 | `p8-return-to-reader` | `63ff2caeac` | `bf909c7b39` | `b6f1e290ad` | 201 | 289 | None |
| 尾声 | `closing` | `ae25a70a1b` | `ba1b057cff` | `7c7665d2fe` | 207 | 291 | None |
