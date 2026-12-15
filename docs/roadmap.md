# Roadmap

Updated 15 December 2026 (Australia/Perth). This page sets the order of work and the conditions for changing it. Decisions live in the [decision records](decisions/README.md); individual tasks live in the [task queue](tasks/README.md). The roadmap used until 27 November, including Delivery Milestones 1–6, is [archived unchanged](archive/roadmap-2026-11-27.md).

## Why the project exists

AI now does the work and it runs, but the person who asked often cannot say what it did. These books follow that gap, each in its own register:

- Volume I covers the system behind AI-built software.
- The guide covers working with AI to make things.
- Volume II covers everyday life with AI.

All three keep the same light, story-like voice. The project is the author's personal writing project, maintained over the long term ([PDR-005](decisions/pdr-005-project-purpose.md), [PDR-007](decisions/pdr-007-titles-and-positioning.md)).

| Work | Role | Where it stands |
| --- | --- | --- |
| **《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*** | Flagship: the system behind code AI wrote | [Live in English and Chinese](reader-roadmap.md#read-now). The Chinese A5 downloads include the corrected A5-R6 and the first edition. |
| **《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*** | Three ways of building with AI, illustrated by this project | [Chinese beta](https://haixin-zhang.github.io/vibe-coding-then-what/zh/books/production-guide/read/) with a short preface and Chapters 1–17. Two chapters and the coda are marked “写作中”. No English edition. |
| **《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*** | Conversational serial on living with AI | Live beta in [Chinese](https://haixin-zhang.github.io/vibe-coding-then-what/zh/books/everyday-life/read/) and [English](https://haixin-zhang.github.io/vibe-coding-then-what/books/everyday-life/read/) with a preface, 52 essays and an afterword in each language. No PDF included. |

## Order of work · rules for every role and AI

**Version 1 means Volume I is settled and its design is no longer changing.** The author’s [11 December decision](decisions/pdr-005-project-purpose.md#personal-project--11-december-2026) supersedes the earlier plan to promote the books later.

1. **Do not start a later phase's work until the current phase's completion criteria are met.** There are three exceptions:
   - fixing bugs;
   - noting raw material for the guide (PR links, rework, rejected options), but not drafting its prose;
   - an exception the author explicitly approves.
2. **A new idea outside the current phase goes into the backlog** in the [task queue](tasks/README.md). It is not designed or built.
3. **Keep the books and website a personal interest project.** No marketing, outreach campaigns or growth targets. Reader trials, corrections and ordinary links to share a passage remain welcome.
4. **The design freezes when Phase 1 ends.** After that, a major change to typography, colour or layout needs a decision record that the author approves.
5. **If it is unclear which phase something belongs to, ask the author.**

**Exception approved on 15 December 2026.** The author asked to start six reader improvements before Phase 1 closes. These are the update log, passage links and sharing, Volume I glossary cards and reading routes, cross-book search with ⌘K, the interactive figure pilot and the remaining accepted motion effects. Rules 2–5 still apply. Changes to V4 typography, colours or layout require an approved decision record. The [frozen items](#frozen-and-what-would-thaw-it) keep their existing conditions.

## Now

**Phase 1 is the current phase.** The three books share the V4 reader. [Release #89](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/pull/89) brought the bilingual Volume II beta and the Chinese guide online on 15 December. The [reader roadmap](reader-roadmap.md) lists the editions and both Volume I PDFs, A5-R6 and the 209-page first edition. The author is reading the books again and will send corrections in batches.

The reader has separate reading positions and bookmarks for each book and language, a skip-to-end link and a problem report preview. [Release #92](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/pull/92) added same-language desktop search across books alongside search within a book. It also shipped the revision log, tablet controls, passage links and the Chapter 24 queue figure. Build visual changes from [accepted Figma screens](decisions/pdr-011-figma-first.md) using the official connection. The retired bridge stays off.

**16 December 2026 – 12 January 2027.** The Tech Lead reviews each item as it is ready. Collect one review request per fortnight. When one item needs a decision, continue independent work. Report critical reading or data loss issues immediately. For this plan only, the author has approved branch pushes and draft PRs for listed tasks. CI changes, downloads, installations, spending, deletion, merges and releases still require separate approval. The [task queue](tasks/README.md) records assignments.

| Week (Perth) | Work and decision points |
| --- | --- |
| 16–21 December | Check the released reader, prepare a browser test timing proposal, redirect the first group of historical references, inventory the second group and draft bilingual margin notes for Chapters 14 and 40. |
| 22–28 December | Verify the glossary and route data, heading font subset size (≤150 KB) and theme contrast. Implement B7 and V4.1 typography only after the author accepts their respective designs. Review corrections received. **Checkpoint A, around 28 December**, covers both weeks. Propose a deletion only if the first migration has merged and a fresh reference count supports it. |
| 29 December–4 January | After direction review and author approval, release the approved first batch together. Review dark and paper themes first, then shelf and interaction studies under [PDR-014](decisions/pdr-014-v4-1-refinement.md). Place only approved notes. Redirect and recheck the second group. Reserve any proposed deletions for checkpoint B. |
| 5–12 January | Implement only accepted designs. Group feedback by reading obstacle, effort and finish. A custom domain waits for a name and date from the author. **Checkpoint B, around 11 January**, covers the second batch and next steps. |

General feedback on the three works goes to T-022. Only the agreed Volume I retelling exercise counts towards T-013. The [reader trial](audience/reader-trial-plan.md), [document consolidation](tasks/T-015-consolidate-history.md) and the author's decision to close Phase 1 and freeze V4 remain open.

## Phase 1 · Volume I v1: the book settles and the design stops changing

**Work.**

- **Tidy the documents as the work goes on:** [T-015](tasks/T-015-consolidate-history.md) tidies one group of old documents after each milestone and includes the remaining T-004 work. T-002 settles the old branches and worktrees.
- **Rename** to the new titles (T-006).
- **Admit** the revised preface, the trimmed Part 8 chapter, the retitled closing, the part openers and the whole-book map (T-007).
- **Flagship revisions** ([T-011](tasks/T-011-volume-one-flagship-revision.md#review)). The accepted Part 2 and Part 4 calibration drafts set the standard for the series. The later manuscript drafts had separate reviews on 28 November. F4 r1 received Fix and recheck and F5 r1 received Pass with follow-ups. The plans record the status before those reviews. The [PostgreSQL example](tasks/T-012-postgresql-example.md) was traced on paper. Running it requires separate approval.
- **Deepen Part 8**, the thinnest part and the one closest to the title.
- **Build the V4 reader** (T-010):
  - typography, the single-column skeleton, and chapter openers and ends;
  - the phone bottom sheet, and text settings (size, paper tone, accent);
  - one style guide for figures, tables and code blocks;
  - part openers and the whole-book map;
  - version status labels;
  - reporting a problem through GitHub;
  - the 12 [motion effects](design/v4/motion.md). V4's look does not change ([PDR-012](decisions/pdr-012-v4-motion.md)). Two of them, between the cover and the book and into the next chapter, depend on the Tech Lead's check.
- **A reading with three to five target readers,** to check whether the writing works. This is not promotion.

### Phase 1 milestones

The author asked for these on 1 December, and changed how they are checked on 2 December. **Stages say what the direction group checks. Work does not stop at each stage.** It follows the [working rhythm](../AGENTS.md#working-rhythm): the Tech Lead reviews each step and the work continues. At the end of each segment, the direction group checks every stage the segment completed. A stage marked **Stop** waits for that check, and for any author step shown, before the work that depends on it starts. No reply is not a pass. A pass does not approve a push, pull request, merge or publication. If the same blocking problem returns after two fixes, find the cause before continuing. If the direction group is out of allowance, safety checks and checks that other work is waiting for come first.

**M1 · Retired Bridge route (historical only)**

The original Bridge checkpoints are closed. No remaining stage requires the plugin.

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

**After M1 to M5, tidy the related old documents** with one T-015 batch, and finish with the M6 batch. T-015 gives the dates, limits and steps.

**Done when:**

- The old project documents have been moved into their four homes, and the T-015 batches are finished.
- The framework is fixed, the five flagship pieces have passed review, and Part 8 is deepened.
- The V4 core interface is live and frozen.
- The reader trial is recorded.
- Other pieces carry honest status labels. They do not all need rewriting.

## Phase 2 · The guide and Volume II

- **The guide,** in three stages (T-008 moves its material first). Stage 3 waits until the roles-and-modes workflow has run on real tasks.
- **The Volume II serial and the guide** use the Volume I reader. Each search result belongs to one book and language. Preserve that identity when grouping results across books.
- **The remaining Volume I revision batches** as ongoing maintenance: Parts 6 and 7, then Part 3's permission chapter, then Parts 2, 4 and 5 ([revision plan](../book/planning/volume-one-revision-plan.md#revision-order-after-the-flagship-pieces)).
- **Print maintenance.** Retain the first edition. Review each revised PDF alongside its source chapters and publish only after separate approval.

## Phase 3 · Reader support and further editions

Choose later work by what readers need. Examples include English adaptations of the guide, a catalogue of the works and RSS for readers who want updates.

- **Reader features.** The [four-week plan](#now) brings selected features forward. Other chapter transitions remain deferred under [PDR-012](decisions/pdr-012-v4-motion.md). A 3D shelf needs separate approval.
- **Later features and formats** ([PDR-009](decisions/pdr-009-reader-feature-triage.md)):
  - Email subscription and email feedback.
  - An update feed beyond the on-site revision log, if readers ask for it.
  - Further English adaptations.
  - Collecting Volume II into a book.
  - EPUB editions.

## Frozen, and what would thaw it

| Item | Thaw condition |
| --- | --- |
| Web print-edition viewer (facing pages, page turns) | Readers repeatedly ask to read the typeset layout on the web; the PDF link remains |
| Store app | Returning readers repeatedly ask for something the web and PDF cannot do |
| Listening chapter (script exists) | A voice cleared for distribution and an end-to-end listening review |
| Explanatory video and three-card short reads | Posts or readers show a passage that needs motion |
| Topic filters | Enough reviewed chapters and readers asking to browse by question |
| End-of-chapter pull and swipe gestures | Real-device reading shows a need the visible next-chapter control does not meet |
| More AI question cards, side-by-side bilingual reading, a concept map, record import and export, quizzes | Observed reader requests |
| Accounts and sync, hosted AI chat, comments | Paused by the author on 28 November; reconsider only with a clear reader need and a privacy plan |

**Stopped:**

- the offline bookshelf (the PDF covers offline reading) and the live code sandbox;
- the project's own measurement collector (any future usability measurement needs separate author approval);
- six accent colours, replaced by three accents and four paper tones ([PDR-009](decisions/pdr-009-reader-feature-triage.md));
- standing role chats, replaced by roles as hats bound to tools by mode ([PDR-008](decisions/pdr-008-roles-and-modes.md)).

## Signals to observe

Record what readers could explain afterwards, which example helped and where they got stuck. A reader who found the answer more easily elsewhere can help us identify a passage to rewrite.

## Waiting on the author

- Walk the live shelf, Volume II and the guide on an iPhone. Choose which books friends will read, how many people to invite and when.
- Supply the guide's incident chapter, fishing chapter and coda.
- Review the glossary and route designs and the V4.1 specifications in Figma before implementation.
- Decide on the domain name and timing, and whether the works need a shared series name.
- Keep an offline bookshelf and reading-record import/export on hold. Any reopening needs an explicit decision.
- Keep promotion off. Sharing with friends does not authorise outreach on LinkedIn or elsewhere.
