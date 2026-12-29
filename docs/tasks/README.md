# Tasks

This page is the queue: the only place where task status lives. Longer work has one file, `T-xxx-<slug>.md`, made from the [template](TEMPLATE.md). Who does what is in [AGENTS.md](../../AGENTS.md).

**Status values:**

- `Ready`;
- `In progress · <role> · <branch>`, which is the claim;
- `In review`, meaning ready for acceptance;
- `Fix and recheck`;
- `Done`, with the PR number, or `Done, acceptance pending` for routine work;
- `Paused` or `Blocked`, each with its reason.

**The [Phase 1 milestones](../roadmap.md#phase-1-milestones) list the review stages and their checkpoints**.

<a name="queue--updated-15-december-2026"></a>

<a name="queue--updated-21-december-2026"></a>

<a name="queue--updated-22-december-2026"></a>

## Queue · updated 23 December 2026

The Tech Lead coordinates one engineering task at a time alongside writing. Volume I corrections take priority. The [four-week plan](../roadmap.md#now) brings selected reader work forward. Review, publishing a branch, merging and releasing are separate decisions.

| ID | Task | Executes | Depends on | Status |
| --- | --- | --- | --- | --- |
| T-017 | **TypeScript maintenance sources.** Migrate remaining maintained scripts and tests, preserving existing behavior and entry points. | Developer | Author's explicit priority, 2 December | Done · TypeScript migration merged in #76. |
| T-014 | [Legacy Figma bridge](T-014-figma-bridge.md) | — | — | Retired by the author. Use the official Figma connection. |
| T-001 | **Integrate the 27–28 November work.** Open a PR for branch `claude/pdr-005-project-purpose`, together with T-004 so that new and old rules are never mixed on main. It contains: PDR-005–009; the new roadmap (T-003), PRD, vision, project index and Chinese stage summary, with the archived originals; team, role cards, personas and task template; the Volume I revision plan and candidates; the guide material; the Writer standard samples and scene-led input brought in from their branches; and the widened content licence. Merge the 27 November delivery-branch roadmap note into the archive history if needed. Prose is not yet admitted to the site. | Developer | Author authorises the PR | Merged to main by PR at the author's instruction on 28 November, ahead of T-004; `AGENTS.md` carries a transition notice until T-004 lands |
| T-002 | **Settle the old branches and worktrees.** Save unfinished work on local branches that are never pushed, then give the author one list. Nothing is removed without the author's approval. | Developer | Preserve all existing work | Await explicit approval of any removal list. [brief](T-002-settle-old-work.md) |
| T-003 | **Replace the roadmap.** Claude supplies the new roadmap text (at most two pages). Codex archives the current file unchanged to `docs/archive/`, then repoints the 81 inbound links: current-facing documents point to the new roadmap; anchored links in historical records point to the archive with no other edits. | Delivery Lead (author instruction, 28 Nov) | T-001 | Done 28 Nov. Reviewed 28 Nov: Pass, by mechanical checks; not independent ([brief and review](T-003-replace-roadmap.md)) |
| T-004 | **Retire the old process documents.** | Developer | — | Merged into T-015 batch 1 (author, 1 December). Do not run it separately ([old brief](T-004-two-desk-structure.md)) |
| T-015 | [Consolidate historical documents](T-015-consolidate-history.md) | Developer, PM and Tech Lead | Recount references after each merge. Deletion requires author approval of exact paths. | #117, #119 and #120 consolidated rules, engineering and product decisions. #121 inventoried ten candidates. After #134 migrated the links, [#135](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/135) removed all ten. Recover the [originals at 5c53164](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/tree/5c5316452bd7c74a1bc5f44ba471bb5c1bbb1cdc/docs) and [last versions at 3b724f5](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/tree/3b724f5ced0cc20841273a48305c8137558bfaff/docs). [#136](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/136) recorded this retirement. [#149](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/149) moved the links away from 17 Developer handoffs, which await the author’s decision. Fifteen links to 14 Writer handoffs now point to the reviewed originals. Other batches remain open. See [remaining work](../roadmap.md#document-consolidation). On 29 December the author approved deleting 79 more: 70 old records no current page used, and the nine role and collaboration pages now replaced by [AGENTS.md](../../AGENTS.md). |
| T-005 | **Product documents.** PRD, vision, project index and Chinese stage summary rewritten, with the old versions archived. | PM | — | Done 28 Nov |
| T-006 | [Titles and public pages](T-006-rename-and-public-pages.md) | Developer | Keep existing URLs and the first edition intact | In review · Local bookshelf and documentation updates. |
| T-007 | **Admit the Volume I candidates to the site.** Adopt the revised preface, the trimmed Part 8 chapter and the retitled closing: update manifest hashes, search, links and tests. Add part openers and the whole-book map, which need part-introduction support in the reader. | Developer | T-006; part-opener rendering needs the V4 design | Eight part openers and a book map are live in each language. Verify editorial acceptance of the individual revisions separately. |
| T-008 | Production guide | Writer | Author revision | #89 introduced the Chinese preface and Chapters 1–17. #118 published [Chapters 18–19 and the coda](../roadmap.md#current-holds) as labelled drafts. [#122](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/122) marked the drafts in the contents. No English edition. |
| T-018 | Volume II, everyday life with AI | Writer | Author read-through | #89 introduced 54 pieces per language. #118 published both A5 proofs. [#140](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/140) updated their pen-name credits. Final print acceptance remains open. |
| T-009 | **Reader usability measurement.** No campaign analytics. | Developer | Separate author approval and privacy review | On hold |
| T-016 | [Content foundations](T-016-content-foundations.md) | Developer | Source and figure checks | Keep the English source check in force. Review further image support separately. |
| T-010 | [V4 reader](T-010-v4-reader.md) | Developer | Figma for design changes | Live · [#123](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/123) and [#132](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/132) corrected navigation and endings. [#137](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/137) and [#141](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/141) covered contrast, sharing and Back. [#143](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/143) fixed the bouncing end control in [Pages release 418caea](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/51070971912). [#153](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/153) added search suggestions in [Pages release 49f7821](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/51288878101). Physical iPhone acceptance and the design freeze remain open. |
| T-011 | [Volume I editorial revisions](T-011-volume-one-flagship-revision.md) | Writer | Check Chinese sources and English pairings | In review · The Chapter 40 correction and A5-R6 are live (#88). Revisions to Chapters 5, 44–46 and 48 await review. See [available editions](../reader-roadmap.md). |
| T-012 | **Check the Part 4 PostgreSQL example.** Desk trace of every schedule against the PostgreSQL 18 documentation, instead of a container run (author, 28 Nov). | Delivery Lead | — | Done 28 Nov: [trace](../../book/revisions/zh/volume-one-standard-samples-20261126/evidence/p4-roll-call-desk-trace-20261128.md). A container run is optional later |
| T-013 | [Reader trial](../audience/reader-trial-plan.md) | Author with friends | Author chooses readers and timing | Planned. Track the Volume I retelling exercise separately from general feedback in T-022. |
| T-019 | Tablet contents, update history (W1), search preview (W6), motion (U3), portrait dock, passage links (W2) and interactive figure (W5) | Developer and Visual Designer | V4 for existing controls. Author accepts new Figma frames before new UI. | On 15 Dec 2026 the author accepted the 50 frames in B1, B2, B3, B5 and B6 on Figma page 10. [PR #92](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/92) shipped in [Pages release 53](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/49565819143). Browser checks passed. Physical device feedback is pending. |
| T-020 | Volume I glossary and reading routes | Tech Lead | Done, acceptance pending · #100 | B7 accepted. #94 validated data and #100 added the interface. Each language has 28 terms and three optional eight-chapter routes. Check the return to ordinary chapter order on device. |
| T-021 | [V4.1](../decisions/pdr-014-v4-1-refinement.md) | Visual Designer and Developer | In review | #99 and #100 added eight bilingual notes, the search placeholder and U1/U2 headings. #104 checks contrast and #105 checks heading swaps. Keep device checks separate. U4 remains a study. U6 awaits design acceptance. |
| T-022 | Corrections across all three works | Writer and Tech Lead | Weekly review by book, piece and language | #99 clarified 996 in both editions of Essay 50. #100 records the two updates. Keep the [Chapter 26 transfer comparison](../roadmap.md#t-022-transfer) in the backlog pending separate manuscript approval. |
| T-024 | [Practice section · 动手做](../roadmap.md#practice-section). Chinese checklists, prompts and pages. | Developer | Author approved the early start, Figma page 17 and site code on 24 December | Released · [#160](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/160) merged and went live on 24 December as `eb32937`, at the author’s request and without an independent review. [#166](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/166) added the sign-up project and smaller topics, passed review with follow-ups and is live as `c87c554`. The English edition and the link from Chapter 26 remain. |
| T-023 | [Reader test foundations](../engineering.md) | Developer and Tech Lead | In review | CI changes merged · [#144](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/144) covers fragment-free Back. [#142](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/142) runs root smoke and Pages core on code PRs and main, with both full suites on manual CI. [Main CI at 68b4267](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/51081839893) passed. First [archive-based deployment](../release.md#ci-and-manual-release) pending. Local WebKit (#102), physical devices and VoiceOver are separate evidence. |

**Maintenance.** Dependabot alert #3 concerns a [low-severity matching cache issue](https://github.com/advisories/GHSA-3924-r96c-gp9w) in minimatch 11.0.8. Only development tools in the ESLint dependency tree use it. The static reader does not ship this package. [PR #90](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/pull/90) merged the lockfile fix for 11.0.10 on 15 Dec 2026.

## Backlog

Ideas that do not belong to the current phase are listed here, not designed or built (roadmap rule 2). Phase 3 items are already listed in the [roadmap](../roadmap.md#phase-3--reader-support-and-further-editions).

| Idea | Phase | Raised |
| --- | --- | --- |
| Link-preview (Open Graph) images | 3 | Designer, 28 Nov |
| Practice: on the “接着来” card of the practice page, show the next topic's own time estimate and how many topics of its stage are ticked. Decide whether the home panel follows. | After friends try the [practice section](../roadmap.md#practice-section) and the estimates hold; Figma first | Author, 25 Dec, after a review of the Dedao app |
| Practice: a page that looks back on what the reader has made, by project stage. First define “made”, because “我会了” also covers skipped topics. Kept on the device, and the page says so. No full topic map, accounts, points, badges or streaks. Consider it together with the learner skill's progress note. | When someone finishes version 1 or asks for it; Figma first | Author, 25 Dec, same review |
| Practice: a picture card for each direction that a reader can save. It starts from one concrete question. Names and counts are read from the site's data. Two local samples exist. The author has not approved the feature. | Not scheduled. After the three-section design is live; Figma first; an independent review before it is published | PM, 28 Dec |
