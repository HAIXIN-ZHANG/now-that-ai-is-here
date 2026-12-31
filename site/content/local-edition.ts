import type { ChapterEntry } from './manifest.ts';
import { backendContent } from './backend-content.ts';
import { sourceDigest } from './source-digest.ts';

const entries: readonly Omit<ChapterEntry, 'sha256'>[] = [
  {
    "id": "opening",
    "bookId": "work",
    "locale": "zh",
    "slug": "before-we-start",
    "title": "写在前面：能跑，然后呢？",
    "order": 1,
    "part": 0,
    "source": "book/revisions/zh/volume-one-r3-depth/00-before-we-start.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "c898c81e448d4e18c5f51e5ed9d97cda5e80688b",
    "localPreview": true
  },
  {
    "id": "G01",
    "bookId": "work",
    "locale": "zh",
    "slug": "a-page-and-a-system",
    "title": "一个页面，究竟连着什么？",
    "order": 2,
    "part": 1,
    "source": "book/revisions/zh/volume-one-r3-depth/01-a-page-and-a-system.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "7abb88c79bd6cecd883a5e3a7f8495aa42d1196b",
    "localPreview": true
  },
  {
    "id": "F01",
    "bookId": "work",
    "locale": "zh",
    "slug": "browser-foundations",
    "title": "页面出现之前，浏览器在忙什么？",
    "order": 3,
    "part": 1,
    "source": "book/revisions/zh/volume-one-r3-depth/02-browser-foundations.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "7abb88c79bd6cecd883a5e3a7f8495aa42d1196b",
    "localPreview": true
  },
  {
    "id": "p1-course-boundaries",
    "bookId": "work",
    "locale": "zh",
    "slug": "p1-course-boundaries",
    "title": "多了一份讲义，得多开几台机器？",
    "order": 4,
    "part": 1,
    "source": "book/revisions/zh/volume-one-r3-depth/p1-course-boundaries.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "p2-course-card",
    "bookId": "work",
    "locale": "zh",
    "slug": "p2-course-card",
    "title": "标题长了半行，按钮去哪儿了？",
    "order": 5,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/p2-course-card.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "p2-one-less-click",
    "bookId": "work",
    "locale": "zh",
    "slug": "p2-one-less-click",
    "title": "校方想少点一下",
    "order": 6,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/p2-one-less-click.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3529e23f2dcd682f12e0cad02c2bb62a220c7049",
    "localPreview": true
  },
  {
    "id": "05-enrolment-controls",
    "bookId": "work",
    "locale": "zh",
    "slug": "05-enrolment-controls",
    "title": "点了“报名”，我还有机会看一眼上课时间吗？",
    "order": 7,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/05-enrolment-controls.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "06-colour-token-intent",
    "bookId": "work",
    "locale": "zh",
    "slug": "06-colour-token-intent",
    "title": "“确认报名”要换颜色，为什么课程链接也跟着变了？",
    "order": 8,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/06-colour-token-intent.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "p2-component-state",
    "bookId": "work",
    "locale": "zh",
    "slug": "p2-component-state",
    "title": "两个开关都开了，按钮该听谁的？",
    "order": 9,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/p2-component-state.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "p2-form-wait",
    "bookId": "work",
    "locale": "zh",
    "slug": "p2-form-wait",
    "title": "邮箱改好了，刚才那一下还算数吗？",
    "order": 10,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/p2-form-wait.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "47215181601ef39679cd0105f1ad933bd710c8cf",
    "localPreview": true
  },
  {
    "id": "p2-two-windows",
    "bookId": "work",
    "locale": "zh",
    "slug": "p2-two-windows",
    "title": "左边已经报好名，右边怎么还可以报？",
    "order": 11,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/p2-two-windows.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3529e23f2dcd682f12e0cad02c2bb62a220c7049",
    "localPreview": true
  },
  {
    "id": "p2-first-screen",
    "bookId": "work",
    "locale": "zh",
    "slug": "p2-first-screen",
    "title": "课程介绍已经出来了，“我的报名”还在等谁？",
    "order": 12,
    "part": 2,
    "source": "book/revisions/zh/volume-one-r3-depth/p2-first-screen.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "p3-request",
    "bookId": "work",
    "locale": "zh",
    "slug": "p3-request",
    "title": "请求出门以后，谁签收了它？",
    "order": 13,
    "part": 3,
    "source": "book/revisions/zh/volume-one-r3-depth/p3-request.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "263662ba61abe7d07d339b8b2da7950f47652cc4",
    "localPreview": true
  },
  {
    "id": "04-api-contract",
    "bookId": "work",
    "locale": "zh",
    "slug": "04-api-contract",
    "title": "没有找到课程，还是没有查到结果？",
    "order": 14,
    "part": 3,
    "source": "book/revisions/zh/volume-one-r3-depth/04-api-contract.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "e5e49f8945f6007021e9cfb69f09c7010aa6e3f8",
    "localPreview": true
  },
  {
    "id": "p3-turn-page",
    "bookId": "work",
    "locale": "zh",
    "slug": "p3-turn-page",
    "title": "第二页怎么又有那门课？",
    "order": 15,
    "part": 3,
    "source": "book/revisions/zh/volume-one-r3-depth/p3-turn-page.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3bb261e93643bfeceac773a8fc286776f6106ba0",
    "localPreview": true
  },
  {
    "id": "p3-private-handout",
    "bookId": "work",
    "locale": "zh",
    "slug": "p3-private-handout",
    "title": "两个学校都有一本《第一讲》",
    "order": 16,
    "part": 3,
    "source": "book/revisions/zh/volume-one-r3-depth/p3-private-handout.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "0b73de851a0a97edd0d9217e661ee950b7b8bed0",
    "localPreview": true
  },
  {
    "id": "p3-callback",
    "bookId": "work",
    "locale": "zh",
    "slug": "p3-callback",
    "title": "转换商说“已完成”，老师就能打开了吗？",
    "order": 17,
    "part": 3,
    "source": "book/revisions/zh/volume-one-r3-depth/p3-callback.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "8feaa345220a73ea085b73cb8d67784b87cd8370",
    "localPreview": true
  },
  {
    "id": "p3-new-file",
    "bookId": "work",
    "locale": "zh",
    "slug": "p3-new-file",
    "title": "新讲义上传到一半，旧的还能读吗？",
    "order": 18,
    "part": 3,
    "source": "book/revisions/zh/volume-one-r3-depth/p3-new-file.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "619dfaf6ae617bd8a3f62dcab83a84e5797b53ac",
    "localPreview": true
  },
  {
    "id": "p4-derived",
    "bookId": "work",
    "locale": "zh",
    "slug": "p4-derived",
    "title": "昨天搜得到的讲义，今天还该在吗？",
    "order": 19,
    "part": 4,
    "source": "book/revisions/zh/volume-one-r3-depth/p4-derived.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "ec21f0c04a25fe8aea7ec44c35817685958c7f73",
    "localPreview": true
  },
  {
    "id": "p4-enrolment-events",
    "bookId": "work",
    "locale": "zh",
    "slug": "p4-enrolment-events",
    "title": "按钮响了两声，教室里该摆几把椅子？",
    "order": 20,
    "part": 4,
    "source": "book/revisions/zh/volume-one-r3-depth/p4-enrolment-events.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "2388347229bc4ab3e0512c1ad0b345a8e11fb15b",
    "localPreview": true
  },
  {
    "id": "p4-last-seat",
    "bookId": "work",
    "locale": "zh",
    "slug": "p4-last-seat",
    "title": "两个人、三份讲义，怎么数出了六个报名？",
    "order": 21,
    "part": 4,
    "source": "book/revisions/zh/volume-one-r3-depth/p4-last-seat.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3529e23f2dcd682f12e0cad02c2bb62a220c7049",
    "localPreview": true
  },
  {
    "id": "p4-roll-call",
    "bookId": "work",
    "locale": "zh",
    "slug": "p4-roll-call",
    "title": "最后一把椅子，两个人同时伸手",
    "order": 22,
    "part": 4,
    "source": "book/revisions/zh/volume-one-r3-depth/p4-roll-call.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "526b1fa20fae58aaa8c237c7ba9821f98c4d11f8",
    "localPreview": true
  },
  {
    "id": "p4-who-owns-the-row",
    "bookId": "work",
    "locale": "zh",
    "slug": "p4-who-owns-the-row",
    "title": "换了课名，为什么要给三个人打电话？",
    "order": 23,
    "part": 4,
    "source": "book/revisions/zh/volume-one-r3-depth/p4-who-owns-the-row.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "82c0cab8239f2163ed27a2b86d9be6719bfd1abb",
    "localPreview": true
  },
  {
    "id": "p4-sunday-report",
    "bookId": "work",
    "locale": "zh",
    "slug": "p4-sunday-report",
    "title": "周日的那一课，怎么算到了下星期？",
    "order": 24,
    "part": 4,
    "source": "book/revisions/zh/volume-one-r3-depth/p4-sunday-report.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "ca627017418be2abe8ffbe701124bb44235c1879",
    "localPreview": true
  },
  {
    "id": "p5-opening-time",
    "bookId": "work",
    "locale": "zh",
    "slug": "p5-opening-time",
    "title": "九点整，大家一起按下去",
    "order": 25,
    "part": 5,
    "source": "book/revisions/zh/volume-one-r3-depth/p5-opening-time.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "8f73f4c7786065716d5d9254f5dd4a03816184ff",
    "localPreview": true
  },
  {
    "id": "p5-first-minute",
    "bookId": "work",
    "locale": "zh",
    "slug": "p5-first-minute",
    "title": "九点零一分，队伍究竟还剩多少人？",
    "order": 26,
    "part": 5,
    "source": "book/revisions/zh/volume-one-r3-depth/p5-first-minute.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "fa57e5b0b381de08ef4dd66952ef2dffaaf2b32e",
    "localPreview": true
  },
  {
    "id": "p5-receipt",
    "bookId": "work",
    "locale": "zh",
    "slug": "p5-receipt",
    "title": "再试一次，用的是哪一次的号码？",
    "order": 27,
    "part": 5,
    "source": "book/revisions/zh/volume-one-r3-depth/p5-receipt.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "fdbdb0d5e1eb4b325faf909f07dbb9d2a35b20d7",
    "localPreview": true
  },
  {
    "id": "p5-handout-job",
    "bookId": "work",
    "locale": "zh",
    "slug": "p5-handout-job",
    "title": "笔记本合上了，谁还在转那份讲义？",
    "order": 28,
    "part": 5,
    "source": "book/revisions/zh/volume-one-r3-depth/p5-handout-job.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "p5-two-imports",
    "bookId": "work",
    "locale": "zh",
    "slug": "p5-two-imports",
    "title": "百份讲义到了九十九份，老师该重传哪一本？",
    "order": 29,
    "part": 5,
    "source": "book/revisions/zh/volume-one-r3-depth/p5-two-imports.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "fd426420e3ef0bbca2a78878ed63a35a6f3d6540",
    "localPreview": true
  },
  {
    "id": "p5-replay",
    "bookId": "work",
    "locale": "zh",
    "slug": "p5-replay",
    "title": "修好了搜索，能不能别再给老师寄一封信？",
    "order": 30,
    "part": 5,
    "source": "book/revisions/zh/volume-one-r3-depth/p5-replay.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "3f061fab31bdbad2a70565d8306dc7bf59a405d9",
    "localPreview": true
  },
  {
    "id": "p6-room",
    "bookId": "work",
    "locale": "zh",
    "slug": "p6-room",
    "title": "同一份程序，搬家以后少了什么？",
    "order": 31,
    "part": 6,
    "source": "book/revisions/zh/volume-one-r3-depth/p6-room.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "99d9f4e60ae01999f652b9ff75dfcaeea2e9a169",
    "localPreview": true
  },
  {
    "id": "p6-recoverable-worker",
    "bookId": "work",
    "locale": "zh",
    "slug": "p6-recoverable-worker",
    "title": "转到第四页时，谁记得前三页？",
    "order": 32,
    "part": 6,
    "source": "book/revisions/zh/volume-one-r3-depth/p6-recoverable-worker.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "7abb88c79bd6cecd883a5e3a7f8495aa42d1196b",
    "localPreview": true
  },
  {
    "id": "p6-converter-change",
    "bookId": "work",
    "locale": "zh",
    "slug": "p6-converter-change",
    "title": "换了转换器，两所学校都得重来吗？",
    "order": 33,
    "part": 6,
    "source": "book/revisions/zh/volume-one-r3-depth/p6-converter-change.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "43594257e3115190d1090dca218a6a7db3398ffc",
    "localPreview": true
  },
  {
    "id": "p6-cost",
    "bookId": "work",
    "locale": "zh",
    "slug": "p6-cost",
    "title": "文件都放对了，学校究竟在付哪几笔钱？",
    "order": 34,
    "part": 6,
    "source": "book/revisions/zh/volume-one-r3-depth/p6-cost.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "370374b8f0e8552e5d23d8102d5815d19412aaa8",
    "localPreview": true
  },
  {
    "id": "p6-compatible-change",
    "bookId": "work",
    "locale": "zh",
    "slug": "p6-compatible-change",
    "title": "新按钮上线那晚，旧页面还开着",
    "order": 35,
    "part": 6,
    "source": "book/revisions/zh/volume-one-r3-depth/p6-compatible-change.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "25d183b269fa57ad99d9cd4c3087138f85ae0230",
    "localPreview": true
  },
  {
    "id": "p6-release",
    "bookId": "work",
    "locale": "zh",
    "slug": "p6-release",
    "title": "上线以后，去王老师那边坐一会儿",
    "order": 36,
    "part": 6,
    "source": "book/revisions/zh/volume-one-r3-depth/p6-release.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "acc27683a53ca5a1a1dd956657dda001f5212eaf",
    "localPreview": true
  },
  {
    "id": "p7-slow-search",
    "bookId": "work",
    "locale": "zh",
    "slug": "p7-slow-search",
    "title": "大家都说搜索慢，先看谁的钟？",
    "order": 37,
    "part": 7,
    "source": "book/revisions/zh/volume-one-r3-depth/p7-slow-search.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "fdbdb0d5e1eb4b325faf909f07dbb9d2a35b20d7",
    "localPreview": true
  },
  {
    "id": "p7-small-sample",
    "bookId": "work",
    "locale": "zh",
    "slug": "p7-small-sample",
    "title": "只有三条追踪，能说哪一次慢？",
    "order": 38,
    "part": 7,
    "source": "book/revisions/zh/volume-one-r3-depth/p7-small-sample.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "88c96bb369ad6cff534c43a78fa004f13f931183",
    "localPreview": true
  },
  {
    "id": "p7-queue-incident",
    "bookId": "work",
    "locale": "zh",
    "slug": "p7-queue-incident",
    "title": "讲义找到了，另一份还在等预览",
    "order": 39,
    "part": 7,
    "source": "book/revisions/zh/volume-one-r3-depth/p7-queue-incident.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "fdbdb0d5e1eb4b325faf909f07dbb9d2a35b20d7",
    "localPreview": true
  },
  {
    "id": "p7-return-traffic",
    "bookId": "work",
    "locale": "zh",
    "slug": "p7-return-traffic",
    "title": "工人回来了，要一口气把门全打开吗？",
    "order": 40,
    "part": 7,
    "source": "book/revisions/zh/volume-one-r3-depth/p7-return-traffic.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "fc85f6ddc2d140f6b3cdfb2c822ff036e3e9f6e8",
    "localPreview": true
  },
  {
    "id": "p7-restore",
    "bookId": "work",
    "locale": "zh",
    "slug": "p7-restore",
    "title": "备份是绿色的，名单能拿回来吗？",
    "order": 41,
    "part": 7,
    "source": "book/revisions/zh/volume-one-o1-samples/p7-restore.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "fa769b74a96be11ab28453ec7acd371578775d67",
    "localPreview": true
  },
  {
    "id": "p7-reopen",
    "bookId": "work",
    "locale": "zh",
    "slug": "p7-reopen",
    "title": "名单找回来了，可以开门了吗？",
    "order": 42,
    "part": 7,
    "source": "book/revisions/zh/volume-one-r3-depth/p7-reopen.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "5fcca54eb0cdf1676d7580b9032a3ec0479b0b68",
    "localPreview": true
  },
  {
    "id": "p8-ask",
    "bookId": "work",
    "locale": "zh",
    "slug": "p8-ask",
    "title": "“我能报这门课吗？”要请模型来答吗？",
    "order": 43,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/p8-ask.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "72eda567547079df0c5b3fd6534335dc92c9737e",
    "localPreview": true
  },
  {
    "id": "p8-reschedule",
    "bookId": "work",
    "locale": "zh",
    "slug": "p8-reschedule",
    "title": "我只是问周日有没有位子",
    "order": 44,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/p8-reschedule.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "8e8b3eeb7b3e11955537c4e544bfbdb76243f493",
    "localPreview": true
  },
  {
    "id": "p8-stream",
    "bookId": "work",
    "locale": "zh",
    "slug": "p8-stream",
    "title": "读到半句话，我还能换个问题吗？",
    "order": 45,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/p8-stream.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "7abb88c79bd6cecd883a5e3a7f8495aa42d1196b",
    "localPreview": true
  },
  {
    "id": "p8-handout-answer",
    "bookId": "work",
    "locale": "zh",
    "slug": "p8-handout-answer",
    "title": "助手翻到的是谁的第十二页？",
    "order": 46,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/p8-handout-answer.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "122289fef5d594df8e0451a4d44b012b90409981",
    "localPreview": true
  },
  {
    "id": "p8-good-answer",
    "bookId": "work",
    "locale": "zh",
    "slug": "p8-good-answer",
    "title": "两版各答对三题，哪一版还能给学员用？",
    "order": 47,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/p8-good-answer.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "75b857f174c1b3923c8169cd9a5f0962a7b2833a",
    "localPreview": true
  },
  {
    "id": "p8-release-decision",
    "bookId": "work",
    "locale": "zh",
    "slug": "p8-release-decision",
    "title": "答得快了，怎么有更多人点了“问老师”？",
    "order": 48,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/p8-release-decision.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "37eec2540f67c89d5c3938a95bf257b1ee259916",
    "localPreview": true
  },
  {
    "id": "P810",
    "bookId": "work",
    "locale": "zh",
    "slug": "after-ai-finishes",
    "title": "AI 写完以后，我们还需要做什么？",
    "order": 49,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/03-after-ai-finishes.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "9da33714c1c3d41ebdcc5fd7fc2a2a995cde9a26",
    "localPreview": true
  },
  {
    "id": "p8-return-to-reader",
    "bookId": "work",
    "locale": "zh",
    "slug": "p8-return-to-reader",
    "title": "按钮很守信用，我却想回去改需求",
    "order": 50,
    "part": 8,
    "source": "book/revisions/zh/volume-one-r3-depth/p8-return-to-reader.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "864719f50343df903dcac69e3c073008c5513fc0",
    "localPreview": true
  },
  {
    "id": "closing",
    "bookId": "work",
    "locale": "zh",
    "slug": "closing",
    "title": "程序员下班指南：今天就到这儿吧",
    "order": 51,
    "part": 9,
    "source": "book/revisions/zh/volume-one-r3-depth/closing.md",
    "status": "reviewed-draft",
    "revision": "revised",
    "review": "7abb88c79bd6cecd883a5e3a7f8495aa42d1196b",
    "localPreview": true
  }
];

