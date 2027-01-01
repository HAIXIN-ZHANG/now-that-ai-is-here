# Volume I revised edition · product requirements

Follow the [project roadmap](../roadmap.md#now). Verify [availability](../reader-roadmap.md) on the deployed release.

## Reader and promise

Enrolment says “success”. Can the student attend? Help AI builders, career changers and specialists trace the answer across unfamiliar layers, from browser and API through storage, jobs, recovery and AI. Change a condition and ask what follows.

## What this edition contains

- **Chinese.** Preface in the author’s voice, 49 chapters and 《程序员下班指南：今天就到这儿吧》. Follow the [revision plan](../../book/planning/volume-one-revision-plan.md) for the five flagships and Part 8. Keep other labels accurate through Phase 2.
- **English.** Verify all 51 full texts, eight part openers and the map in each language against each reviewed export. Keep labelled `original-` comparisons separate. The [current English edition](../../site/content/local-english-status.ts) has no overview-only chapters.
- **Print.** Offer the 293-page revised Chinese A5 before the 209-page first edition. Match each replacement to its ordered source digest and the corresponding web text.
- **Archive.** Label the [two-chapter preview](../../scripts/verify-export.ts) as historical. Retain four pages, fourteen assets and same-language links to the current edition, including Chapter 3. Indexing hints do not restrict access.

**Beta 2 (author, 20 December 2026).** Verify the public header, footer and shelf. Fix blockers from the author’s iPhone walk and three to five readers. Merge all four documentation groups and present the exact retirement list. Match live screens to author-accepted Figma frames before freezing V4 and V4.1. Report flagship verdicts and label every other piece accurately. The author decides when to close Phase 1.

Follow the [release scope and holds](../roadmap.md#current-holds). Keep the draft labels from #122 on the shelf and in the guide directory. Chapters 18–19 and the coda carry “初稿 · 作者修订中” in the Chinese reader. Keep the [Volume II A5 downloads](../../site/content/downloads.ts) separate from Volume I’s print editions. Label the Chinese download “校样版” (258 pages) and the English download “Proof” (351 pages).

Accounts, sync, hosted AI, comments, a web print viewer, a native app and video remain paused. Exclude the live sandbox, swipe and pull navigation, analytics and new features. Ordinary passage links remain available.

## Content standard for revised pieces

Open with a scene. Explain the mechanism and its limits with a verifiable example. Vary the structure. Label teaching assumptions. Keep all three works light, literary and gently humorous. Preserve meaning, uncertainty and comic timing in English.

## Reading journeys

Release requires every P0 journey. Expect P1 journeys to work. Disclose gaps and record outstanding checks in the task.

| ID | Expected outcome | Priority |
| --- | --- | --- |
| R01 | First visits show contents and a working start link. Preserve its focus as progress loads. Offer Continue separately for actual saves. | P0 |
| R02 | Rank Continue by reading activity within the current language. Ignore visits and update acknowledgements. Keep each edition’s saved place separate. Name and open the saved chapter and section without promising a paragraph. Explain chapter-start fallback. Allow restarting. | P0 |
| R03 | Shared links override progress. Explain a missing section and open that chapter at the start. | P0 |
| R04 | Select a section mid-chapter. Closing contents restores focus and keeps the heading visible below controls. | P1 |
| R05 | Check phone readability and control discovery. Scale prose, headings, code, captions and quotes in place. Persist settings or explain session-only use. | P0 |
| R06 | Every approved illustration opens at a larger size. Figures and notes retain context. Closing restores position and focus. | P0 |
| R07 | Save, revisit and remove passage bookmarks independently of resume. Report failed writes without showing a saved state. | P1 |
| R08 | Keep contents, navigation, search and Continue in the URL language. Only readers switch languages. Label overviews and Chinese originals explicitly. | P0 |
| R09 | Distinguish home and shelf. Label unavailable editions. Test all three cards with and without progress. Keep Start alongside Continue when they lead to different places, including a section within the preface. Show one action when both lead to the same URL. Expand one list at a time. Back preserves language and place. | P1 |
| R10 | Split view supports touch and keyboard. Keep the passage and figure in view. Collapse sidebars before they crowd the text. | P1 |
| R11 | Search available text only. Omit empty book groups. Offer recovery from empty results. Keep direct links usable with blocked or corrupt storage. | P0 |
| R12 | All 24 combinations remain legible. Selection uses non-colour cues. Reduced motion preserves actions. Image failure preserves captions and return. | P0 |
| R13 | Campaign landing retired by author, 11 December 2026. | Out of scope |
| R14 | Every part has an opener. Every chapter reaches the map. | P1 |
| R15 | Each chapter offers Report a problem. Preview locally with chapter and section. Include selected text only by consent. The reader chooses whether to open and submit a GitHub draft. | P0 |
| R16 | Promotional cards retired 11 December 2026. Keep direct links. | Out of scope |

## Verification

- R12 covers 24 chapter combinations (4 paper tones × 3 accents × light or dark). Check ten text and control pairs per combination. Separately, test Paper under both system appearances with the site set to light, dark or system.
- Check 96 site scenarios across 4 tones, 6 series accents, light and dark modes, and widths of 390 and 1440 px. The [chapter settings](../../site/components/reading/reader-text-settings.tsx) offer Blue, Iris and Graphite. The [reader](../../site/components/reading/reader-layout.tsx) shows the series choice Purple as Iris (`purple`), keeps Blue and Graphite, and displays Green, Orange and Rose as Blue without changing the saved preference.
- Check both languages, enlarged text, reduced motion, storage denial and image failure. Include desktop Safari and Chrome, real iPhone and iPad Safari, keyboard and screen reader checks. At 320 CSS px and separately at 200% zoom, confine horizontal scrolling to oversized content. Name colour choices, keep focus clear of fixed bars and return it to the opener after Escape.
- Rehearse with [simulated readers](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/blob/3647cd994d451eef84f2ac21ab65d83120928b51/docs/roles/audience-panel.md) and [personas](../audience/personas.md) for hypotheses only. The [review process](../../AGENTS.md) requires independent evidence. The PM checks the product and the Designer checks the interface.

## Signals after release

After release verification, the author invites readers personally. Each reads one piece without help. Start with F1 alone. After the first reader finishes, decide whether to send F2 or F3. This updates the original three-piece allocation. Follow the [T-013 question order](../audience/reader-trial-plan.md#how) after unaided reading. Ask for a retelling, change one condition, then ask where the reader slowed down or skipped.

With consent, keep anonymous notes privately, without audio. Separate observed stalls from preferences. Record book, piece, language and device. Route interface issues to T-010, a shared stall by two readers to T-011, and guide or Volume II feedback to T-022. Distinguish these results from historical previews. Future measurement requires a purpose, privacy review and separate approval. No home-built collector.

<a name="decisions-needed-before-release-scope-is-frozen"></a>

## Current decisions

Decisions are the author’s in 2026 unless noted. Reconstructed dates indicate confirmation. Implementation requires separate evidence.

| Source and date | Current decision and reason |
| --- | --- |
| <a name="pdr-001"></a>[PDR-001](../decisions/pdr-001-first-volume.md) · 26–28 Nov | Volume I can ship independently. Chinese source sets the standard for English review (O02, O06, O08). Calibrate Chapter 1, browser foundations and AI evaluation against the Part 2 and 4 samples. Freeze print inputs and check contents, headings, illustrations and links (O03). |
| <a name="pdr-002"></a>[PDR-002](../decisions/pdr-002-reading-state.md) · 26 Nov, clarified by Product | A bookmark survives changes in automatic progress. Keep both on-device by book and language. Preserve prior Volume I links, storage keys and saves (R02, R03, R07). |
| <a name="pdr-003"></a>[PDR-003](../decisions/pdr-003-design-editions.md) · 26 Nov | Compare editions at matching widths and settings. English layer names and reviewer captions outside Chinese frames keep the reader view intact. The original request date is unknown. |
| <a name="pdr-004"></a>[PDR-004](../decisions/pdr-004-author-main.md) · 26 Nov | Use task worktrees so concurrent edits leave the author’s checkout usable. |
| <a name="pdr-005"></a>[PDR-005](../decisions/pdr-005-project-purpose.md) · 27–28 Nov, [11 Dec amendment](../decisions/pdr-005-project-purpose.md#personal-project--11-december-2026) | Volume I comes first. Personal writing and reader support supersede portfolio promotion. Authorised parallel betas do not close Phase 1. The [24 Dec amendment](../decisions/pdr-005-project-purpose.md#widened-direction--24-december-2026) adds practice for people starting out and long-term upkeep. The [27 Dec amendment](../decisions/pdr-005-project-purpose.md#one-line-and-one-front-door--27-december-2026) sets one line for the project: understand it, put it to use, then spend the time you save on something you want to do. `/` and `/zh/` open the project's home page. Volume I's introduction moves to `books/ai-wrote-it/`. `/books/` and `/zh/books/` still open, with the home pages as canonical. 随便写, the author's own fiction and other writing, stays in this project. It is unpublished and the site must not mention it as if it exists. |
| <a name="pdr-006"></a>[PDR-006](../decisions/pdr-006-two-desk-workflow.md) · 27 Nov, details delegated | Independent judgment separates execution from acceptance. Visible chapter controls replace gesture-only navigation. PDR-008 supersedes the two fixed desks. |
| <a name="pdr-007"></a>[PDR-007](../decisions/pdr-007-titles-and-positioning.md) · 27 Nov, [18 Dec amendment](../decisions/pdr-007-titles-and-positioning.md#series-identity) | Use **Now That AI Is Here** / **既然 AI 已经来了** for the series. Retain book titles, subtitles, audiences, voices and bylines. Preserve slugs, passage IDs and filenames below `/now-that-ai-is-here/`. |
| <a name="pdr-008"></a>[PDR-008](../decisions/pdr-008-roles-and-modes.md) · 28 Nov to 29 Dec | One tool does the main work and another reviews. The author approves anything public, costly or hard to undo. The rules are in [AGENTS.md](../../AGENTS.md). |
| <a name="pdr-009"></a>[PDR-009](../decisions/pdr-009-reader-feature-triage.md) · 28 Nov | Keep restrained controls and serif prose without drop caps. Blue, Iris and Graphite replace six accents. White, Paper, Mist and Quiet grey each support light and dark. Use margin notes where needed and GitHub for R15 (O09). Email and RSS remain optional. |
| <a name="pdr-010"></a>[PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md) · 28 Nov | Label individual Chinese pieces 新修订 or 初版 from `revision`. Record dated release notes instead of a reader-wide badge (O01). Check each slice on iOS and iPadOS Safari 17+ and the last two major desktop Safari, Chrome and Edge versions. Firefox must work without optional typography (O04). |
| <a name="pdr-011"></a>[PDR-011](../decisions/pdr-011-figma-first.md) · 29 Nov | An accepted Figma snapshot governs each slice to prevent drift. Keep HTML as backup. |
| <a name="pdr-012"></a>[PDR-012](../decisions/pdr-012-v4-motion.md) · 30 Nov | Keep ordinary links until [technical checks](../design/v4/motion.md#check-before-building) clear effects 2 and 9 individually (O05). Only those effects can take over navigation. Check effect 7 before use. |
| <a name="pdr-013"></a>[PDR-013](../decisions/pdr-013-design-split.md) · 30 Nov, 2 Dec route | Designer supplies references. Visual Designer draws through official Figma access. The Tech Lead and Designer check the evidence. Independent review precedes the author’s decision. |
| <a name="pdr-014"></a>[PDR-014](../decisions/pdr-014-v4-1-refinement.md) · 15 Dec | Refine heading typography, shelf, feedback and contrast within V4. Keep the reading measure and body type. Check the transfer budget and cold load before release. The direction leaves individual frames subject to review. |

**PostgreSQL evidence (O07).** The Part 4 PostgreSQL 18 example is a documented desk trace. For lock timing, use the [corrected example](../../book/revisions/zh/volume-one-r3-depth/p4-roll-call.md#把两个时钟拨慢一些). A container run is optional and needs separate approval. Author, 28 November. [T-012 change of plan](../tasks/T-012-postgresql-example.md#change-of-plan--28-november-2026), [desk trace](../../book/revisions/zh/volume-one-standard-samples-20261126/evidence/p4-roll-call-desk-trace-20261128.md)

**English revision notice (O10).** Retain earlier adaptations. Only when the paired and current Chinese source hashes differ, link to the revision with “Adapted from the first Chinese edition. The Chinese chapter has since been revised”. The notice makes no promise of a new translation. Unreviewed source changes still fail validation. Author, 28 November. [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md#decisions)

## Design reference and constraints

- The [39-frame V4 HTML reference](../design/v4/reader-v4-design.html) accepted 28 November 2026 ([PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md)) backs up Figma. Keep the design system private. Use official Figma access, protect legacy resources and leave Bridge retired.
- The author allowed a local T-010 trial on 3 December and accepted V4 in Figma on 7 December. Check later frames, covers, interactions and devices separately.
- Keep text, captions and cards clear of clipping and overlap. Check the series name in the header and the pen name in the footer. Include returning readers on phones and wider screens.
- Standalone contents reuse V4 typography, numbering and part hierarchy. In chapters use a phone sheet or pinnable wide sidebar. Align unnumbered preface and closing titles.
- Preserve V4 at rest. Support reduced motion for the [12 effects](../design/v4/motion.md) and chapter-end dock (effect 13). Exclude scroll hijacking and endless loops.

<a name="three-sections"></a>

**Three sections (author, 28 December 2026).** 慢慢读, 动手做 and 随便写 share one design, kept on Figma page “22 · Site / Three sections · Accepted 28 Dec 2026”.

- **Header:** the same on every page except a chapter: the project's name, the sections, search, language and reading settings. It marks the section of the page.
- **Chinese home page (1 January 2027):** the headline is also the choice. The chosen section's name is large, a blue marble rolls under it, and its banners stand below. Every banner has its own colours, and each section keeps its own letters, serif, sans or brush. Figma page 30. The English home page keeps its earlier design.
- **Continue strip:** the home page offers one place to go on from, the last one read, in whichever section it is.
- **Book page:** every book uses one page: cover, title, one line and a start button, then what that book has.
- **Contents:** one layout for every book. Wide screens add a side list of its parts, where it has them.
- **Search:** one window searches all open sections, starting with the reader's own. Results are grouped by section.
- **Closed shelf:** until 随便写 has a published book, no page, search result or script names it, and two sections must look complete.
