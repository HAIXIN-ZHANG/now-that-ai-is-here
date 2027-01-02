# Roadmap

Updated 1 January 2027 (Australia/Perth). This page sets the order of work and the conditions for changing it. Decisions live in the [decision records](decisions/README.md); individual tasks live in the [task queue](tasks/README.md). The roadmap used until 27 November, including Delivery Milestones 1–6, is [archived unchanged](archive/roadmap-2026-11-27.md).

## Why the project exists

[**Now That AI Is Here**](decisions/pdr-007-titles-and-positioning.md#series-identity) brings together four questions. How do I start? What did AI build? How do we work with it? Where does the time go?

- The practice section, 动手做, helps people starting out. They do small jobs with their own AI and finish with something they can open and show.

- Volume I starts with a story and explains a mechanism, failure or trade-off for engineers working with AI across specialities. Explain unfamiliar layers so product managers and designers can follow the decisions.
- The guide compares vibe coding, a hybrid approach and agentic coding through this project. Distinguish reconstructions from observed decisions, mistakes and repairs.
- Volume II explores life, work and pastimes. A scene can end without a lesson.

The three books keep the same light, story-like voice. The project began as a set of books. Since 24 December 2026 it is also a place to get started, looked after over the long term. Since 27 December it stands on [one line](decisions/pdr-005-project-purpose.md#one-line-and-one-front-door--27-december-2026): understand it, put it to use, then spend the time you save on something you want to do. It has three sections, named by the author on 28 December: 慢慢读 (the three books), 动手做 (practice) and 随便写, the author's own fiction and other writing. 随便写 is built and stays closed until its first book ([PDR-005](decisions/pdr-005-project-purpose.md#widened-direction--24-december-2026), [PDR-007](decisions/pdr-007-titles-and-positioning.md)). The [vision](project-vision.md) explains who each part is for.

| Work | Role | Where it stands |
| --- | --- | --- |
| **《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*** | Flagship: the system behind code AI wrote | [Live in English and Chinese](reader-roadmap.md#read-now). Chinese A5 downloads include the revised edition (R6, 293 pages) and the first edition (209 pages). |
| **《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*** | Three ways of building with AI, illustrated by this project | [Chinese beta](https://haixin-zhang.github.io/now-that-ai-is-here/zh/books/production-guide/read/) with a preface, 19 chapters and a coda. The [draft label](#current-holds) applies to Chapters 18 and 19 and the coda. The [English beta](https://haixin-zhang.github.io/now-that-ai-is-here/books/production-guide/read/) has the same pieces and labels. |
| **《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*** | Conversational serial on living with AI | Live beta in [Chinese](https://haixin-zhang.github.io/now-that-ai-is-here/zh/books/everyday-life/read/) and [English](https://haixin-zhang.github.io/now-that-ai-is-here/books/everyday-life/read/) with a preface, 52 numbered essays and an afterword in each language. Both also have two newer essays without a number, not yet in the PDFs. A5 downloads are labelled “校样版” in Chinese (258 pages) and “Proof” in English (351 pages). |
| **动手做** (practice section) | Hands-on basics for people starting out | Live in [Chinese](https://haixin-zhang.github.io/now-that-ai-is-here/zh/practice/) and [English](https://haixin-zhang.github.io/now-that-ai-is-here/practice/). All 528 Chinese topics have their own text and prompt. English has 487, with all five versions of the course sign-up project. Five early Chinese pages are kept for readers who had started them. Three lists written on 1 January 2027 are in Chinese only for now: job hunting (10 topics), working with Codex (10) and C# and .NET (16). |
| **随便写** (the author's fiction and other writing) | Something the author wants to do with the time saved | Open in [Chinese](https://haixin-zhang.github.io/now-that-ai-is-here/zh/shelf/) since 31 December 2026 with three finished short books and a serial novel, 《我从2027年来》 / *Year Zero: 2027*, Chapters 1–4. The author keeps all rights to these four. |

<a name="author-list"></a>

## The author's list

**Started 28 December 2026.** What the author has asked for, in one place. Add a row when something new comes up, and update the last column as it moves. **This list records requests. It approves no push, release, purchase or account.**

**The order for this round, set by the author on 28 December:**

1. Settle every design and sample text below, and write the decisions down here.
2. Codex reviews the whole set once. Done on 29 December: the designs stand, and two checks and the sample texts needed corrections.
3. Then the code is written or finished, tested as one build on a computer and a phone, and given to the author to try.

Code already under way for accepted designs is finished locally and waits for step 2. New code starts after it.

| What | Why | Where it stands |
| --- | --- | --- |
| **Pages and UI first** | The author's order, 28 December: finish the pages, then fill them with text | The update table, the English pages of 动手做 and of the guide, and the shelf, each designed and built so that text can be added later without new page work. Nothing opens empty or half filled. |
| **One table of every update** | 最近更新 on the home page shows one row for each section, so only two rows, and 动手做 has no log at all | Design accepted on 28 December, Figma page “24 · Site / All updates”: five recent rows on the home page with every open section among them, one table with everything, 动手做's own newest three, and marks on new and changed topics for 14 days. Built locally, tested in Chromium and partly in WebKit, not yet on a phone. |
| **Refined controls on the whole site** | Hover, pressed and selected states, padding and shadows look heavy. In the contents list of a topic, the hovered row touches the current one | Design accepted on 29 December, Figma page 27. [The rules](#refined-controls) are below and hold for new pages too. Built locally on 29 December and compared with the accepted pictures by the PM session. An independent review by another tool is still to come. |
| **A clearer topic page in 动手做** | What to read, what to copy and what to use when stuck look alike, and the page explains nothing about its subject | Design accepted on 29 December, Figma page 26. The local preview has the new layout. The 25 enrolment topics have their explanations in Chinese and English in the local preview, and search finds the words of those texts. They stay free (author, 29 December). Each text sits outside the copied prompt. Three parts: a detailed text to read first, with background and worked examples, then the work handed to the reader's AI, then help for when they are stuck or done. Each topic carries two tags, a difficulty (初级, 中级, 高级) and a recommendation level. In the contents list a ring around the number marks a topic to do first (先做); the page itself shows both. Both serve later sorting for people at different stages. The author accepted the depth and voice of three sample texts on 28 December (strings, Git status and diff, tokens). Each text opens on a small everyday moment, explains everything the topic promises, shows output from a real run, and says what the common failures look like, at the length its subject needs. Not every topic needs a long one. |
| **Neutral examples in 动手做** | A pottery class puzzles people | Done locally on `claude/practice-neutral`: 陶艺, 水彩 and 木工 became 英语, 数学 and 编程 in the practice pages and their example code, and the other hobby classes became school subjects. Stories in the books stay as they are. The unreleased AWS topics still use the old names. |
| **A picture when a link is shared** | A shared link should show what the project is | Accepted on 29 December, Figma page 23: the logo beside the title, three covers below it, one picture each for the Chinese home page, the English home page and 动手做. In the code locally, not yet tried in a chat app. |
| **A shorter README** | The project now has three books and a practice section | Drafted and read once. The author reads it before it replaces the present one. |
| **Two halves of learning** (an idea for later, 1 January 2027) | The author sees learning as career learning and basic knowledge. Career stays with engineering: IT now, then security, ICT and helpdesk, then other engineering fields. Basic knowledge is for adults topping up: maths, physics, chemistry, biology and geography, also literature and history, from primary school to the basics taught at university | Not started. Where basic knowledge lives on the site is not decided. It needs one sample for the author to read and a drawing in Figma before any page is built. |
| **Our own domain, and a site that opens in mainland China** | Many readers live in Australia and are sometimes in China, where the GitHub Pages address often fails | Later: the author is in no hurry. A domain alone may not cure it while GitHub serves the files. Cloudflare's free plan is no promise either: its network inside China is a separate paid product. So first compare the present site, a static host in or near Hong Kong and a proxy outside China, on a test address, from several networks inside China: a chapter, its fonts and a PDF. Then choose. Bookmarks and reading places belong to the address, so the move must carry them over. |
| **English editions** (after the pages) | The missing English comes before other new writing | Volumes I and II have all their pieces in English. The guide has all 21 of its pieces in English since 31 December 2026. 动手做 is live in English. The design of the English 动手做 pages was accepted on 29 December, Figma page 25: an English page shows only what an English reader can open, a page without its pair leads to the other language's home page, and the project is called the enrolment site. Order below. |
| **New chapters for the three books** | Recent events, and the near and far future | The moon chapter is final in Chinese. One more for Volume II and one for the guide are drafted; both need small corrections, and the nail-shop piece should say that it is fiction. None is in a book until the author says so. On 29 December the author asked to keep all three books going and to work the project’s own story into them where it fits. A chapter is written after the thing has happened, not from a plan. |
| **The first books on the shelf** | They open 随便写 | Released on 31 December 2026 at the author's request: 《猫猫自述》, 《世界末日延期通知》 and 《另一只袜子》, each with a note that AI wrote it, and Chapters 1–4 of the novel 《我从2027年来》. Its later chapters wait for the author's reading and an independent review. On 2 January 2027 the author asked for revised books to go up one after another, an unfinished one chapter by chapter and marked as a serial. Seven finished books follow: 《年终奖是一块木头》, 《我们去的是同一个地方吗》, 《名侦探到了，谁也不敢动》, 《半个强迫症》, 《没有这本书》, 《第二条，到时候再说》 and 《彩色加五毛》, live the same day (PR 224). Five more finished novellas follow: 《潜伏卖菜》, 《家家都是毛坯房》, 《这个真是假的》, 《她开门就是早晨》 and 《无限流后勤部》. Codex has read the detective story and these five and found no hard errors. Three more finished books are ready: 《新手村村长》, 《真假千金都不要酱油厂》 and 《全班都管我叫您》, with the new tag 校园. Codex reads them afterwards. |
| **A livelier Chinese home page** | The author found the site one-coloured and machine-made beside other reading apps | Live since 1 January 2027 ([#220](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/220), `7a2b19b9`), with new covers for the four shelf books. Design: Figma page “30 · Site / Home · V5”. Codex has not reviewed it yet. A band about the two cats waits for the author to name the source of its picture. |
| **One pen name on every book** | The author settled it on 1 January 2027: 缸子太子与它们的球 / Jar & Prince and Their Blue Marble, for the two cats and their ball | Live since 1 January 2027: bylines, the six covers and the two share pictures (PR 218), then the three PDFs (PR 219). The old name stays in the first edition and its preface, where guide chapter 16 quotes the old page, in history files, and as “formerly” in the content licence. |
| **Marks on shelf books: 新书 and 热门, categories and tags** | Readers should find a book by kind and see what has just arrived | Asked for on 1 January 2027, after the pen name. 新书 shows for 30 days from the day a book goes up and leaves by itself; a serial counts again when the whole book is up. 热门 is picked by the author by hand, first for 《我从2027年来》 when its full text goes live. The tags 穿越, 校园, 爽文 and 家庭 are approved and come in with the first book that uses them. Each book also says 作者主创 or 作者辅创. Drawing accepted on 2 January 2027, Figma page 21, and built with the categories 中篇 and 杂志. Released on 2 January 2027 (PR 222). |
| **A quote card, and a picture when a shelf link is shared** | Sharing a passage is link-only, and shelf pages have no picture when their link is shared | Order agreed by the author on 1 January 2027: after the marks above. The card is made in the browser from up to 200 selected characters, with the title, chapter, pen name and address. Link pictures use the shelf's text covers. The words “分享本节” at the end of a novel chapter become “分享本章”. EPUB, then PDF, wait until a book is complete. Needs a drawing first. |
| **Paste a job ad, see what to learn first** | The author's idea of 2 January 2027. A reader pastes a job ad into 动手做 and gets a short list of topics to do first | An idea only, by the author's decision the same day. Readers come first, and what they ask for decides whether it is built. It would also wait for the backend and sign-in, because AI will read the ad. The drawing is accepted, Figma page 17, section 13. No code is written. [The plan](#job-ad) is below. |

<a name="refined-controls"></a>

**Refined controls, accepted by the author on 29 December 2026.** The V4 look, colours and capsules stay. Figma page 27 has every value; these are the rules behind them.

- **Two rows that can be pressed never touch.** Either a 4 px gap or a hairline separates them.
- **Hover, pressed and current are three different things.** Hover is a faint neutral tint, pressed is a little stronger, and current is a soft accent tint with accent words at 600. Rows at rest are 400.
- **Smaller with a mouse, 44 px under a finger.** Contents rows are 32 px high, page buttons 40 and opening buttons 44. On touch the picture may be smaller than the part that answers.
- **Nothing jumps or glows.** Hover changes a colour in 120 ms and never a shadow or a position. A pressed button shrinks to 98%. Book covers on the shelf may rise 3 px. The 12 accepted V4 effects stay.
- **Three shadows only:** control, card, and window or menu.
- **Accent words need a light enough ground.** On the reader's warm and grey papers the current words are ink, because accent falls to 4.13 there.

The shelf, the update table and the footer follow these rules but were not drawn again.

<a name="job-ad"></a>

**Paste a job ad: an idea with a plan, 2 January 2027.** Nothing is scheduled. If readers ask for it, it starts only after three things are live: the backend, sign-in, and questions about the books answered by AI with a spending limit. The last one proves the limit, the log rules and the way answers are checked, and this feature uses the same parts.

- **What stays from the accepted drawing:** the ad as a sheet of paper, words to learn in yellow, known ones in green and a dashed line under what we do not teach; at most eight topics in order, each with the word that brought it; no match score.
- **What AI adds:** it knows different names for one skill, in Chinese and English, and sorts each line into a real condition, something the work needs, or a line every ad has. Each judgement points to the line it came from. It picks only from topics that exist, and the order comes from our own levels, not from the model.
- **What the drawing must change first:** “只在你的浏览器里看，不上传” will no longer be true. The page says before sending that the text goes to our server and to the AI, and asks the reader to take out names and contact details. The card with a prompt to copy becomes part of the result, and stays as the way on when the day's budget is used up.
- **What sign-in adds:** known topics follow the reader to another device. A reader may keep a list and delete it. The ad itself is not kept unless the reader chooses to, and never goes into a log.
- **Before it opens:** an exam of about thirty made-up ads, Chinese and English, including ones with nothing for us and ones with instructions hidden in the text. The pass marks are set before the first run.
- **Not in it:** advice on whether to apply, a percentage, job listings, or reading ads from other sites.
- **For the author to decide then:** whether a visitor can try it once without signing in, how many a day are free, and the monthly limit.

**English text, once the pages are ready, in this order**

1. **动手做, the front door:** the practice page, how to use it, and the first version of the sign-up project (25 topics). Released.
2. **The guide:** the preface and 19 chapters, then the coda. Chapters 18 and 19 and the coda carry the draft label in Chinese, so they come last. It can go ahead at the same time as step 1.
3. **The rest of 动手做,** released by 31 December 2026: 487 of the 492 topics. The other five are early Chinese pages and get no English. The author asked to release first and have the independent review follow. Lists and directions that are open in English stay open when they gain topics in Chinese only: English shows the topics it has. A new list opens in English once it has a name in `practice-names-en.json` and one translated topic. New topics go at the end of a list.
4. **New chapters** get their English once the Chinese is final.

English pages are entirely in English and adapted, not translated word for word. The author reads a sample of each before the rest is written.

<a name="big-picture"></a>

## The big picture

**28 December 2026 · the three sections are decided.** The author accepted one design for the whole site, with the names 慢慢读 · 动手做 · 随便写, the D2 pictures, and the direction names AI 应用 and 用 AI 写代码. It is Figma page “22 · Site / Three sections · Accepted 28 Dec 2026”; its lasting rules are in the [PRD](product/volume-one-public-edition.md#three-sections). The code went live the same day ([#194](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/194), `3647cd99`), with the shelf closed. The independent review follows the release. Still open: the licence of shelf books, the wording “已写完，暂缺 1 章”, and the search suggestions that the new design left out.

**27 December 2026 · proposed order of work. A proposal, not decided.** The author asked for a roadmap now that the project has three sections, and has decided to pause new practice content, make the project support separate sections first, and return to each section's content once the new sections are stable. The stages below are the PM's proposal from that direction. They set an order, not dates, and approve no release. Working on three sections before Phase 1 closes is the author's exception to the [phase order](#order-of-work--rules-for-every-role-and-ai). It does not replace that order.

| Stage | The project | Books · understand it | Practice · put it to use | 随便写 · something you want to do | Done when |
| --- | --- | --- | --- | --- | --- |
| **1. Finish what is in hand** | New home page, main address, titles and search information. An independent review, then release. | No new text | The Node topics and the first Postgres topic go out with this release. Then content pauses. AWS is written but held for corrections, and nothing here waits for it. | Nothing public | The release is live and old links and saved places still work |
| **2. Make room for sections** | One list drives the home page, navigation, footer, search, feeds and licences | Move onto the list with no visible change | Move onto the list with no visible change | Section page and book page accepted in Figma on 28 December. Tested with samples that are never published. **Built locally on `claude/three-sections`, not reviewed independently and not on `main`.** | A new work is added by registering it and supplying its text |
| **3. Open the third section** | Home page and descriptions name three sections | Corrections only | Corrections only | The first story goes live in its original language | The story can be read from the home page to its last page, on a phone and on a computer |
| **4. Grow one section at a time** | Only what the sections need | Revise the guide drafts. Its English edition follows [the order above](#author-list) | Nothing restarts by default. A group of topics, SQL included, returns when readers need it and someone can keep it up to date. | An English or Chinese edition of the first story, then the next one | Each piece is finished and checked before another starts |
| **Trials: whenever the author starts them** | What the trials show is broken | Three to five readers try Volume I | A few friends try the first seven topics | — | Volume I: all five [Phase 1 conditions](#phase-1-milestones), unchanged. Practice: what stopped the friends is fixed |
| **All the time: look after it** | Dependency updates and checks | Corrections, with print kept in step | Recheck topics that date quickly. Mark or withdraw what nobody can check. | Corrections | What is published still works |

**The trials and the first story do not wait for each other.** Closing Phase 1 and freezing the design still need Volume I's own five conditions, confirmed with the author. A live story does not count towards them.

**One section grows at a time.** While one section gets new content, the other two get corrections only. The author chooses which comes next.

**What the third section needs from the author before stage 3:** the first story's title, original language and length, whether it belongs to the world of the books, its licence, and where the manuscript is kept. This repository is public, so no fiction manuscript goes into it before the licence is decided.

Practice levels above the current checklist, a learner skill and a reader app stay further off. They wait for signs that readers need them. The [current holds](#current-holds) and the [frozen list](#frozen-and-what-would-thaw-it) still apply. Ideas for each section are under [ideas borrowed from other apps](#borrowed-ideas).

## Order of work · rules for every role and AI

**Version 1 means Volume I is settled and its design is no longer changing.** The author’s [11 December decision](decisions/pdr-005-project-purpose.md#personal-project--11-december-2026) supersedes the earlier plan to promote the books later.

1. **Do not start a later phase's work until the current phase's completion criteria are met.** There are three exceptions:
   - fixing bugs;
   - noting raw material for the guide (PR links, rework, rejected options), but not drafting its prose;
   - an exception the author explicitly approves.
2. **A new idea outside the current phase goes into the backlog** in the [task queue](tasks/README.md). It is not designed or built.
3. **Keep the books and website a personal interest project.** Since 2 January 2027 the author [shares it one step at a time](decisions/pdr-005-project-purpose.md#sharing--2-january-2027) and changes it as readers respond. No growth targets. Reader trials, corrections and ordinary links to share a passage remain welcome.
4. **The design freezes when Phase 1 ends.** After that, a major change to typography, colour or layout needs a decision record that the author approves.
5. **If it is unclear which phase something belongs to, ask the author.**

**15 December exception.** The author brought forward the update log, passage sharing, Volume I glossary and routes, cross-book search, the figure pilot and accepted motion work. The narrower [current scope](#now) takes precedence over earlier schedules. The [freeze conditions](#frozen-and-what-would-thaw-it) still apply.

**24 December direction · superseded where it conflicts with 27 December below.** The author made practice a current direction of the project, beside the books. It no longer waits for Phase 3. Closing Phase 1 still comes first when the two compete for time. Work on one group of topics at a time, and finish and test it before starting the next.

**27 December direction.** The author has paused new practice content and asked for the project to support separate sections first. The [proposed order for three sections](#big-picture) replaces the 24 December direction where they conflict: practice content no longer grows beside the books by default. Closing Phase 1 and the holds still apply.

## Now

**27 December 2026.** Work follows stage 1 of the [proposed order for three sections](#big-picture): finish the new home page and addresses, have them reviewed independently, then ask the author about release. On 28 December the [three-section design](#big-picture) was accepted and built; its review comes next. The entries below are the earlier record.

**Phase 1 remains open.** [#89](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/89) brought the guide and Volume II betas to the V4 reader. Each edition has its own reading position and bookmarks. [#92](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/92) added cross-book search within a language, the revision log, tablet controls, passage links and the Chapter 24 figure. The later #97, #99 and #100 changes are on main, as is the #101 document retirement. [#115](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/115) moved the repository and Pages to `now-that-ai-is-here`. Preserve earlier reader storage keys and the old prefix lookup.

**21 December 2026 · author priorities.** Work in this order. Do not add features before real reader feedback.

1. The first two releases passed public checks. The [first](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/50656292541) included #113, #114 and #116. The [second](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/50658705019) added the guide drafts, both Volume II proofs and search and 404 fixes (#118). The [22 December Pages release](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/51070971912) served `418caea` (#143). Verify the live revision separately from the [T-010 follow-up](tasks/T-010-v4-reader.md#handoff).
2. Walk the site again on a physical iPhone, using the current [live revision](https://haixin-zhang.github.io/now-that-ai-is-here/release.json). The author invites three to five readers. Separate [T-013](audience/reader-trial-plan.md) Volume I retellings from T-022 feedback by book, piece and language. The bilingual [#78 excerpt](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/78) cannot establish full-reader acceptance. Record device, language and untested journeys. Keep [WebKit checks](engineering.md) local, new checks at zero retries and report data loss or unreadable pages immediately.
3. Complete [document consolidation](#document-consolidation) in reviewed batches. Confirm all five Phase 1 conditions with the author before freezing V4 and V4.1.

**22 December · shipped through [#143](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/143).** [#122](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/122) and [#123](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/123) clarified draft labels, navigation and chapter endings. [#132](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/132) restored footer landmarks and directory returns. [#137](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/137) and [#141](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/141) improved header contrast, aligned share cards and fixed Back after a broken heading link. [#138](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/138) added English and Chinese RSS feeds. [#139](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/139) separated book and project credits and [#140](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/140) updated the Volume II PDF credits. [#143](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/143) kept the next-chapter control visible through scroll bounce.

**Testing and release changes.** [#144](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/144) added a regression test for Back from a chapter URL without a fragment ([push CI](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/51080096341)). [#142](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/142) split browser checks into tiers and changed manual releases to reuse the tested Pages archive ([push CI](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/51081839893)). Both runs passed. Public releases since 23 December use the new path.

**23–25 December · live as [`1710ba5`](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/51798318931).**

- **Text:** Volume I Chapters 5, 44–46 and 48 were revised in both languages ([#150](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/150)).
- **Pages:** The entry pages, header and footer follow the accepted Figma frames ([#159](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/159)). The Chinese [practice section](#practice-section) opened ([#160](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/160), [#166](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/166)). Later additions include the sign-up project, the basics and an AI Engineer checklist ([#175](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/175)), and topics on TypeScript ([#180](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/180)), Node, npm and build tools ([#181](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/181)) and React ([#183](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/183)). Undo commands, practice folders and billing checks are safer to follow ([#184](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/184)).
- **Reading places:** Returning to the shelf and to a saved position is more reliable ([#169](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/169), [#173](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/173), [#180](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/180)).
- **Code:** Styles moved into Panda recipes ([#154](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/154), [#156](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/156)). Controls and dialogs are shared ([#162](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/162), [#164](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/164), [#165](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/165), [#182](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/182)). The [code standards](engineering.md#code-standards) are written down and checked ([#176](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/176)).

Codex checked the `1710ba5` release separately on 25 December. It opened six of the 43 new practice pages and confirmed only that they can be read. It did not follow the tutorials.

The author walked the site on a physical iPhone on 23 December and found no problems, on revision `ab638ad`. Much has changed since, so a walk of the current site, the reader trial and phase sign-off remain open.

<a name="t-022-transfer"></a>

**T-022 backlog · author decision.** The closed draft [#71](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/71) proposed a fictional transfer comparison within Chapter 26. Keep enrolment central. A timeout limits the wait. The outcome may still be unknown. Check the original operation before retrying. Distinguish confirmed failure from uncertainty and a retry from a second intended transfer. No manuscript change is approved.

### Current holds

These decisions override earlier plans and local experiments. Retain the paused prototypes locally without maintenance or distribution.

- Offline bookshelves, EPUB and standalone HTML editions, reading-record backup, import and export remain paused until the author explicitly reopens them. Existing PDF downloads stay available.
- On 21 December 2026 the author lifted the hold on the guide’s incident chapter, fishing chapter and coda. “指南三篇用现有试写稿今晚上线，标‘初稿 · 作者修订中’，我以后再改。” Publish these drafts in their existing positions with the label “初稿 · 作者修订中”. No extra chapter is approved.
- No prices, sales interfaces or promotional campaigns. A commercial proposal needs a separate author decision.

Keep the studio, extra routes, behind-the-scenes pages, experiments, edition comparison and bundled downloads out of this release. U4 remains a design study and U6 awaits the author's feedback review. Covers stay unchanged.

## Phase 1 · Volume I v1: the book settles and the design stops changing

**Original scope.** Use the [queue](tasks/README.md) for current assignments. Earlier milestones describe review gates, not permission to resume a task.

- T-006 covers titles and public pages. T-007 covers the revised preface, trimmed Part 8 chapter, retitled closing, part openers and book map.
- [T-011](tasks/T-011-volume-one-flagship-revision.md#review) uses the accepted Part 2 and Part 4 calibration pieces. On 28 November, F4 r1 received Fix and recheck and F5 r1 received Pass with follow-ups. The plans predate these verdicts. Running the [paper-traced PostgreSQL example](tasks/T-012-postgresql-example.md) requires separate approval. Deepen Part 8, where the book most directly addresses its title.
- T-010 covers single-column typography, chapter openings and endings, mobile controls, text settings, figures, tables, code, part openings, the map, version labels and GitHub issue reporting. The original 12 [motion studies](design/v4/motion.md) preserve [V4's look](decisions/pdr-012-v4-motion.md). Cover and next-chapter transitions depend on technical review.
- Invite three to five target readers to assess the writing once the author starts the trial.

### Document consolidation

[T-015](tasks/T-015-consolidate-history.md) absorbs T-004. The author’s 21 December order supersedes the earlier milestone schedule. The [working rules](../AGENTS.md) and priorities (#117), engineering and reprint tools (#119), PRD (#120) and first [ten-file inventory](tasks/T-015-consolidate-history.md#ten-retired-workflow-documents) (#121) have landed. #134 migrated the links and [#135](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/135) removed those ten files with the author’s approval. [#131](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/131) kept evidence requirements in the task template and [#136](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/136) recorded the retirement. The remaining batches are open. Resolve live dependencies before proposing further removals. Preserve writing sources, active design references, task records and historical verdicts. T-002 workspace decisions never authorise document deletion.

For each topic, inventory at most 25 old files per PR. Allow only one open PR per main document. Record each source section and revision, what still applies, where it moved and what was superseded. The Tech Lead checks every transfer and Direction reviews each stage. After the approved migration merges, recount references and users on the new main. Present the exact paths and preserved revisions together. Wait for separate author approval before removing anything.

### Phase 1 milestones

The author asked for these on 1 December, and changed how they are checked on 2 December. **Stages say what the direction group checks. Work does not stop at each stage.** It follows the [working rhythm](../AGENTS.md): the Tech Lead reviews each step and the work continues. At the end of each segment, the direction group checks every stage the segment completed. A stage marked **Stop** waits for that check, and for any author step shown, before the work that depends on it starts. No reply is not a pass. A pass does not approve a push, pull request, merge or publication. If the same blocking problem returns after two fixes, find the cause before continuing. If the direction group is out of allowance, safety checks and checks that other work is waiting for come first.

**M1 · Retired Bridge route (historical only)**

Use the [official Figma connection](design/v4/figma-plan.md#current-route). The original Bridge stays off. Retirement grants no permission to recover, unlock or delete. Retain the M2 design gates.

- **1.1** Historical prototype and sample inputs retained as evidence only.

**M2 · V4 is drawn in Figma** ([drawing checks](design/v4/figma-plan.md#early-checks))
- **2.1** The five sample frames, drawn one after another. The Tech Lead compares each one with V4.
- **2.2** A rough framework for every section, batches 1 to 7. The direction group checks the samples and framework together.
- **2.3** Details and the motion boards, section by section. The Tech Lead checks each section, and the direction group checks at the end of the segment.
- **2.4** All screens and motion boards. **Stop: the author accepts V4 in Figma.**

**M3 · The revised writing is ready**
- **3.1** F4's figures and F5's figures, checked separately.
- **3.2** The evidence for F5's timing, before its text changes.
- **3.3** The outline and opening scene of each new piece or case, once the author has approved writing it.
- **3.4** Each full draft. Any audience panel follows, then **the author's voice pass**.

**M4 · The site is ready for the new content**
- **4.1** T-006. **Stop** before it is merged.
- **4.2** T-016's approach, before any code.
- **4.3** T-016. **Stop** before it is merged. Its image part may be checked later.
- **4.4** Each T-007 content change. **Stop** before it is merged.

**M5 · The V4 reader is built**
- **5.1** The technical check of motion effects 2, 7 and 9, before slice 3.
- **5.2** The first working screen of T-010 slices 1, 5 and 6: the chapter, the sheet and the home page with its cover.
- **5.3** Each finished T-010 slice. **Stop** before it is merged.

**M6 · Old work is tidied**
- **6.1** T-002's list. **Stop: the author decides from the exact list.**
- **6.2** Each T-015 batch, at the three steps in its brief. **Stop: the author approves each exact deletion list.**

**M7 · Phase 1 is ready to close**
- **7.1** The live version and its main reader journeys. **Stop: the author decides whether to start the reader trial.**
- **7.2** Evidence for every condition below. **Stop: the author decides whether to close the phase.**

Use the [current migration order](#document-consolidation) for T-015. The milestone numbers remain review references.

**Done when:**

- The old project documents have been moved into their four homes, and the T-015 batches are finished.
- The framework is fixed, the five flagship pieces have passed review, and Part 8 is deepened.
- The V4 core interface is live and frozen.
- The reader trial is recorded.
- Other pieces carry honest status labels. They do not all need rewriting.

## Phase 2 · The guide and Volume II

- **The guide.** Base the three working methods on actual project records. Keep hypothetical comparisons explicit and follow the [draft release decision](#current-holds).
- **The Volume II serial and the guide** use the Volume I reader. Each search result belongs to one book and language. Preserve that identity when grouping results across books.
- **The remaining Volume I revision batches** as ongoing maintenance: Parts 6 and 7, then Part 3's permission chapter, then Parts 2, 4 and 5 ([revision plan](../book/planning/volume-one-revision-plan.md#revision-order-after-the-flagship-pieces)).
- **Print maintenance.** Retain the first edition. Review each revised PDF alongside its source chapters and publish only after separate approval.

## Phase 3 · Reader support and further editions

Choose later work by what readers need. Examples include English adaptations of the guide and a catalogue of the works.

- **Reader features.** Follow the [current priorities](#now) first. Other chapter transitions remain deferred under [PDR-012](decisions/pdr-012-v4-motion.md). A 3D shelf needs separate approval.
- **Later features and formats** ([PDR-009](decisions/pdr-009-reader-feature-triage.md)):
  - Email subscription and email feedback.
  - Update feed beyond the on-site revision log — shipped in English and Chinese (#138).
  - Further English adaptations.
  - Collecting Volume II into a book.
  - EPUB editions, subject to [current holds](#current-holds).

<a name="practice-section"></a>

## Practice section · 动手做

**Status, 24 December 2026.** On 24 December the author approved starting before Phase 3, so that friends can try the section on the real site. The author then accepted the Chinese screens on Figma page 17 and approved the site code. [PR #160](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/160) merged and went live the same day as `eb32937`. The author asked for release first, so there was no independent review. [PR #166](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/166) followed that evening and is live as `c87c554`. A separate session of the same AI tool reviewed it: Pass with follow-ups. [PR #168](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/168) fixed those follow-ups, and [PR #170](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/170) made prompt versions distinct. Both were reviewed the same way, and #170 is live as `f1aa9b5`. That night the author made the section a [current direction](#big-picture). The English edition and the link from Chapter 26 are not done.

**In this repository.** Prompt sources are in `book/practice/zh`, the checklists are in `site/content/practice-catalogue.json` and the pages are under `/zh/practice/`. To add a topic, list it in the checklists and write one prompt file named after its ID. The page, links and styles follow from those two.

**Who it is for.** The author reports that the first readers are mostly new graduates, job seekers and junior engineers, mainly in Australia. They want the basics. The section lets them do for themselves what the books describe.

**Decided by the author** (in chat, 23 December 2026)

- Provide checklists and prompts, not courses. The reader copies one prompt into their own AI, which does the explaining. The site has no accounts, uploads, grading or hosted chat.
- Organise by direction, then technology, then small topics. Each topic covers one thing and aims to take under an hour (untested). Full stack is a checklist drawn from the directions. Every technology and checklist opens with a big-picture prompt and a short route map.
- Start with the basics. The main line is TypeScript and React, Node.js, Python with FastAPI, Postgres and AWS. The checklist also covers AI applications, Docker, CI/CD, MongoDB and Redis. EKS is explained as a concept only. .NET, Azure, job search and the levels above basics come later. Job search and .NET were written on 1 January 2027. Azure gets no list of its own: the .NET topics explain it where it comes up, and the cloud practice stays on AWS.
- Recommend a paid Claude or ChatGPT plan, a thinking model at medium effort and web search. A free plan can be tried and may run out. Name no model versions.
- Before any AWS or AI API practice, say that readers open their own account, may be charged, must clean up afterwards and pay for anything they leave running.
- Let the reader's AI explain in its own words. Since 29 December the site explains the subject first, in a text of its own; the AI then checks and practises it with the reader. Do not copy or quote teaching material. Official documentation is there for checking.
- Write in Chinese first. The English edition is entirely in English and adapted, not translated word for word.
- Keep the V4 look. Readers enter from the top navigation, one panel on the home page, one row at the end of matching chapters and one footer link. The English header and footer leave the entry out until English checklists exist.
- **Topic page, changed on 29 December:** the site's own text comes first, then one dark panel, 换你动手, with the steps and the copy button, then help and a self-check. See [text and tags](#practice-text-and-tags). A contents list sits beside the page on wide screens and folds away on phones. Progress stays on the device.
- This section is separate from the AI question cards and quizzes in the [frozen list](#frozen-and-what-would-thaw-it). Those stay frozen.

<a name="practice-text-and-tags"></a>

**Text and tags of a topic, accepted by the author on 28 and 29 December 2026.**

Every topic carries two tags. They answer different questions, so 先做 · 中级 is normal.

| Difficulty | What the reader can already do | What the topic asks |
| --- | --- | --- |
| 初级 | Follow written steps | One file or one command, and the result or error shows at once |
| 中级 | Has made something small alone | Two parts, time or state to keep in mind, or a wrong result without an error |
| 高级 | Has looked after something others use | A choice between two workable ways, with a cost to name. Early senior at most. |

| Recommendation | When |
| --- | --- |
| 先做 | Version 1 of the sign-up project uses it, or most of its list needs it, or it must be known before touching money, secrets or other people's data |
| 常用 | Met about once a week in a junior job in that area |
| 以后再看 | Can wait until the reader meets it |

Judge the recommendation inside one list. In a contents list only 先做 shows, as a ring round the number. Every 先做 names its reason: the step of version 1 that uses it, the topics that need it, or the harm it prevents. Common use alone makes a topic 常用. The author accepted the tags and what they mean, not each of the 317 estimates. In a blind check of 40 titles on 29 December, Codex and the first estimate differed on 8 difficulties and 16 recommendations. Do not offer sorting by level until a level has at least 24 written topics in at least four lists.

How to write the text:

- Open on a small moment the reader knows, then say what goes wrong without this, what it is, one worked example, the common mistakes and where they will meet it next.
- Explain everything the topic promises under 学完能做到. Use other numbers and names than the prompt. Where the text gives away a check in the prompt, change the check so that the reader proves it with their own output.
- Every block that can be copied runs as it stands, or says what it continues. Run it and paste the real output. Take facts from official documentation, and date any number that will age.
- Use headings that say something. No summary, no moral. A subject that is often misunderstood gets about 1,100 to 1,600 characters without code. A single command, a menu or a setup step gets a short note or none.
- Keep it out of the prompt: it is stored in the topic's file under `## 讲解` and cut off before the prompt is assembled. A page without it must look complete.
- Reading is never the only way in. A link at the top leads to the work, its cost and what it needs.
- When the page and the AI disagree, neither wins by default: check the version and the official page. A prompt gets this line the next time it changes for another reason.
- Write the 25 topics of the sign-up project's version 1 first, and show the author the first ten. Whoever updates a prompt updates its text.

**Drafted so far.** The checklist has 317 topics in 37 groups, plus seven goal checklists. 232 topics have their own prompt, all of them live. All eight AI groups are complete: model basics, prompting, calling models, Amazon Bedrock, RAG and agents, evaluation, agents in production and AI coding tools. So are eighteen basics groups: the terminal, learning with AI, JavaScript, TypeScript, Node with npm and build tools, Node.js with Express, React, React project tools, design systems, frontend testing, debugging, Git, web and HTTP, ways of working, HTML, CSS, browser and DOM, and accessibility, plus the sign-up project's own topic. AWS has one topic here. Its other topics are written on another branch and held for corrections. Its steps have never run on a real account. SQL has one topic. Five older prompts each cover a whole group. Now that those groups have all their small topics, the old pages still open but no page sends new readers there. The sign-up project's HTML, CSS, form and page-script topics share one `course-signup` folder. Its JavaScript and debugging topics use small separate files, then lead back to the page. Of the 44 big-picture prompts (37 groups and seven goal checklists), 28 are written.

**Released in #166.** On 24 December the author accepted three more Chinese screens on Figma page 17, sections 09 to 12: a new practice index, the sign-up project and a how-to-use page. The project puts 25 topics from several checklists in one order. 15 were written at that release. A topic opened from the project keeps the project's contents, position and next topic. Its canonical address stays under its checklist. Self-check ticks now follow the wording of a goal instead of its position, so ticks saved by the first release do not carry over.

**Written and released on 25 December** ([#175](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/175), small fixes in [#177](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/177)). The author asked for all the necessary prompts. 43 topics were added: the ten that completed version one of the sign-up project, and 33 that completed the basics. Their starter code and the finished version of each coding step were run in Node, a shell and Chromium on a Mac. On 25 December Codex read all 25 sign-up topics in order, including these ten, and did most of them in one folder, stopping before GitHub pushes and system installs; no real learner has tried any of the 43 yet.

**AI engineering first** (the author's decision, 25 December 2026). The author is learning it and will try these prompts personally. A new AI Engineer checklist joins model basics, prompting, calling models, Amazon Bedrock, RAG and agents, evaluation, agents in production and AI coding tools. It has 57 topics. One was already live, and the other 56 were added on 25 December and released the same day in [#175](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/175). Coding exercises that call a model use a local fake first. Their real calls, and every AWS step, are untested. The author's own trial comes next. Agents in production is ordered by the problem to solve. Each topic practises one tool and names what could replace it. On 26 December separate Claude agents finished reading all 57 topics in full. They found no blocking faults and about 20 that needed fixing, since corrected. Coding steps ran on a Mac; AWS, model APIs and the coding tools were only compared with official pages. The same AI tool wrote the topics, so the review was not fully independent.

**TypeScript, written and released on 25 December.** 13 topics share one `ts-signup` folder and join the big picture that was already live. The starter code and the finished version of each main step were checked with TypeScript 7.0 and run in Node on a Mac. The starters gave the same messages in TypeScript 6.0. On 26 December Codex installed the current release from npm and completed the first topic. A second Claude session reviewed all 13 before release and ran every starter and finished step with TypeScript 6.0; no learner has followed them yet.

**Node, npm and build tools, written and released on 25 December.** 14 topics join the big picture that was already live. npm's own behaviour (lock files, version ranges, conflicts, warnings) was checked on a Mac with npm 11 against a small local registry of stand-in packages. Security reports used real registry data without downloading the packages. Vite, ESLint, Prettier and pnpm ran from copies already on the computer, slightly older than the current ones. A separate Claude agent reviewed all 14 before release and found one mistake that stopped Windows learners, since corrected. On 26 December Codex installed the real packages from npm for the ESLint and Prettier topic and completed it. Installing a version manager and Windows have not been tried, and no AI or learner has followed the other prompts.

**React, written and released on 25 December.** 29 topics share one `react-signup` project and join the big picture that was already live. The starting code, and the finished code for most steps, ran in Chromium with React 19.3.1 and Vite 8.4.3 on a Mac, and showed the faults the prompts describe. The TypeScript steps were checked with TypeScript 7.0 and 6.0. On 26 December Codex ran the project command with the real packages from npm and completed three topics: the first component, components in TypeScript, and re-renders with React Compiler. The linter in the starter project and the React Developer Tools extension were written from the official pages and have not been run. Separate Claude agents reviewed all 29 before release. They corrected how often a print appears, a file rename that hid the next topic's code, and steps that needed a page refresh first. Windows has not been tried, and no AI or learner has followed the other prompts.

**React project tools, written on 25 December and released on 26 December** ([#188](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/188), `693489d0`). Five topics cover routes, state in the URL, form validation, TanStack Query, and the submitting, success and failure screens. They continue in the `react-signup` project and follow the wording corrected in the React review. The starting and finished code ran in Chromium on a Mac. TanStack Query was 5.104.4, a copy already on the computer and slightly older than the current one. React Router was 8.5.5, the current release, downloaded into a temporary folder for this test. Windows and a learner have not been tried.

**Design systems and frontend testing, written and released on 26 December** ([#188](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/188), `693489d0`). Nine design system topics cover what a design system is, tokens, semantic tokens with dark mode, a button, component props, compound components, Storybook, unstyled components, and matching Figma with code. Five testing topics cover what a test proves, Vitest, Testing Library, a faked API and one Playwright journey. All continue in the `react-signup` project. The design starting code ran in Chromium on a Mac, and so did the finished code of eight of the nine topics. With the author's approval, the tools were then downloaded into a temporary folder and the written steps followed in a new project on Node 24.14.1. Storybook 11.1.0, Base UI 1.10.0 and Vitest 5.1.2 behaved as the corrected pages say. That run changed the Storybook setup answers, its accessibility exercise, the menu alignment and the Node advice. npm chose jsdom 29.1.1 there, because jsdom 31 needs a newer Node. The Playwright journey ran on 1.65.1, and its own setup command has not been run. Windows and a learner have not been tried. Node.js with Express comes next.

**Independent check of these 19 topics, 26 December.** Codex read all 19 against the official pages, ran some of the starting code, and simulated a teacher for three of them with two models. It found that the pretend server in the TanStack Query topic let two quick clicks leave -1 place, and five smaller faults. All six were corrected, and the corrected sign-up steps ran in Chromium. A re-check led to two later corrections: what the message means after two quick clicks, and a separate port for the Playwright journey, which stops with an error if the port is taken. This is not evidence from real learners.

**Node.js with Express, and one SQL topic, written on 27 December. They go out with the next release.** All 15 Node.js and Express topics and their overview are written, and one of the 12 SQL topics, installing Postgres. They set the shared folders `signup-api` and `signup-db`. The starting code and the finished code of every step in the Node topics ran on a Mac with Node 24.14.1, Express 5.3.0, Zod 4.6.7 and TypeScript 6.0.3, from copies already on the computer. Installing the packages from npm has not been run. The Postgres topic's Mac commands and error messages ran against Postgres 19.0 from a temporary folder. The app's own windows, the Windows installer and the Docker fallback were compared with official pages only. The other 11 SQL topics are not written. SQL is paused after this one, and restarts only when readers need it and someone can keep it up to date. Windows and a learner have not been tried.

**Tested so far.** Simulated learners tried the first 12 topic prompts and a few of the later ones and found faults. They are not reader evidence, and most runs stopped partway. On 24 December Codex played both teacher and learner in one conversation for the first seven topics, five others and the skill draft. It found wording faults, since corrected, but it could already see the answers, so it does not show how an AI behaves with a real learner. A simulated reader test on 25 December led to fixes in eleven texts; it is not evidence from real readers. On 26 December Codex completed five topics with real npm packages on a Mac (Node 24, npm 11), as noted above. It also ran the first step of three topics with a separate AI as teacher and as learner, and carried on in a new chat. One teacher explained a wrong answer before waiting for a reply. This was a simulation, not reader evidence.

A second pass the same day used a copy of Codex's install. Typing three letters added six list logs without React Compiler and none with it, in Chromium. ESLint step 3 was run again with 10.17.0. All 13 TypeScript starters gave the same messages in 7.1.2 as in 6.0.3. The shared rules now handle a wrong answer in three turns and say what counts as seeing a result. The progress card separates passed, claimed and stuck steps, and the pages of 89 topics show which shared folder to use. Two Claude models then played the teacher in 15 scripted situations each. The larger one handled all of them. The small one sometimes skipped asking for the current file or gave away a line. This too is simulation. These changes went live on 26 December ([#189](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/189), released with `693489d0`). Still open: what to do when the hints and the second example both fail, and the JavaScript checklist topics outside the project, which do not name their folder.

The 27 big-picture prompts have no test record. Also untested: real learners, a separate AI for each side in most of the newest topics, free plans, Gemini, Grok, Windows, a real GitHub push, pull request and Pages site, and real AWS and AI API accounts.

**Proposed, not decided**

- End each stage with a prompt that combines its topics into one piece of the course sign-up project.
- Alternate frontend and backend in the full-stack checklist, starting with one thin path from page to database.
- Add two topics: uploading files and a week in a Scrum team.
- Offer a starting point for readers who have not chosen a direction.

**Learner skill** (the author asked for it on 24 December 2026; draft only)

- One installable skill, `hands-on-practice`, for Claude and Codex. The learner gives a clue, such as a complaint, a command or an error message, and the skill opens the matching topic. It also keeps a progress note so that a new conversation can continue.
- Copy and paste stays the main way in. It needs no installation and works with other AIs.
- The skill is generated from the same prompt files as the site. Nobody edits the skill's copy by hand.
- The draft holds 45 prompts. Its format and links are checked. It has not been installed or tried with an AI, and it is neither in the repository nor published.
- Next: test it, move the generator into the repository, then choose how readers download it. Possible additions are redoing one small piece without AI a week later, interview follow-up questions and a short project summary.

**Is a prompt any good?** (proposed)

1. **Scripts** check format, links and the commands and code in a topic.
2. **A fixed simulated run** covers six topics: first commit, undoing a change, headings and links, fetching data, GitHub Pages and the first AI API call. One AI teaches from the prompt and a separate one plays the learner, who asks for the answer, gives a wrong answer, goes off topic and continues in a new conversation. The skill adds eight clues that should each lead to a known topic.
   - Any of these fails the prompt: giving the whole answer, saying "correct" without seeing a result, revealing notes meant only for the AI, or making something public or paid without its check.
   - Compare the rest with the previous run: missed essential points, skipped steps, reply length and whether a new conversation picks up the right step. Run each case twice, because answers vary. Record the AI, plan, effort and prompt version.
3. **Real learners** decide. Ask whether they finished, where they got stuck, how long it took and whether they could redo the key piece a week later without AI. The first two layers only find faults.

**Upkeep as AI and tools change** (proposed)

- **Keep what lasts apart from what changes.** The order of topics, what counts as done and the essential points change slowly. Shared teaching rules live in one file. Product names and settings stay in as few places as possible, with no model versions.
- **Recheck by speed of change.** AWS, AI APIs, installers, GitHub settings and the skill's own install steps: every three months. HTML, JavaScript and everyday Git: once a year or when a reader reports a fault. Each prompt already carries the date it was checked. A script should list the overdue ones.
- **Repeat the fixed run** when the shared rules change, when Claude or Codex changes its main model, and before releasing a new group of topics.
- **Remove rules too.** When a newer model behaves well without a rule, test without it and delete it. Prompts should get shorter over time.
- **Let AI find and draft, not publish.** It checks links and official pages, runs the cases and proposes edits. Someone other than the writer checks them, and the author approves the release.
- **Trace every report.** Feedback names the prompt version, so a fault can be matched to its text. The version is the topic, the date it was checked and a mark that changes with the text. An installed skill does not update itself, so it must show its version and where to get the current one.
- **Keep the number maintainable.** Finish and maintain the first path before writing the rest of the 317 topics. Mark a topic as out of date or withdraw it when nobody can check it.

**Next, in order**

1. The Chinese pages are released. A second Claude session reviewed [#166](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/166), [#168](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/168) and [#170](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/170). No other AI tool has reviewed them, so these reviews are not fully independent. #168 fixed the two small follow-ups from #166: topic 6 now has readers replace a practice email before the first push, and the home page, the index and the project page name the same next topic.
2. A few friends of the author try the first seven topics, about three hours by estimate, or two or three Git topics. Their feedback does not replace the Volume I reading feedback from three to five readers that [Phase 1](#now) needs.
3. **Stop:** the author reads the feedback and settles the four proposals above.
4. When a group is needed and someone can keep it up to date, finish and test one group of Chinese topics at a time, then adapt that group into English. Draw the English screens in Figma before building them.

**Still open**

- Split the drafted Chapter 26 exercise on timeouts and retries, which is too long for one topic. Until then no chapter ends with a practice link.
- Choose which chapters link to which topics.
- The local catalogue stars the subjects the author has worked with. Before release, check the others more closely against official documentation or ask someone with that experience to read them.

<a name="borrowed-ideas"></a>

## Ideas borrowed from other apps

**Proposed, not decided.** These come from two earlier surveys: 47 ideas from public pages of learning sites (24 December 2026) and a review of the Dedao website and phone app (25 December), plus a first look at fiction sites on 27 December. Items marked † are from general knowledge and were not checked. An idea here is not approved work. New screens still start in Figma.

| Section | Already on the site | Next, once friends have tried it | Later | Far off |
| --- | --- | --- | --- | --- |
| **Practice** | Continue where you stopped, one suggested next topic, a time estimate, who it suits and what you end up with (Dedao). One project that grows from topic to topic (CodeCrafters), with links to the chapters it follows. Advice to redo a small piece without AI a week later (Duolingo). | Two or three questions that suggest a starting point (Brilliant). Link single topics and chapters both ways. The two Dedao items in the [backlog](tasks/README.md#backlog): progress within a stage, and a look back at what you made. | “Fix it”: a broken sign-up system and one user complaint (SadServers, Google SRE exercises). “Choose it”: a trade-off with a client, a budget and a deadline (Architectural Katas). Explain your project in English (interviewing.io, Forage). An installable skill that asks where you are stuck. | A wall of finished work, learning together, a December series of small faults (Advent of Code) |
| **Books** | Saved places, bookmarks, search and a reading time for each chapter | Links from a chapter to its practice topic | A short audio version of a chapter (Dedao), [frozen for now](#frozen-and-what-would-thaw-it) | A reader app |
| **随便写** | Nothing yet | Word count, reading time and one-page reading (Standard Ebooks). Translator and first-publication credits (Clarkesworld). Reading by chapter or all at once, with a translation linked to its original (AO3). A quiet page whose controls appear on a tap (WeRead†, Apple Books†). | A bookshelf by length once there are three or four works | — |

**Not planned:** paid membership, points, badges, streaks, leaderboards and certificates. Accounts, a community and AI chat on the site conflict with current decisions and need a new one from the author. Never show progress against the whole checklist: a beginner would only see how much is left.

## Frozen, and what would thaw it

| Item | Thaw condition |
| --- | --- |
| Web print-edition viewer (facing pages, page turns) | Readers repeatedly ask to read the typeset layout on the web; the PDF link remains |
| Reader app | Repeated requests reveal a need the web and PDF cannot meet. Preserve safe areas, touch targets, keyboard access and replaceable local storage. |
| Listening chapter (script exists) | A voice cleared for distribution and an end-to-end listening review |
| Explanatory video and three-card short reads | Posts or readers show a passage that needs motion |
| Topic filters | Enough reviewed chapters and readers asking to browse by question |
| End-of-chapter pull and swipe gestures | Real-device reading shows a need the visible next-chapter control does not meet |
| More AI question cards, side-by-side bilingual reading, a concept map, quizzes | Observed reader requests |
| A 热门 (popular) list and reader ratings for the 随便写 shelf | Set aside by the author on 28 December 2026 until the site has traffic. Since 1 January 2027 there is one exception: a 热门 mark the author gives a book by hand. A list needs a way to count visits, and ratings need somewhere to store them and a guard against abuse. Both need a privacy plan and the author's approval of any service or cost. Until then the shelf suggests similar books and never calls one popular. |
| Accounts and sync, hosted AI chat, comments | Paused by the author on 28 November; reconsider only with a clear reader need and a privacy plan |

**Stopped:**

- the live code sandbox;
- the project's own measurement collector (any future usability measurement needs separate author approval);
- six accent colours, replaced by three accents and four paper tones ([PDR-009](decisions/pdr-009-reader-feature-triage.md));
- fixed tool modes, replaced by assignments by role ([PDR-008](decisions/pdr-008-roles-and-modes.md)).

## Signals to observe

Record what readers could explain afterwards, which example helped and where they got stuck. A reader who found the answer more easily elsewhere can help us identify a passage to rewrite.

## Waiting on the author

- Review the combined Figma design and confirm release actions separately. The author writes the homepage line.
- Choose trial readers and timing, and decide whether to reopen any [held work](#current-holds).
- After friends have tried the [practice section](#practice-section), settle its four proposals.
- Settle the three [open points of the three sections](#big-picture): shelf licence, the wording for a missing chapter, and search suggestions.
- Choose the domain and when to move ([author's list](#author-list)).