/** Each text's SHA-256 is computed from its file, so an edit needs no other change. */
const given = backendContent();
given?.checkBook('work', 'zh', entries.map(({ id }) => id));
export const localEntries: readonly ChapterEntry[] = entries.map(entry => ({ ...entry, sha256: given ? given.chapter('work', 'zh', entry.id).sha256 : sourceDigest(entry.source) }));

export const originalSources: Readonly<Record<string, string>> = {
  "book/revisions/zh/volume-one-making-of/00-before-we-start.md": "opening",
  "book/revisions/zh/volume-one-making-of/01-a-page-and-a-system.md": "G01",
  "book/revisions/zh/volume-one-making-of/02-browser-foundations.md": "F01",
  "book/revisions/zh/volume-one-making-of/p1-course-boundaries.md": "p1-course-boundaries",
  "book/revisions/zh/volume-one-making-of/p2-course-card.md": "p2-course-card",
  "book/revisions/zh/volume-one-making-of/p2-one-less-click.md": "p2-one-less-click",
  "book/revisions/zh/volume-one-making-of/05-enrolment-controls.md": "05-enrolment-controls",
  "book/revisions/zh/volume-one-making-of/06-colour-token-intent.md": "06-colour-token-intent",
  "book/revisions/zh/volume-one-making-of/p2-component-state.md": "p2-component-state",
  "book/revisions/zh/volume-one-making-of/p2-form-wait.md": "p2-form-wait",
  "book/revisions/zh/volume-one-making-of/p2-two-windows.md": "p2-two-windows",
  "book/revisions/zh/volume-one-making-of/p2-first-screen.md": "p2-first-screen",
  "book/revisions/zh/volume-one-making-of/p3-request.md": "p3-request",
  "book/revisions/zh/volume-one-making-of/04-api-contract.md": "04-api-contract",
  "book/revisions/zh/volume-one-making-of/p3-turn-page.md": "p3-turn-page",
  "book/revisions/zh/volume-one-making-of/p3-private-handout.md": "p3-private-handout",
  "book/revisions/zh/volume-one-making-of/p3-callback.md": "p3-callback",
  "book/revisions/zh/volume-one-making-of/p3-new-file.md": "p3-new-file",
  "book/revisions/zh/volume-one-making-of/p4-derived.md": "p4-derived",
  "book/revisions/zh/volume-one-making-of/p4-enrolment-events.md": "p4-enrolment-events",
  "book/revisions/zh/volume-one-making-of/p4-last-seat.md": "p4-last-seat",
  "book/revisions/zh/volume-one-making-of/p4-roll-call.md": "p4-roll-call",
  "book/revisions/zh/volume-one-making-of/p4-who-owns-the-row.md": "p4-who-owns-the-row",
  "book/revisions/zh/volume-one-making-of/p4-sunday-report.md": "p4-sunday-report",
  "book/revisions/zh/volume-one-making-of/p5-opening-time.md": "p5-opening-time",
  "book/revisions/zh/volume-one-making-of/p5-first-minute.md": "p5-first-minute",
  "book/revisions/zh/volume-one-making-of/p5-receipt.md": "p5-receipt",
  "book/revisions/zh/volume-one-making-of/p5-handout-job.md": "p5-handout-job",
  "book/revisions/zh/volume-one-making-of/p5-two-imports.md": "p5-two-imports",
  "book/revisions/zh/volume-one-making-of/p5-replay.md": "p5-replay",
  "book/revisions/zh/volume-one-making-of/p6-room.md": "p6-room",
  "book/revisions/zh/volume-one-making-of/p6-recoverable-worker.md": "p6-recoverable-worker",
  "book/revisions/zh/volume-one-making-of/p6-converter-change.md": "p6-converter-change",
  "book/revisions/zh/volume-one-making-of/p6-cost.md": "p6-cost",
  "book/revisions/zh/volume-one-making-of/p6-compatible-change.md": "p6-compatible-change",
  "book/revisions/zh/volume-one-making-of/p6-release.md": "p6-release",
  "book/revisions/zh/volume-one-making-of/p7-slow-search.md": "p7-slow-search",
  "book/revisions/zh/volume-one-making-of/p7-small-sample.md": "p7-small-sample",
  "book/revisions/zh/volume-one-making-of/p7-queue-incident.md": "p7-queue-incident",
  "book/revisions/zh/volume-one-making-of/p7-return-traffic.md": "p7-return-traffic",
  "book/revisions/zh/volume-one-making-of/p7-restore.md": "p7-restore",
  "book/revisions/zh/volume-one-making-of/p7-reopen.md": "p7-reopen",
  "book/revisions/zh/volume-one-making-of/p8-ask.md": "p8-ask",
  "book/revisions/zh/volume-one-making-of/p8-reschedule.md": "p8-reschedule",
  "book/revisions/zh/volume-one-making-of/p8-stream.md": "p8-stream",
  "book/revisions/zh/volume-one-making-of/p8-handout-answer.md": "p8-handout-answer",
  "book/revisions/zh/volume-one-making-of/p8-good-answer.md": "p8-good-answer",
  "book/revisions/zh/volume-one-making-of/p8-release-decision.md": "p8-release-decision",
  "book/revisions/zh/volume-one-making-of/03-after-ai-finishes.md": "P810",
  "book/revisions/zh/volume-one-making-of/p8-return-to-reader.md": "p8-return-to-reader",
  "book/revisions/zh/volume-one-making-of/closing.md": "closing",
  "book/revisions/zh/volume-one-4418-errata/p1-course-boundaries.md": "p1-course-boundaries",
  "book/revisions/zh/volume-one-p2/p2-course-card.md": "p2-course-card",
  "book/revisions/zh/volume-one-p2/05-enrolment-controls.md": "05-enrolment-controls",
  "book/revisions/zh/volume-one-p2/06-colour-token-intent.md": "06-colour-token-intent",
  "book/revisions/zh/volume-one-p2/p2-component-state.md": "p2-component-state",
  "book/revisions/zh/volume-one-p2/p2-form-wait.md": "p2-form-wait",
  "book/revisions/zh/volume-one-p2/p2-two-windows.md": "p2-two-windows",
  "book/revisions/zh/volume-one-p2/p2-first-screen.md": "p2-first-screen"
};
export const localFigureProofs: Readonly<Record<string, string>> = {
  "/figures/a-page-and-a-system/browser-service-database.svg": "2b2d66dcf045b59b83768ee97983055f842dce3519bfa4a37b337aa4fc38e4c2",
  "/figures/a-page-and-a-system/enrolment-response-lost.svg": "78362d53c5c0c803efc2d323250f8d8f180eef9616af91a5c2b844d15747dfde",
  "/figures/a-page-and-a-system/enrolment-page-states.svg": "561440c561b8cbabb5456725c7afebfe197f1efee00b93c7b2d088656d164736",
  "/figures/browser-foundations/title-to-screen.svg": "677f963886556450dc6db1caae8b769300ee6b360077ce4d527ea6bde45aea46",
  "/figures/browser-foundations/resource-execution-screen.svg": "f638bd05098f0e4377910412920ae03dc9b516ce3ee25b99b34d28e85ad76aa3",
  "/figures/browser-foundations/search-feedback-without-a-frame.svg": "e1bec6293a6d6847237866041b284eb874d7e62d0f10ad6d4e194f86c256dfe8",
  "/figures/p1-course-boundaries/three-architecture-questions.svg": "c74442ca8adbef4a7da8d16171c1ff21305b27e4651459bcd6427be684ace618",
  "/figures/p2-course-card/course-card-width-budget.svg": "23ce4c70f4af774bffa20deb280c155c1cd22066f1345fbc23eaa5bc3250b781",
  "/figures/p2-one-less-click/paper-prototypes.svg": "77a6898e2fe73eb26eac38d6d3c7e8231e814f11190bba144ef4a7ab0c7c3fe0",
  "/figures/p2-one-less-click/session-flow.svg": "91b3361f2e4c52c38f2044f08bf19354720949f4f62ca24dc32c68f29c834e10",
  "/figures/06-colour-token-intent/shared-colour-dependencies.svg": "f5293fd0563ef18316e2323042cd6affd6fb5798abf4a82248afa2f26c93be8c",
  "/figures/p2-form-wait/form-recovery-actions.svg": "b8fd24f0055b71e7b6e83259dbdbbbc80e265e043d3b80391274f2480a23235c",
  "/figures/p2-two-windows/two-windows-facts-and-draft.svg": "c80fa0454d4954ed67798f88a5d0487ad2056e124e0f8efe9594aa66ad21842e",
  "/figures/p2-first-screen/shared-page-personal-data.svg": "035731f8bcc99130459bee4738b747c95d7f0bdb672fbf174f110f51858ac81d",
  "/figures/p3-turn-page/cursor-after-insert.svg": "173a94c620ac03e87af558d597bf23730eb97949177275c269ef83a36cd14292",
  "/figures/p3-private-handout/same-title-handouts.svg": "37a83729f93e424bef31adb5cb23064945a15aa847a136b852df5e6ca60fcfb1",
  "/figures/p3-callback/vendor-to-reader.svg": "e8f521c4744cfc25f39357a7bf275496a10fc9cc1f9c2235e6891263fdd1e6d7",
  "/figures/p3-new-file/upload-and-current-version.svg": "ce90952a935a3c4105b75def17354064bb3109510d46d6f7d3e9cbd260e8e48b",
  "/figures/p4-derived/unpublish-before-replay.svg": "b0e9a401aacc070f78907133b7aa63e89eee0465dacfa2c82480144fd07a4ccf",
  "/figures/p4-enrolment-events/three-enrolment-counts.svg": "082629f12616ce5ea3800ef6a27dd474071e42942fa0ba8d5b97012edcdcbc80",
  "/figures/p4-roll-call/session-enrolment-reference.svg": "288dd6901b55f25c72501b746ca4015a832c3d7ca35f472474e9179486717b76",
  "/figures/p4-roll-call/last-seat-timeline.svg": "1b0621f82a2d2aa70c7e4bece3499b6fc8da53b4cdef3f9321c9a58225726fcc",
  "/figures/p4-who-owns-the-row/title-and-confirmation-snapshot.svg": "c6ea3e61f678eb837b07716e3dfdcc88ecc9b293f10ed35f4de541dc96a7c663",
  "/figures/p5-two-imports/batch-book-page.svg": "68bade944805caea4b5d1ce1344c5e751673ecf61a5e2e9d3399cbf4a6d41d6f",
  "/figures/p5-replay/replay-one-subscription.svg": "ebd8d367681a3ddbfb8b31a226bf03322d8cc23835c0561e70d00f1eaecbe892",
  "/figures/p6-recoverable-worker/worker-checkpoints.svg": "3d66b1b3d1ba13d885952164db9938f8fa1738235f3ccbb23bb718b1680d2cac",
  "/figures/p7-slow-search/nested-request-duration.svg": "4d0fd993dc43fbbe5853095ca79d17254fdfc65e82c7773c9a50fae267ecc437",
  "/figures/p7-small-sample/trace-and-handout-search.svg": "a572fd69fd01763849ef4f0e94063a115cb1ce9861b8b373f70387e34698dc40",
  "/figures/p7-reopen/recovery-two-clocks.svg": "e7c265390b41530137cfcf6de0d1fc68cef3ef7a4092f620c2e8a5400179de18",
  "/figures/p8-ask/answer-checks.svg": "7c83f11c0e67585ffe1e3458797dda4c5648e4a0a71738465aba3737486d5357",
  "/figures/p8-reschedule/reschedule-receipt.svg": "0f0b18339a236efa6a87fac6c815f5e0dbb421a7d013d4febd011dfc4fdbb6a9",
  "/figures/p8-stream/late-answer-fragments.svg": "22fb03757a8b5b8f3fcd6cf2aeeb61966476cae3119ff27b606e3982e91835f3",
  "/figures/p8-handout-answer/retrieval-path.svg": "2adcf705b1e65aa9205f376335f940819c60609a11617f270e425e110d454980",
  "/figures/p8-good-answer/release-permission-gate.svg": "5924dff54f30e10124c2eeb0ef56dd753fbed9284ff4b54f895006ccb9972f99",
  "/figures/p8-release-decision/trial-counts.svg": "28b5330b05f3b6d339667ac6c5931cb08f68a55ad9e3067f4e353dedc990dca1"
};
export const localFigurePaths: Readonly<Record<string, string>> = {
  "/figures/a-page-and-a-system/browser-service-database.svg": "/figures/a-page-and-a-system/browser-service-database.svg",
  "/figures/a-page-and-a-system/enrolment-response-lost.svg": "/figures/a-page-and-a-system/enrolment-response-lost.svg",
  "/figures/a-page-and-a-system/enrolment-page-states.svg": "/figures/a-page-and-a-system/enrolment-page-states.svg",
  "/figures/browser-foundations/title-to-screen.svg": "/figures/browser-foundations/title-to-screen.svg",
  "/figures/browser-foundations/resource-execution-screen.svg": "/figures/browser-foundations/resource-execution-screen.svg",
  "/figures/browser-foundations/search-feedback-without-a-frame.svg": "/figures/browser-foundations/search-feedback-without-a-frame.svg",
  "../../../../site/public/figures/p2-one-less-click/paper-prototypes.svg": "/figures/p2-one-less-click/paper-prototypes.svg",
  "../../../../site/public/figures/p2-one-less-click/session-flow.svg": "/figures/p2-one-less-click/session-flow.svg",
  "/figures/p3-private-handout/same-title-handouts.svg": "/figures/p3-private-handout/same-title-handouts.svg",
  "../../../../site/public/figures/p4-roll-call/session-enrolment-reference.svg": "/figures/p4-roll-call/session-enrolment-reference.svg",
  "../../../../site/public/figures/p4-roll-call/last-seat-timeline.svg": "/figures/p4-roll-call/last-seat-timeline.svg",
  "/figures/p6-recoverable-worker/worker-checkpoints.svg": "/figures/p6-recoverable-worker/worker-checkpoints.svg",
  "/figures/p7-reopen/recovery-two-clocks.svg": "/figures/p7-reopen/recovery-two-clocks.svg",
  "/figures/p8-ask/answer-checks.svg": "/figures/p8-ask/answer-checks.svg",
  "/figures/p8-reschedule/reschedule-receipt.svg": "/figures/p8-reschedule/reschedule-receipt.svg",
  "/figures/p8-handout-answer/retrieval-path.svg": "/figures/p8-handout-answer/retrieval-path.svg",
  "/figures/p8-good-answer/release-permission-gate.svg": "/figures/p8-good-answer/release-permission-gate.svg",
  "/figures/p8-release-decision/trial-counts.svg": "/figures/p8-release-decision/trial-counts.svg"
};
export const localAnnotations = {
  "p1-course-boundaries": {
    "figures": [
      {
        "filename": "three-architecture-questions.svg",
        "sha256": "c74442ca8adbef4a7da8d16171c1ff21305b27e4651459bcd6427be684ace618",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "这时后台可以跟网站跑在一台机器上",
        "caption": "图 3-1　页面何时生成、代码怎样分工、任务何时交接，是三个问题。部署几台机器要另看负载。",
        "alt": "公开课程介绍可提前生成 HTML，查看本人报名时再查个人记录。课程、报名和资料可以分别由三个模块负责，仍打成同一份程序发布。长讲义先保存原件和可靠登记预览任务，页面拿到任务号，后台工人接手。后台进程可以与网站同住一台机器，实际部署数量另看负载。"
      }
    ]
  },
  "p2-course-card": {
    "figures": [
      {
        "filename": "course-card-width-budget.svg",
        "sha256": "23ce4c70f4af774bffa20deb280c155c1cd22066f1345fbc23eaa5bc3250b781",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "还有一个办法是这一级先用纯文字",
        "caption": "图 4-1　320 px 卡片先扣左右内边距。改用纯文字，标题与入口多出 112 px。",
        "alt": "卡片外宽 320 CSS px，暂不计边框，左右内边距各 16 px，内容宽 288 px。图文横排时，图宽 96 px、间距 16 px，标题与入口只剩 176 px。拿掉样例图和间距后，标题和入口可用回 288 px，标题能完整换行，入口留在标题后，卡片随内容长高。"
      }
    ]
  },
  "06-colour-token-intent": {
    "figures": [
      {
        "filename": "shared-colour-dependencies.svg",
        "sha256": "f5293fd0563ef18316e2323042cd6affd6fb5798abf4a82248afa2f26c93be8c",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "这段替换前一段",
        "caption": "图 7-1　直接换共用的蓝色会改到更多地方。乙校的主要动作仍沿自己的用途名取紫色。",
        "alt": "两校共用同一组用途名。甲校的主要动作、链接和已选边框取蓝。乙校的主要动作覆盖为紫，链接和已选边框仍取共用蓝。只替换共用蓝色值时，甲校三处跟着换，乙校的链接和边框跟着换，主要动作仍取紫。此处主要动作包括报名和保存资料，只改报名时再为它单设一个用途名。"
      }
    ]
  },
  "p2-form-wait": {
    "figures": [
      {
        "filename": "form-recovery-actions.svg",
        "sha256": "b8fd24f0055b71e7b6e83259dbdbbbc80e265e043d3b80391274f2480a23235c",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "邮箱已经改好了，请求也出去了",
        "caption": "图 9-1　漏填邮箱域名时把焦点送回邮箱。提交无回音时，保留表单，在原操作区查询这次报名。",
        "alt": "小林少填邮箱域名，原输入留在字段里，焦点回到邮箱。他补好后提交，但没有收到回复。页面保留邮箱和周六场次，把原操作区换成“查询这次报名”。若焦点还在操作区，让键盘能找到查单入口。若小林已经移去看课程说明，就保留读到的位置。查单仍无回复，继续显示待确认。"
      }
    ]
  },
  "p2-two-windows": {
    "figures": [
      {
        "filename": "two-windows-facts-and-draft.svg",
        "sha256": "c80fa0454d4954ed67798f88a5d0487ad2056e124e0f8efe9594aa66ad21842e",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "让小林再演一次",
        "caption": "图 10-1　右窗查回周六的有效报名，同时留住学员正在比较的周日改签草案。",
        "alt": "同一位学员在左窗已收到周六报名确认，右窗留着尚未提交的周日改签草案。同会话通知只提示状态可能变了。切回右窗时按学校、课程和当前学员向服务重新查询。查回周六的有效报名后，右窗显示这个事实，仍可保留正在选的周日草案。"
      }
    ]
  },
  "p2-first-screen": {
    "figures": [
      {
        "filename": "shared-page-personal-data.svg",
        "sha256": "035731f8bcc99130459bee4738b747c95d7f0bdb672fbf174f110f51858ac81d",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "在这个页面里，把私有那格移出来",
        "caption": "图 11-1　同一课程地址可以共用公开介绍。个人报名先核身份，既可在服务端先查，也可由浏览器后查。",
        "alt": "小林和另一位学员打开同一课程地址，小林已报名，另一位只是看介绍。公开介绍可用预先生成、可共用的 HTML。个人报名先核身份，只交本人有权读的记录。服务端可以先查报名再生成 HTML，也可以等浏览器收到文档和脚本后再请求。标题可见、详情可操作与报名显示各自核对。"
      }
    ]
  },
  "p3-turn-page": {
    "figures": [
      {
        "filename": "cursor-after-insert.svg",
        "sha256": "173a94c620ac03e87af558d597bf23730eb97949177275c269ef83a36cd14292",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "也可以让第一页附上一个游标",
        "caption": "图 14-1　新课程插到最前后，按位置跳过两门会重复乙。保持已核准的学校范围、筛选和排序，从乙的游标继续会得到丙、丁。",
        "alt": "目录原来按甲、乙、丙、丁排列，第一页给出甲和乙。戊插到最前后，按位置跳过戊和甲会得到乙和丙，乙重复。继续使用同一已核准学校的筛选与排序，从乙的游标往后得到丙和丁，排在前面的戊不会出现在这两页。同日按课程编号排序，两页不是固定快照。换学校要重新核对查看资格，再使用新游标。"
      }
    ]
  },
  "p3-callback": {
    "figures": [
      {
        "filename": "vendor-to-reader.svg",
        "sha256": "e8f521c4744cfc25f39357a7bf275496a10fc9cc1f9c2235e6891263fdd1e6d7",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "让王老师拿 J7 查一回",
        "caption": "图 16-1　学校先收 E17，再取回并核对六页。同次提交发布清单和待发 P18 后，用有权学员的入口验读。",
        "alt": "转换商完成委托 V90 并送达通知 E17。学校核实来信与本地任务，持久登记 E17 后确认收件，预览仍待取回。学校工作号 J7 对应甲校源版本 H2。取回六页并核对版本与可读性后，学校同次提交发布清单和待发事件 P18，P18 关联原通知 E17。最后用有权学员的正常课程入口核对六页都能读。"
      }
    ]
  },
  "p3-new-file": {
    "figures": [
      {
        "filename": "upload-and-current-version.svg",
        "sha256": "ce90952a935a3c4105b75def17354064bb3109510d46d6f7d3e9cbd260e8e48b",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "甲校摄影班的助教早上下载了 H1",
        "caption": "图 17-1　H2 先存到独立位置。真正发布时，在同一次写入里核对当前仍是 H1，再把课程页切到 H2。",
        "alt": "学员最初读已发布的 H1，修订版上传到独立位置 H2。上传未完成或写发布记录失败时，课程页仍指向 H1。H2 上传完、核对好并获准发布后，同一次写入检查当前是否仍是 H1。成功切换后学员读 H2。若当前已经变了，基于旧版的草稿更新零行。"
      }
    ]
  },
  "p4-derived": {
    "figures": [
      {
        "filename": "unpublish-before-replay.svg",
        "sha256": "b0e9a401aacc070f78907133b7aa63e89eee0465dacfa2c82480144fd07a4ccf",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "再用四张纸单独演一次撤回新版",
        "caption": "图 18-1　目标索引保留撤下序号 3，并在写入时比较序号。重送的发布消息只有序号 2，已撤下的正文和摘要不会加回来。",
        "alt": "第一版发布序号是 1，第二版发布序号是 2。撤下第二版记为序号 3，索引移除正文和摘要，保留序号 3 的撤下标记。旧的发布第二版消息重送，仍是序号 2。索引在写入时同时比较序号。2 早于 3，旧消息不能把已撤下的内容加回。"
      }
    ]
  },
  "p4-enrolment-events": {
    "figures": [
      {
        "filename": "three-enrolment-counts.svg",
        "sha256": "082629f12616ce5ea3800ef6a27dd474071e42942fa0ba8d5b97012edcdcbc80",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "假定放学前有两个学员，小林真点两次，另一位学员真点一次",
        "caption": "图 19-1　星期五有三次点击、两条创建记录、一次成功提示。另一位学员晚间取消，明早的有效名单只剩一人。",
        "alt": "星期五，同一场课，小林点两次确认报名，另一位学员点一次，共三次。两人各成功创建一条报名，共两条。当场只有另一位学员的手机显示成功，共一次。那位学员晚上取消后，明早有效名单剩一人，星期五创建的报名仍是两条。"
      }
    ]
  },
  "p4-who-owns-the-row": {
    "figures": [
      {
        "filename": "title-and-confirmation-snapshot.svg",
        "sha256": "c6ea3e61f678eb837b07716e3dfdcc88ecc9b293f10ed35f4de541dc96a7c663",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "有个颇实用的混合",
        "caption": "图 22-1　课程改名从一个权威入口办理。当前目录读新名字，历史确认单留住报名时写下的名字。",
        "alt": "甲校从有权修改课程的入口把“周末摄影”改为“周末摄影：海边实拍”。当前目录按稳定课程编号读取现名，热门列表的派生卡片带着来源修订号并按当前标题更新。已经发出的历史确认单保存报名当时写下的“周末摄影”。"
      }
    ]
  },
  "p5-two-imports": {
    "figures": [
      {
        "filename": "batch-book-page.svg",
        "sha256": "68bade944805caea4b5d1ce1344c5e751673ecf61a5e2e9d3399cbf4a6d41d6f",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "再来看三种“再来一遍”",
        "caption": "图 28-1　原件未换，核对后只补第四页。原件换了，只重做这一册。",
        "alt": "批次 B7 有一百本讲义，九十九本完成，一本待处理。项目 B7-03 指出第三册及其源版本，失败位置在这册第四页。原件没换时先核对其余页面的登记和产物，再只补第四页。如果老师换了原件，就只处理这一本的新版本。其余九十九本保留原结果。"
      }
    ]
  },
  "p5-replay": {
    "figures": [
      {
        "filename": "replay-one-subscription.svg",
        "sha256": "ebd8d367681a3ddbfb8b31a226bf03322d8cc23835c0561e70d00f1eaecbe892",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "现在可以回答那位想点",
        "caption": "图 29-1　P18 分别交给索引和通知。只缺搜索结果时，只补索引这一栏，并核对已处理的通知没有重发。",
        "alt": "学校核验并发布甲校 H2，在同一次提交中记录预览已可读的 P18 事件。索引订阅写入未成功，通知订阅已处理 P18。修复只补索引订阅，按当前版本写入，再用学员身份复搜，同时核对已处理的 P18 通知没有重发。"
      }
    ]
  },
  "p7-slow-search": {
    "figures": [
      {
        "filename": "nested-request-duration.svg",
        "sha256": "4d0fd993dc43fbbe5853095ca79d17254fdfc65e82c7773c9a50fae267ecc437",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "再沿着这笔请求的编号 Q51 查服务端",
        "caption": "图 36-1　同一笔 Q51 的查询约 70 毫秒，已经包含在应用处理约 180 毫秒里。",
        "alt": "同一请求号 Q51 对照浏览器与服务端。浏览器从发出到收全用 400 毫秒。应用处理到送出约 180 毫秒，其中约 70 毫秒是查询。其余约 220 毫秒的具体去向还待查，可能包括传输、网关等待或未量到的工作。按下到浏览器发出另等了 1.8 秒，收全到卡片可打开另用 0.2 秒。方框只表示耗时包含关系，两只钟未对齐。"
      }
    ]
  },
  "p7-small-sample": {
    "figures": [
      {
        "filename": "trace-and-handout-search.svg",
        "sha256": "a572fd69fd01763849ef4f0e94063a115cb1ce9861b8b373f70387e34698dc40",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "顺着索引版本查",
        "caption": "图 37-1　用 Q51 对上小林那次慢请求，再用同一学员身份核对讲义原件和搜索结果。",
        "alt": "三条记录中，甲校 Q51 对上小林那次搜索。存储等了两秒的乙校 Q83 是另一笔请求，甲校周报也是另一种工作。缺 Q51 的追踪时，请求内部耗时仍待查。为查讲义，两次都用与小林同权的测试学员。班级资料页可以打开 H2，搜索请求成功但结果为空。索引已收录 H2，搜索仍带着周六班条件。只把班级条件刷新为周日，再搜就找到了 H2。"
      }
    ]
  },
  "p8-stream": {
    "figures": [
      {
        "filename": "late-answer-fragments.svg",
        "sha256": "22fb03757a8b5b8f3fcd6cf2aeeb61966476cae3119ff27b606e3982e91835f3",
        "nodeType": "paragraph",
        "place": "after",
        "starts": "比如 S2 正在显示",
        "caption": "图 44-1　叫停 S1 后另开 S2。迟到的旧片段不混进新回答，迟到的结束消息也不改旧回答的状态。",
        "alt": "小林叫停 S1，页面保留已显示的文字并标为“已停止”。他另开 S2，页面正在显示“请到乙校教学楼”。随后带 S1 标识的“下雨时改走南门”才到。页面按生成标识分开两次回答，这段话不写进 S2，S1 也不再添字。迟到的结束消息不会把 S1 改为已完成。页面已停止更新 S1，远端是否停下仍未知。"
      }
    ]
  }
} as const;
