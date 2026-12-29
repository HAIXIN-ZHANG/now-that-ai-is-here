# T-010 · V4 reader

## Brief

*Delivery Lead and Designer, 28 November 2026. Base: main after T-006. The author accepted the design on 28 November 2026 ([PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md)), with the edition label, browser support and English note decided at the same time.*

- **Goal.** Phase 1's reader interface is live and then frozen (roadmap rule 4). A reader on a phone or a desktop gets a book-like page and a quiet interface: one serif column, a chapter opener, a next-chapter card, a bottom sheet for contents and text settings, one style for figures, code and tables, part openers, honest status labels, and a GitHub route for reporting a problem.
- **Executor.** Developer.
- **First source: Figma** ([PDR-011](../decisions/pdr-011-figma-first.md)). Do not start until the author has accepted the full V4 drawing in Figma. Each slice names the snapshot it is built from.
- **Backup.** [`docs/design/v4/reader-v4-design.html`](../design/v4/reader-v4-design.html). Use it for what Figma does not show. Open it in a browser. It has 39 frames with English reviewer captions, the layout and motion tables, and an acceptance table that matches the slices below. Values come from the Editorial Reader design system (author-private artifact), which since 28 November also documents the seven V4 components and the V4 sizes ([status](../design/v4-status.md#design-system-follow-up)). Its tokens are copied into the design file. If the sources disagree, the slice's Figma snapshot comes first, then the design file, then this brief. Report the conflict before building it. The PRD, accessibility rules and browser support still apply.
- **Inputs.**
  - [PRD](../product/volume-one-public-edition.md): R01–R16.
  - [PDR-009](../decisions/pdr-009-reader-feature-triage.md): what is kept, deferred, paused and stopped, and the 28 November art direction.
  - [V4 status](../design/v4-status.md): decisions and device checks.
  - Held V3 work: commit `87a3483` on local branch `codex/m4-ui-release-20261127` (48 files, not reviewed). Reuse a piece only where it already matches V4, and name what was reused in the Handoff. Never merge the branch as a whole.

### Slices

Eight slices, one pull request each, in this order. Each slice must be accepted before the next one starts, unless the Tech Lead plans two that do not overlap and the Designer agrees. Every slice is a [checkpoint](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/blob/3647cd994d451eef84f2ac21ab65d83120928b51/docs/collaboration.md#checkpoints). Slices 1, 5 and 6 also stop after their first working screen ([stage 5.2](../roadmap.md#phase-1-milestones)).

| # | Slice | Design frames | PRD | Main files, as far as can be seen today |
| --- | --- | --- | --- | --- |
| 1 | **Typography and skeleton.** Serif reading faces; one centred column of 640 px (34em max below 1200 px); Chinese justified with keep-all titles; English left-aligned; margin notes from 1280 px, inline below; remove the three-column layout and the "On this page" column | Chapter opener ×3, layout and type tables | R05, R10, R12 | `panda/tokens.ts`, `panda/global-styles.ts`, `site/components/reading/reader-layout.tsx`, `on-this-page.tsx`, `markdown-content.tsx` |
| 2 | **Chrome, noise and bookmarks.** One header that is transparent at the top and glass once scrolled, hiding on scroll down; 2 px progress line; phone dock (Contents, Search, Text, Bookmark); section actions only on heading hover, focus or long-press; faint prose links; bookmark toast, bookmarks sheet and honest failure, kept separate from Continue | Opener, chapter end, bookmarks ×2 | R04, R07 | `site-header.tsx`, `reading-tools.tsx`, `reading-progress.tsx`, `section-actions.tsx`, `chapter-header-menu.tsx` |
| 3 | **Opener, end and status.** Part label, chapter number, title, lead and reading time (300 Chinese characters or 200 English words a minute, code excluded, computed at build time); next-chapter card whose sentence is the next chapter's first line; previous, share and report actions; 新修订 and 初版 labels read from content data | Opener, chapter end, contents | R01, R02, R08 | `chapter-reader.tsx`, `chapter-navigation.tsx`, `chapter-pagination.tsx`, `site/content/` (data only) |
| 4 | **Figures, code and tables.** Inset wells (radius 16 for figures, 12 for code); numbered captions and SVG figures as set out in the [figure format](../design/v4/figure-format.md); code and wide tables scroll inside their well, never the page; figure view that grows from its position and returns focus and a 1.5 s highlight to the passage | Style guide ×2, figure view ×2 | R06 | `code-block.tsx`, `comparison-table.tsx`, `chapter-media.tsx`, `enrolment-figure.tsx`, `callout.tsx` |
| 5 | **Sheets and settings.** One bottom-sheet component (500 ms, `cubic-bezier(0.32, 0.72, 0, 1)`, momentum close, focus trap, Escape); contents as a sheet on phones and a pinnable 300 px sidebar from 1200 px; text settings with a five-stop size slider, four page tones, appearance and three accents; per-role sizes behind a pushed level that reuses the existing role-size control and its storage | Contents ×2, settings ×2 | R05, R08, R12 | `ui/reading-size-control.tsx`, `ui/appearance-control.tsx`, `site/theme/*`, `book-navigation.tsx`, `sidebar-preference.ts` |
| 6 | **Home and part pages.** A typographic cover component (book colour, serif title, spine, 10° turn at rest); first-visit and returning home with one primary action; a three-book shelf with honest status; part opener pages and the whole-book map (content arrives through T-007) | Home ×3, part opener, map | R01, R09, R14 | `home-page.tsx`, `home-content.ts`, `companion-book.tsx`, `book-choice-anchor.tsx`, new part-page route |
| 7 | **Search, feedback, errors and failure states.** Edition-scoped search as a phone sheet and a desktop palette, with arrow-key navigation and landing below the header; the GitHub issue-draft sheet with prefilled book, chapter, section and selected text; 404; the moved-section fallback sentence; a failed figure shows its text description; the storage-denied banner; 320 px at 1.45× with no page scroll | Search ×2, report sheet, 404, moved link, failure ×3 | R03, R11, R12, R15 | `site/components/search/*`, `passage-tools.tsx`, `sharing.ts`, `not-found-content.tsx`, `global-not-found.tsx`, `chapter-media.tsx` |
| 8 | **English edition and wide panels.** Paired English home, contents, search and 404; the per-chapter language sheet; the adaptation-out-of-date note (PRD O10, decided); from 600 px, settings as a popover and bookmarks, report and language as a centred dialog; the footer at chapter ends and on home | English ×6, tablet ×2, desktop footer | R08, R10 | `language-switch.tsx`, `site/config/i18n.ts`, `home-page.tsx`, `document-layout.tsx` |

### Motion · added 30 November 2026

Build the 12 effects on the [motion page](../design/v4/motion.md), each in the slice listed there. Where it changes an earlier rule, the motion page wins. That includes the header and dock in slice 2, the phone sheet in slice 5 and the cover in slice 6. In every slice, the screens at rest must still match their accepted Figma frames.

**Before slice 3 starts, the Tech Lead checks effects 2, 7 and 9** as the motion page says. If 2 or 9 fails, use a normal page load and tell the Designer.

### Status labels: data, not hand-typed text

If [T-016](T-016-content-foundations.md) is complete, use its status field, reading-time and chapter-number functions, image checks and out-of-date check. Do not build them again.

Slice 3 adds one field to `ChapterEntry` in `site/content/manifest.ts`: `revision: 'revised' | 'first-edition'`. The reader shows 新修订 for `revised` and 初版 for `first-edition`. English entries do not show these labels.

- Every existing entry starts as `first-edition`.
- A piece becomes `revised` only when the acceptance in the task that revised it records a Pass against the PRD content standard. That task (T-007 for the preface, T-011 for the flagship pieces and Part 8) sets the field in the same PR as the manuscript.
- The trimmed Part 8 chapter and the retitled closing stay `first-edition` until they are reviewed against the standard. A trim or a new title is not a revision.
- The Handoff of the task that sets an entry to `revised` names the Review that passed it.

For slice 8's adaptation note, each English adaptation records the SHA-256 of the Chinese source it was adapted from. When that differs from the current Chinese entry's hash, the build marks the adaptation as out of date.

### Reuse map: what to keep from the earlier reader

*Designer (Claude), 28 November 2026, from a review of the live site at 375 and 1440 px, the held V3 commit `87a3483`, the [V2 and V3 design notes](../design/reading-experience-v2.md) and the existing tests. The author asked for this map.*

The earlier reader was strong on behaviour, edge cases, accessibility and tests. It was weak on visual feel. V4 replaces the look, so keep the behaviour and re-skin it.

- Files on main are reused in place.
- Files marked **held** exist only in `87a3483` on `codex/m4-ui-release-20261127`. Take them one file at a time with `git show 87a3483:<path>`, and never merge that branch.
- An existing test changes only where V4 changes the behaviour. Name each changed assertion in the Handoff.

| Slice | Keep as it is | Adapt to V4 | Tests to keep passing |
| --- | --- | --- | --- |
| 1 · Typography and skeleton | The relative-unit type sizes; position-keeping when the column changes (`reading-viewport.ts`) | Move the body from sans to serif. Replace the three-column layout and the draggable sidebar width (`sidebar-preference.ts`) with one 640 px column | `reader.spec.mjs`, `reader-split-view.spec.mjs`, `header-cold-start.spec.mjs`, `reading-measurement.test.mjs` |
| 2 · Chrome, noise and bookmarks | The return rules (`continue-reading.tsx`, `book-return.ts`): a saved section opens directly; a changed chapter or missing section explains the change and opens the chapter start; denied storage falls back to the start. Escape returns focus to the trigger. The copy-link fallback, which shows a selectable link when the clipboard is blocked (`section-actions.tsx`, `sharing.ts`) | Move the section actions into heading hover and long-press, and remove the per-section “链接与纠错” disclosures. Rebuild the toolbar as the Dock | `continue.spec.mjs`, `legacy-heading-recovery.spec.mjs`, `reading-polish.spec.mjs`, `reading-toolbar-links.spec.mjs`, `sidebar-hidden.spec.mjs`, `reading-progress.test.mjs`, `sidebar.test.mjs` |
| 3 · Opener, end and status | Previous and next chapters at the leading and trailing edges, sized to their titles (`chapter-pagination.tsx`, `chapter-arrow.tsx`) | Use the one-line chapter descriptions in `site/config/i18n.ts` (for example `G01`) as the lead where the manuscript has none. Do not invent leads for the rest | `reader-info.spec.mjs`, `case-reading.spec.mjs` |
| 4 · Figures, code and tables | The code-block header with a language label and a copy button (`code-block.tsx`); `comparison-table.tsx`; the 0.18em gap where a link meets Chinese text | Redraw the home page's static four-step enrolment figure (`enrolment-figure.tsx` with `site/public/illustrations/home-systems-*.svg`: 提交 · 检查 · 保存 · 确认) to the V4 figure style, as a candidate for chapter 1’s first figure (plan F1). It does not belong on the home page | `passage-tools.test.mjs` |
| 5 · Sheets and settings | **Held:** per-role sizes, with a session-only fallback when storage is denied (`site/components/ui/reading-size-control.tsx`, `site/theme/reading-size.ts`, `tests/e2e/f01-reader.spec.mjs`). This is the V4 disclosure “分别调整标题、代码和注释” and the storage-denied banner | Replace the dropdown-and-rows form with the V4 controls: size steps, tone swatches, appearance and accent. Keep the storage logic | `passage-preferences.spec.mjs`, `theme.test.mjs`; **held** `f01-reader.spec.mjs` |
| 6 · Home and part pages | The two-book routing and separate progress per book (`site/config/books.ts`, `/books/everyday-life/`, legacy progress read as Volume I Chinese). The one-tap “选书 / Books” link (`books-link.tsx`, `book-choice-anchor.tsx`). The A5 PDF link (`volume-one-download.tsx`) | Fold “探索系统” (`home-content.ts`) into the part openers and the whole-book map. Replace the hero card and its four equal actions with the cover, one primary action and the shelf. Keep the short route “短读：我就想搜一门课” (`browser-short-reading.tsx`) as a secondary link in contents and at the end of the browser chapter, not on the home page. **Held:** take the hydration-stable landing header from `landing-reader-bridge.spec.mjs` | `case-reading.spec.mjs`; **held** `landing-reader-bridge.spec.mjs` |
| 7 · Search, feedback, errors and failure states | Search messages that state what was searched (`search/messages.ts`). The GitHub issue draft, which opens only when the reader follows the link. The not-found copy (`not-found-content.tsx`) | Restyle the search as the phone sheet and the desktop SearchPalette. Move the correction action from the sections to the chapter end and the passage menu | `search-sharing.test.mjs`, `public-smoke.test.mjs`; **held** `panel-followup.spec.mjs` (an empty English search declares what it searched) |
| 8 · English edition and wide panels | The edition rules: the URL sets the edition, and crossing editions is a deliberate action. Chinese-only pieces are counted, not given invented English titles, with a “Read the Chinese original” action (`language-switch.tsx`, `site/config/i18n.ts`). A Chinese bookmark opened from English names its original language (held `f01-reader.spec.mjs`) | Wide panels become the Popover and the 480 px dialog | `english-edition.spec.mjs`, `i18n.test.mjs`, `deployment.test.mjs`, `static-preview.test.mjs` |

**Not carried forward** (V4 replaced these deliberately): the three-column skeleton, sans-serif body text, 24 per-section disclosures in one chapter, the SaaS-style home hero, the settings form, two rows of phone buttons, six accents (now three) and the draggable sidebar width.

**Kept for later phases.** Leave this code in place and do not delete it in T-010:

- the case index (`case-index.tsx`) and the short reading route, for curated routes after the revised edition has readers ([PDR-009](../decisions/pdr-009-reader-feature-triage.md));
- “听本章” chapter listening (`chapter-media.tsx`), until a reviewed recording exists;
- the illustrated covers (`book/assets/covers/cover-c-route-en-zh.png`, `site/public/illustrations/route-c-*.webp`, `life-a-*.webp`). Volume I’s cover still carries the old title and needs re-lettering. Its “browser → branch → database” strip is a candidate motif for figures and part openers. Before reuse, record the artwork’s source and usage rights.

### Decisions already made, so do not reopen them

- No drop cap. The only chapter-change animations in Phase 1 are effects 2 and 9 on the [motion page](../design/v4/motion.md), and only if the Tech Lead's check passes. No ⌘K palette features beyond the look and arrow keys. No email feedback. No quote cards, RSS or author page.
- Accent choices are Blue, Iris and Graphite; page tones are White, Paper, Mist and Quiet grey, each light and dark. The old six accents are removed, and a stored old value falls back to Blue.
- **Fonts.** Spectral is self-hosted as a Latin subset (SIL Open Font License; add its notice). Chinese uses local faces only, "Songti SC", then "Noto Serif SC", then the system serif, with no CJK web font in Phase 1. A CJK web font would be a new decision.
- **No new runtime dependency.** The sheet, slider and palette are built in the codebase. Ask before adding any package.

### Must not change

- Manuscripts, manifest hashes and the search corpus. T-007 owns those.
- URLs, slugs, anchors and the base path. Existing links and saved positions must keep working.
- Existing storage keys (`vctw.reading-sizes.v1`, the theme and accent keys). Migrate values; do not reset them.
- `.github/workflows/`, branch protection and the repository slug.
- English editions stay as they are apart from interface strings. Interface copy follows the URL edition.

### Acceptance, per slice

- `npm run check`, `npm run build:pages` and `npm run verify:export` pass. Paste the last lines of each.
- The existing E2E suites still pass, updated only where the design changed the behaviour. Name each changed assertion and the reason.
- New E2E coverage for the slice's states, including at least one keyboard-only path and one with reduced motion.
- Screenshots of each frame the slice covers, at 320, 390, 1024 and 1440 px, light and dark, plus Paper and one non-Blue accent, placed next to the design frame in the Handoff.
- Contrast measured from the shipped tokens for each tone, light and dark: body 7:1 or higher, secondary text and accent 4.5:1 or higher.
- No horizontal page scroll at 320 px with the largest text size.
- Browser support as decided in [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md): the E2E suites run in Chromium, as today. Check the slice by hand in Safari, and in Safari on iOS 17 or later (a simulator is acceptable; the author checks real devices). Adding a WebKit Playwright project downloads a browser in CI, so propose it in the Handoff rather than adding it. In Firefox, confirm the slice is readable and usable; the typographic enhancements may be missing there.

### Extra layers

- **Designer check** on every slice: compare against the slice's Figma snapshot, and against the design file for what Figma does not show, at the four widths, then Pass, Pass with follow-ups, or Fix and recheck.
- **Audience panel** after slices 3 and 6, with personas P1, P2 and P4.
- **PM stage check** after slice 8: walk the PRD journeys on the deployed preview. Device checks on a real iPhone and iPad before the final Pass: Songti SC on iOS, serif strokes in dark mode, the feel of the sheet, and text-spacing-trim and hanging-punctuation.
- **Freeze.** After the final Pass, typography, colour and layout changes need a decision record approved by the author.

## Product and design notes

The reader keeps the story titles. Chapter numbers, selected technical terms and the map are additional ways to find a topic. Readers can choose a verified section across a revision. The default destination for an outdated position is still the chapter start.

## Approvals

21 December 2026 · Told to the Tech Lead (Codex, execution session) for local work on `codex/reader-delivery-polish-20261221` from `76da5b11df138b8ca9bf4ba074fdcba9164a30fa`. The author asked for local delivery corrections and verification without waiting for the next Direction review. Preserve existing designs, manuscripts and published artifacts. No push, merge or new release is included.

14 December 2026 · Local preparation of the English edition and Chinese A5-R5. The earlier merge approval applied to #86 only. Publishing this branch, merging and deploying each need a separate decision.

12 December 2026 · The author requested local fixes for the reader and publication audit, with the procedure and outstanding issues retained for Claude. Keep manuscripts, the first edition and existing links intact. No publication or workflow changes are included.

## Handoff

### 21 December 2026 · Series footer and keyboard return after #123

[Pages run 50720896816](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/50720896816) deployed #123 at `2b448c2`. Developer (Codex) prepared the following local changes on `codex/t010-r69-footer`, tested at `b862be0`.

- **Landmarks and copy.** `SeriesPage` places the native series footer after the focusable main, retaining its named navigation, paper palette, licence and credit. The 46 series HTML files per export include three copies of the error page. All 286 chapter pages retain their distinct chapter footers. Volume I now ends with “全书完” or “End of book”. Incomplete editions keep a separate label. The visible EN switch keeps its destination description in the accessible name.
- **Keyboard return.** On #123, following the native skip link created an empty history entry. After opening a chapter, Back restored the directory URL but left the chapter on screen in both engines on all five directories. `SkipToMain` now uses the browser history API on ordinary clicks, focuses the same main and keeps the original link without JavaScript. Across both prefixes, all 60 local journeys passed in the two engines and five directories, including direct and script-free controls. For the enhanced return to `#main`, Chromium landed at the top and WebKit restored the departure position.
- **English directory.** The 10.2% report used the older `initial-bytes.json` baseline. At #123 the reader header and footer added 12,385 of 14,488 extra root HTML bytes. Omitting the duplicate hidden header on 22 pages kept the original edition and author checks. The root and Pages directory sizes fell from 155,731 and 158,511 to 147,459 and 150,079 bytes, 4.4% and 4.3% above that baseline. One local Chromium cold load per variant also reduced decoded totals from 848,647 to 841,107 and from 851,234 to 843,523 bytes.
- **Checks.** `npm run check` passed with loopback available (153 tests). Both default builds passed `verify:export` with 330 pages, 30,099 local links and assets, 222 indexed sections per language and four static preview pages. Targeted Playwright passed in Chromium (33) and WebKit (24) per prefix. In Chromium the 43 distinct series routes and two localized error paths returned no axe violations at 390 and 1440 px. All 57 before/after screenshot pairs matched byte for byte across 390, 1024 and 1440 px. These are local checks. Hosted CI, physical devices, acceptance and publication remain separate.

### 21 December 2026 · Follow-up to #122

Developer (Codex) rebased the delivery corrections onto `dcf4b389` (#122). The reader changes are in `314876d`. The three publication notes from #122 remain unchanged, one for the Chinese guide and one for each Volume II proof. The shelf still lists Volume II first when release times match. Keep the #122 guide scope, draft markers, Chinese 404 layout and PR template.

Validation at `5d002a3` used the existing dependencies. The first `npm run check` could not bind a local test server. With loopback available it passed lint, types and 153 tests. In separate archives, `npm run build` and `npm run build:pages` each passed `npm run verify:export` with 330 pages, 30,189 local links and assets, 222 indexed sections per language and four historical preview pages. The five edition logs contain 31 chapter corrections and three publication notes.

Per prefix, targeted Playwright checks passed in Chromium (26) and WebKit (17), without retries. The bilingual shelf at 390, 1024 and 1440 px showed one action for the stale preface. Each screenshot matched its counterpart under the other prefix. Followed Essay 52 in both languages and guide Chapter 19 into the closing, then checked the end labels and directory links. This local check excludes hosted CI, physical devices and reader acceptance.

### 21 December 2026 · Earlier local candidate after #118

The Tech Lead checked local archives of `8473d6bf3889056929b1f9294d7891c0018c3c31` while #118 was live. This earlier candidate had five publication notes and was never published.

- On the shelf, the book home and other book cards, keep the original opening link when the restored position points to that exact URL. Preserve distinct section fragments, keyboard focus and the stale-position notice.
- That candidate separated the reviewed chapter corrections from publication notes. It used the completed Pages runs [50656292541](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/50656292541) and [50658705019](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/50658705019) for the two timestamps. A release alone cannot trigger a chapter change notice.
- Check the guide and Volume II status, proof links, end labels, report action and named footer navigation. Preserve the five language editions, existing paths and four PDFs.

### 14 December 2026 · Volume I in both languages

Based on #86 (`beca0a5`). Both editions include 51 texts, eight part openers and a map. The English continuation, chapter reports, search and figures now use the full edition. The export guard rejects private preview labels while preserving the access-control example in Chapter 33. The 293-page Chinese A5-R5 wraps long lines and identifies the printing on page 2. The original 209-page PDF and archived preview are unchanged.

Local checks passed on both root and Pages exports. Each had 182 pages, 17,127 links and assets, 222 search entries per language and 105 Chromium tests. The shared check passed 106 unit tests. The 222 Chinese article headings matched the PDF in order. At 320, 390 and 1280 px, checked English 21 to 22, 48 to 49 and the closing, figure focus return, separate reading positions and the archive exit. Also checked old bookmarks and four negative preview-label cases. Hosted checks, physical devices, Safari and production release remain unverified for this candidate. The contents redesign and font decision are separate.

### 13 December 2026 · Revised reader and A5-R4

This local candidate supersedes the 12 December print and reader proofs. It includes the paired editorial corrections and the Chapter 22 erratum. The weekly report groups by school and course across schools. Figure 22-1 retains its SVG and location with an updated source digest. English reading still ends at Chapter 21. Four archived preview HTML files intentionally link to the published edition. The other 14 preview assets and the 209-page first edition retain their original bytes.

### 12 December 2026 · Reader and print follow-up

Local integration starts from the three-book shelf, bookmark identity, language labels and ordered print checks at `f8f97fd`. It also includes the saved text size fix from `293ceb3` and the public documentation corrections through `35d530c`. Production and local proofs remain separate.

The local reader candidate is `6d3294aad07c1386e362b76b3e7c9dcb5c672d41`. Compare with `a68769d`. The PDF work is isolated at `4b1563d`, navigation and edition controls at `1573554` and search, position proofs and archived trial exits at `6d3294a`. The revised print code is A5-R3. It belongs to the published Chinese source set. Private revisions have no public route in this build.

The section proofs cover the known 13b4a46 edition. A future edition needs its own verified baseline. A matching heading alone never authorises a jump. Chapter search uses public IDs checked against the manifest, including cached indexes. Keep the bilingual availability break after Chapter 21 until additional translations ship.

### 11 December 2026 · Bookmark identity and language controls

Developer, local follow-up to 1c57420. In passage-model, bookmark-store and reader-bookmarks, compare destinations without the source revision parameter, keep language, edition, section and fragment, display the newest saved copy and preserve unrelated stored history. Undo also checks the original href before removing a bookmark. No migration or write on load.

Chapter-language now starts the button and native link names with the visible label. The four exact button selectors in reader and english-edition now include EN. The dialog title stays unchanged. Header-cold-start additionally checks the script-free link name. Passage-tools adds revision and anchor coverage.

Passage-tools 6/6, changed-file lint, site and tools type checks passed. In-memory storage checks covered read-only deduplication, unrelated history and targeted removal. React static markup checks covered both controls in both languages. Browser suites, assistive technology, export and hosted CI were not run. Local handoff to the Tech Lead only, no publication.

### 10 December 2026 · Volume I RC1 browser regression

The local implementation reopens the short reading from both localized directories, preserves the Contents focus through hydration and a viewport change, keeps native fragment links below the header, and keeps the complete script-free phone contents inside the viewport. Search dismisses a reader panel before opening and tracks focus only for the selected destination. The V4 reader footer exposes the existing feedback link on both homepages and the Chinese directory. The English directory has the same 44 px target.

Browser assertions now use the reviewed V4 title, Contents and focus surfaces, the real locale and edition destinations, and the current search identities. They still exercise keyboard and script-free navigation, cancellation, storage refusal and stale values, color contrast, narrow geometry, feedback, the first-edition paper prototype and the actual A5 download. The revision of Chapter 5 is checked through its revised table and figure; the archived chapter retains the interactive paper prototype. No cases or CI requirements were removed.

The release verifier reads the same approved chapter and English pairing metadata as the website, checks both search indexes and their targets, and checks the original and current chapter routes. Content inputs remain the existing 51 Chinese pieces, English preface and Chapters 1–21, and a separate Chapter 48 overview. Chinese Chapter 22 retains the approved input already in the parent commit. The existing 18 Beta files, A5 PDF, dependencies and workflows are unchanged.

The Tech Lead reviews the candidate independently. Only the author may approve publication. Local artifacts record the Git identity, export digests, command results and superseded failing runs. Hosted CI, Safari, Firefox and physical-device verification remain separate.

## Panel

## Review

### 21 December 2026 · Tech Lead · Ready for acceptance (earlier five-note candidate at `8473d6b`)

Reproduced the duplicate preface links on the earlier export at 390, 1024 and 1440 px. The local revision shows one at each width. Followed the last essay into the afterword in both languages and the last guide chapter into the coda. The chapter and reader checks leave existing reading data intact.

- `npm run check` passed including 153 unit tests. `python3 scripts/generate.py --check` passed. Both builds passed `npm run verify:export` with 330 pages and 30,191 links and assets each.
- Per prefix, 22 Chromium and 13 WebKit targeted tests passed without retries. These cover resume and keyboard focus, editions, navigation, update notices, feedback and footer semantics. Chromium also included eight axe scenarios. The first run flagged a nested contentinfo landmark on three surfaces. After correcting it, the final scans reported no violations on those samples.
- A local Pages rehearsal of the exact code revision passed 308 requests. Compared with #118, chapter and PDF identities match. Only the five update logs changed in the additional route manifest. A reverse patch applicability check passed. No production rollback was performed.

Hosted CI, physical iPhone and iPad checks, VoiceOver, reader feedback and independent acceptance are still open.

### 13 December 2026 · Local verification of the follow-up

The revised preface exposed a test that treated the incoming source as the prior edition. The test now uses the released source digest, retains the changed-section and boundary cases and checks that an unknown digest cannot restore a section. Both saved passage links and ordinary refresh and Back at 320 px and 145% passed in Chromium.

Local checks passed with 104 unit tests, 105 Pages browser cases and eight root smoke cases. Each export verified 144 pages and 13,241 links and assets. The independent check collected 222 headings from the 51 exported Chinese articles on each path and found all of them in order on their PDF bookmark pages, excluding the contents. See the [print notes](../../book/print/volume-one/README.md) for the raw text check. Physical devices, hosted checks and publication remain separate.

### 12 December 2026 · Tech Lead local verification

The first browser run exposed a retained search expansion and outdated checks for named links, directory coverage and keyboard order. The mobile jump also scrolled the sheet header. The revised build resets the result grouping on reopen, scrolls only the list and checks the chapter destination and focus. Root and Pages exports each verified 144 pages and 13,242 local references. The local check passed all 104 unit tests and the Pages Chromium run passed 104 tests. An independent loopback check made 118 requests including both print downloads.

The chapter query replay returned the right first result for 147 Chinese and 63 English inputs. A separate replay against draft revisions offered a checked section for 35 of 61 old positions and kept 26 at the chapter start. The A5-R3 check preserved 60 contents destinations and 241 links. The raw text check found no remaining Kangxi radicals. Only the printing identifier page differed in the rendered comparison.

Direction review remains open. Verify physical mobile devices, assistive technology, native PDF search and sharing previews separately. No hosted checks, deployment or public read-back of this candidate have taken place.

### 23 December 2026 · Touch focus and reading settings

The author found a keyboard ring on the Done button during the iPhone walk. WebKit leaves a tapped button unfocused, so focus moved into a panel counted as keyboard focus. The page now records the last input method and hides rings after a pointer. Focus still moves, and the next key shows the ring again.

The author also asked for a second look at the paper and accent choices and approved the result from a before-and-after picture. The colours in the reading palette did not change. Selected rings stay inside the panel as V4 drew them, accent names sit beside their dots, and dark appearance shows dark papers and the lighter accents. The four dark paper samples are slightly stronger than the page itself so that they can be told apart.

The code went ahead of Figma here. The author then approved the drawing, and page 04 of the V4 file now holds the light and dark settings sheets (`1127:999` and `1127:1099`). Page 16 holds the search suggestions (`1127:630` and `1127:703`). The author accepted them on 23 December. Moving the remaining fixed colours and sizes to semantic tokens is separate work.

### Search suggestions, 23 December

Search across the books now opens on suggestions in both languages. The groups are the reader's last place, the three Volume I routes and the two latest revised chapters. The place is hidden when nothing is saved or when the reader is already on that chapter. The first typed character replaces the suggestions with results. The routes and revisions come from the reviewed study data and the published log through `search-index/suggestions-{zh,en}.json`. There is no popularity list because the site does not measure reading. The new styles are a Panda recipe with semantic tokens.

Two details go beyond the drawing. The thinner accent ring applies to every reader search field, and narrow screens hide the keyboard hints for results as well as suggestions. The search sheet inside a book keeps its short prompt because no drawing covers it.

## Integration
