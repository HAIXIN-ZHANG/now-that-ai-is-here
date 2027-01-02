# Engineering

## Code standards

These rules hold for the reading site and its tools. Lint, the type checker and the unit tests enforce the ones marked **checked**. Change a rule here and in its check together.

### System design

Readers meet no server, database or account. Everything they open is a file made at build time, and everything the site remembers stays in the reader's browser.

| Step | Owner | Guarantee |
| --- | --- | --- |
| Manuscripts | `book/` | Approved Markdown. The site never edits it. |
| Load | [`site/content/`](../site/content/) | Order and identity come from the lists, and each current text's SHA-256 from its file. Only the archived first edition, the PDFs and the reviewed figures have a written one, and there a mismatch stops the build. After an edit, `npm run codegen` names the English chapters that are behind, any glossary mark, explanation or margin note that lost its words, and any figure whose numbers came from a paragraph that changed ([`figure-sources.json`](../site/content/figure-sources.json)). |
| Or load from the backend | [`backend-content.ts`](../site/content/backend-content.ts) | Only with `CONTENT_API` set. The courses and the text of every chapter come from there ([below](#build-from-the-backend)). |
| Build | [`site/app/`](../site/app/) | Next.js writes static HTML, search indexes, feeds and the sitemap to `site/out/`. |
| Verify | [`verify-export.ts`](../scripts/verify-export.ts) | Reads the export and checks pages, links, figures, search and language. |
| Release | [`release-metadata.ts`](../scripts/release-metadata.ts), [`public-smoke.ts`](../scripts/public-smoke.ts) | Records the commit and hashes, then checks the live site against them. See the [release guide](release.md). |

- Fail the build when content is wrong. Never publish a page with a missing or guessed value, and name the source and position in the error.
- Read outside data as `unknown` and check it before use. This covers search indexes, stored positions and settings.
- Treat browser storage as optional. A blocked or damaged store must leave the page readable.
- A public URL, heading ID or storage key is a promise to returning readers. Keep the old one working when it changes.

### Build from the backend

```bash
CONTENT_API=http://127.0.0.1:8000 npm run build
```

`codegen` asks the backend once for everything a reader may open and keeps the answer in `.artifacts/content/`. All pages of a build come from that one answer. `verify:export` and the browser checks need the same `CONTENT_API`. Without it nothing changes: the site reads `book/`. CI and the live site do that, because the backend is not online yet.

- **From the backend:** the checklists, directions and project of 动手做 with their order and tags, every topic, and the text of every chapter.
- **From this repository:** pictures and their places, links, addresses, the chapter lists, the notes beside a book, the first edition of Volume I, glossary marks and the update logs.
- **A hidden topic or checklist** is left out of every page, list, count, search index and feed. So is a locked one, until there is a page for it. An overview prompt that names either goes too. A sentence in another topic that names it stays.
- **A version of the project with no open topic** goes away too, and the others keep their numbers.
- **A page that only one language has** links in its footer to the first practice page of the other. `verify:export` compares each of these links with the exported pages.
- **A hidden or locked chapter stops the build**, and the error names it. Pictures, numbers and links hang on the chapter list, so take the chapter out of the site's list too.
- **If the backend does not answer, the build stops.** It never falls back to `book/`, which still holds what is hidden.

### Layers

A layer may import from the ones above it in this table, never from the ones below (**checked**).

| Layer | Folder | Holds |
| --- | --- | --- |
| Data and browser state | `site/config`, `site/content`, `site/reading-progress`, `site/theme` | Books, languages, paths, loading, search, saved places, appearance and text size. These folders may use each other. |
| Shared controls | `site/components/ui` | Controls that know nothing about a book or a feature |
| Features | `site/components` | Reading, search, practice and page parts |
| Pages | `site/app` | Routes, metadata and the document frame |

### Add a work

[`works.ts`](../site/config/works.ts) registers every section and every work except Volumes I and II, which [`books.ts`](../site/config/books.ts) still describes. `npm run codegen` checks it and writes the published part to `published.ts`. The site imports only that part (**checked**), so a draft cannot reach a page or a browser script.

1. Add the record to `works`. Its key is the stable ID. The ID and `path` never change after publication, because links, reading places and bookmarks use them. Title, order and section can change.
2. Declare the work's own `rights`: licence, author and year. Without them the build stops, for a draft too. Nothing inherits the books' licence.
3. Put the texts in `book/editions/<id>/<language>/` and the two notes in `book/editions/about/`, and list them all in [`index.json`](../book/editions/index.json) in reading order.
4. Keep `visibility: 'draft'`. This hides a work from the site, not from GitHub: this repository is public, so text that must stay private does not belong here. Keep a draft's cover out of `site/public`, which is copied whole. The build stops if it finds one there.
5. To publish, move the cover into `site/public/covers/`, change the word to `published` and run `npm run check`. The type check names the home page lists that need a line about the work. Then update the lists of published books in the tests, `verify-export.ts` and `public-smoke.ts`. They are fixed on purpose, so that no work is published by accident. A new chapter needs none of this. An essay added inside Volume II takes the next free file number, a `number` of `null`, a label such as 新添 and a slug of its own, so that no other address moves. Its translation can follow later. A new title may need `npm run heading-font`.

**A second language is content and one record.** Every page, link, search result and check reads the register, so nothing opens until the record changes (**checked**), and then the whole edition must be there. The English edition of the guide opened this way:

1. Put the 21 texts in `book/editions/guide/en/`, `00.md` to `20.md`, and the two notes in `book/editions/about/`: `guide-en.md` and `guide-en-known-issues.md`.
2. List them in `index.json`: one row in `books`, 21 in `entries` and two in `about`. Each text keeps the slug, kind, number, part and `draft` of the Chinese one, and has its own title, part title and label: Preface, Chapter 1 to 19, Afterword. Rows for an unregistered language are ignored, so the texts can arrive in batches while the site stays as it is (**checked**). List each file in the same change: a test refuses a file without a row. A registered edition with a piece missing stops the build (**checked**).
3. In `works.ts`, move the title and cover from `named.en` to `editions.en`, and add its short name, `scope`, `status` and `stage`.
4. `drafts` in the same record names the texts that open with a draft notice, in every language. When a text is reviewed, remove it there and in both languages' rows.
5. Correct the places that say there is no such edition: the other language’s known issues, `README.md`, `reader-roadmap.md` and `roadmap.md`. Add an update note in `published-log.ts`, dated on the day of release. It also makes the row in the table of all updates. Without it the edition’s own update page says “No updates yet”. Then add the edition to `lasting` in `public-smoke.ts`, which keeps it from disappearing later.

A work opens in the shared reader below `/books/`. Another address or a new section page needs its own route and an accepted design first.

**A book on the shelf is one folder, and needs no code change.** The folder name is its ID and its address, `/books/<id>/`, and never changes after publication. Private books live in `.local/shelf/` of the main checkout, which git ignores and every worktree shares. Only the server that `npm run shelf preview` starts reads that folder. A build never does (**checked**).

1. `npm run shelf new "书名" paper-boat` makes the private folder. The address is optional, but choose it before publishing. With a finished manuscript, start with `npm run shelf import ~/Desktop/story.docx "书名" paper-boat` instead. It shows how it would split the file, writes the private book after a typed yes, and never changes the file:
   - Word (`.docx`) splits at heading styles, Markdown at `#` headings outside code blocks. The chapters are the highest level that has more than one heading, and `level=2` chooses another. A Word file without heading styles and plain text split at lines such as 第一章, 序, 番外 or Chapter 1;
   - text before the first heading becomes the preface. Lines there that only name the book or its author, or use Word's Title style, are left out and listed. Bold, italics, footnotes and tables in Word are lost, and the command counts them;
   - a line of marks such as ＊＊＊, or the line that Word draws in its place, becomes a break between scenes. The command says how many it read, to compare with the manuscript;
   - it stops at an empty chapter, two chapters with one title, and any picture, because a chapter cannot hold one.
2. Write one file per chapter and language: `zh/01.md`, `en/01.md`. The number is the chapter's address for good, and `00` is a preface. The first line is the title. A `.txt` file works too, one paragraph per line. The commands name every file they do not take, such as `1.md`, and the name it needs. `publish` refuses a chapter with a title and no words below it, even if a break between scenes stands there. One language is enough.
3. Fill in `book.json`: a one-line description per language, `category`, `authorPart` (`lead` for 作者主创, `support` for 作者辅创; the author decides), `finished` (`true` once the last chapter is written, or `{ "zh": true, "en": false }`), and the book's own `rights`. Missing rights stop the build. A cover is optional: `cover.webp`, or `cover-zh.webp` and `cover-en.webp`, below 1 MB. These are optional too:
   - `tags`: up to six keys, such as `["mystery", "history"]`;
   - `series`: `{ "id": "harbour", "place": 2 }`;
   - `origin`: `original`, `continuation` or `translation`. The last two need a `credit` naming the source, in a language that is published. A credit is not a permission, so settle the rights first;
   - `note`: what a reader may want to know before starting, per language;
   - `places`: `{ "13": 2 }` shows `13.md` as chapter 2, for a chapter written later that belongs earlier. A published chapter keeps its number. To change it, withdraw the chapter and publish it under a number that was never used.
4. `npm run shelf preview` shows the private books at the addresses it prints. `npm run shelf:samples 12` shows the shelf at `/zh/shelf/` with that many invented books instead, to look at 1, 3, 12 or 200. They live in a temporary folder that goes when the preview stops.
5. `npm run shelf publish paper-boat 01 02` shows everything that becomes public and what stays private, and writes to [`book/shelf`](../book/shelf/) after a typed yes. A script adds `-- --yes`. Run it again for a later chapter or a correction, or with `details` instead of chapter numbers when only `book.json` or the cover changed.
6. Check what a push would make public, as below. Read the list that `npm run codegen` prints, then run `npm run check`. The list, the counts, search, sitemap and release checks all follow the folders.

Names live once, in Chinese and English, beside the books. [`categories.json`](../book/shelf/categories.json) holds the shelf's categories, and [`shelf-section.ts`](../site/config/shelf-section.ts) the same ones in the same order. `tags.json` and `series.json` can also have a copy in the private folder: publishing a book copies only the names it uses. An unknown key stops with the closest ones, and `npm run shelf tags` counts the books behind each. Tags marked `topic` in [`tags.json`](../book/shelf/tags.json) are the few that the shelf's filter offers, so adding one is a deliberate edit there. Every other tag is free: `npm run shelf tags moving 搬家 "Moving house"` adds one. Change a name freely; it is never part of an address, a reading place or a bookmark. Languages, chapters, length, and reading time are read from the files, so never type them. The mark 新 is worked out too: 30 days from a book's first day, and for a serial again from its last chapter once it is complete. `"hot": true` in `book.json` shows 热 in its place. Only the author decides that.

**Nothing in this repository is private.** A file here can be read by anyone from the moment it is pushed, whatever the site shows, and Git keeps it after a later deletion. A check on GitHub comes too late. So before every push with a book in it:

1. `git status --short book/shelf` and `git diff --staged --stat` list only files that `publish` named.
2. `git diff --staged` shows only text, names and notes you want strangers to read. Look at each cover too.
3. The commits not pushed yet are clean as well: `git log --stat origin/main..HEAD -- book/shelf`. Removing a file in a later commit does not remove it from an earlier one.

Publishing builds and checks the whole shelf in `.artifacts/shelf/` and exchanges it at the end, so a failure changes nothing. One command at a time works on it: `.artifacts/shelf/lock` names its process from the first look at the public shelf until the change is written or refused. Only the call that took it gives it back; the process number is there for the message alone. A killed command leaves that file, and the next one says to delete it, because it cannot tell safely whether it still counts. If the exchange itself was interrupted, `npm run codegen` stops too, and after that `npm run shelf` puts the old shelf back. Copy nothing into `book/shelf` by hand. The private preview keeps copies of its pages in `site/.next/dev`. It clears them when it stops, and after a killed preview the next build or check does.

[`shelf.test.ts`](../tests/shelf.test.ts) covers these cases with invented books. Nothing beyond them is promised:

- `book/shelf` refuses an unknown field; a loose or hidden file, a link or a folder where a file belongs; a folder with a chapter's or a cover's name; any PDF, because nothing makes or serves one for these books yet; and a cover that is broken, has the wrong ending, or holds metadata or data after the picture;
- a language without a public text takes no title, line, note, credit or cover from the private book, also after it was withdrawn, restored and withdrawn again. Its notice keeps the last title that was public. The author's name is public in both languages for every book;
- a published number refuses a text with another title and fewer than a fifth of the same paragraphs. A text that passes counts as a revision, so a stranger under an old title is for the author to see;
- a withdrawn number is refused for any new text. 02 and 002 are one chapter, and a second spelling is refused;
- two processes at once: the second is refused while the first one is still reading.

[`release-metadata.test.ts`](../tests/release-metadata.test.ts) refuses an export whose `shelf-files/` lacks a file of the present shelf, has another content, or also holds an old cover or a note.

A language counts as finished for readers when its last chapter is written and every chapter is out. While a written chapter is withdrawn it is not, and its page says that the book is written to the end with chapters missing for now. Restoring them, or deleting them from the private folder and publishing `details`, makes it finished again. Each language has its own dates for its first chapter, its latest new chapter and its latest correction. A new chapter takes an unused number, and `places` says where it stands.

**To take something back**, run `npm run shelf withdraw paper-boat 04`, with `en/04` for one language or `all` for the whole book. It removes the texts. A whole book also loses its cover, description, search and sitemap entries. The addresses stay with a short notice, their numbers are never used again, and saved places and bookmarks lead to the notice or the book. This takes effect with the next release. It does not take back what was already pushed: the text stays in Git history and in every copy made since. To bring the same text back to its address, run `npm run shelf publish paper-boat 04 restore`, or `all restore` for everything withdrawn. Old links, saved places and bookmarks work again, and it counts as a correction. **The command does not check that it is the same text.** The withdrawn one is gone, so that rests on the author, and the listing says so.

The shelf opens by itself with its first published book, and closes when the last one is withdrawn. `codegen` tells browser code only yes or no, as `shelfIsOpen`. The page `/zh/shelf/` shares its [route file](<../site/app/(preview-zh)/zh/[[...section]]/page.tsx>) with the Chinese home page, because an export refuses a route without a page. `shelfList()` in [`shelf-books.ts`](../site/content/shelf-books.ts) gives it its rows, and [`shelf-list.ts`](../site/content/shelf-list.ts) sorts, filters and searches them in the browser.

### Design system

[Figma](decisions/pdr-011-figma-first.md) decides how something looks. Code gives each decision one name.

| File in `panda/` | Defines |
| --- | --- |
| [`tokens.ts`](../panda/tokens.ts) | Colour, type, spacing, size and motion roles |
| [`reader-palettes.ts`](../panda/reader-palettes.ts) | Paper tones and accents, with their contrast checked by tests |
| [`foundations.ts`](../panda/foundations.ts) | Elevation, dialog shade, stacking order, easing, the hover, pressed and focus states, and other values that recipes share |
| `*-recipes.ts` | The look of one component or page part, using the names above |

- Recipes hold no raw colours, including named ones such as `black`, and no numeric stacking order (**checked**). Name the value first, by what it is for.
- Add a new colour, shadow, curve or size only after it is accepted in Figma. Reuse an existing name when the purpose matches.
- Put styles in a recipe. Inline `style` is for a value known only at run time, such as progress.
- Dark appearance, text size, reduced motion, keyboard focus and a 44 px touch target are part of every control.

Use a shared control before writing a new one (`button` and `dialog` elements outside `ui` are **checked**).

| Need | Use |
| --- | --- |
| An action | `Button`, or `IconButton` with a label when only an icon shows |
| The page's one strong link | `PrimaryLink` |
| The link up one level | `BackLink` |
| Copy text, with a fallback | `CopyButton`, `ManualCopy` |
| A modal or sheet | `Dialog`, which owns Escape, outside clicks and focus |
| A tick box | `CheckBox` |
| A list of chapters or steps | `RowList`, `Row` |
| Continue or next place | `PlaceCardBody` |
| A decorative icon in the text colour | `MaskIcon` |

Move a control into `ui` when a second feature needs it, not before. It takes plain props and children, and imports no feature.

### Functions, components and names

- Complexity stays at 35 or below and a function at 170 lines or below, not counting blanks and comments (**checked**). These are ceilings. Split earlier when a part has its own name.
- A component draws one thing. Move browser listeners and timers into a hook named after what the reader gets, such as `useReadingArrival`.
- Keep `any` and `@ts-ignore` out. A disabled lint rule covers one line and says why. Compare with `===`. `== null` may cover both null and undefined (**checked**).
- Put interface words for both languages side by side in one typed table, so a missing translation fails the type check.
- Name files after what they hold, in lower case with hyphens. Comments explain why, in English.
- Delete replaced code in the same change. Git keeps the history.

### Checking a change that should not be visible

Build the base revision and the change with the same prefix. Compare the compiled CSS and every exported page after removing build hashes. Then run the whole browser suite once in Chromium. Differences need an explanation, not a new baseline.

## Reader checks

Test what each area should show and what each function should do. Do not test exact pixels, animation frames or timings, because screens and fonts differ (author, 27 December 2026). Name a place by the paragraph being read, and check that a heading is on the screen and not covered. The [release guide](release.md) owns production checks, dispatch and recovery.

### Run the tests

Run from a clean task worktree with Node 24, npm 11 and the [locked dependencies](../package-lock.json). A fresh worktree may pick up an incomplete parent `node_modules`. If setup is needed, obtain approval before `npm ci` or browser installation. Use `npm run test:e2e:install` for Chromium and `npm run test:e2e:install:webkit` for WebKit, Safari's engine. Repeat the WebKit install after replacing dependencies.

**While working,** build once and run only the affected tests in Chromium:

```sh
export NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here
npm run build:pages
npm run test:e2e -- tests/e2e/search.spec.ts
npm run test:e2e -- --grep 'part of the test title'
```

**Before a release,** run the whole suite once in Chromium at the Pages address, then the short Safari run. The root address gets only a build and its export check:

```sh
npm run check
python3 scripts/generate.py --check

NEXT_PUBLIC_BASE_PATH= npm run build
NEXT_PUBLIC_BASE_PATH= npm run verify:export

export NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here
npm run build:pages
npm run verify:export
npm run test:e2e -- --workers=2
npm run test:e2e:webkit -- --grep @safari --workers=2
```

Each build replaces `site/out/`, and the browser tests use the export that is there. Keep the prefix the same for the build, its check and the tests. Run one browser command at a time: [Playwright](../playwright.config.ts) starts its own server on 4179.

| Tag | Meaning |
| --- | --- |
| `@safari` | Depends on the browser: Back, reload, saved places, search, menus and touch. The short Safari run. |
| `@smoke` | The essential journeys. CI also runs them at the root address. |
| `@local` | Left out of CI for pull requests and `main`. The computer sweep with 200% text, and the shelf page with sample books, which starts a development server on 4402. |

Add a test when a reader would notice the fault and no other test would. Use one phone size and one computer size from the [shared helpers](../tests/e2e/reader.ts), and one book and language, unless the case is truly different. Prefer the export check or a unit test when no browser is needed.

### Reproduce a failure

| Symptom | First check | Evidence to keep |
| --- | --- | --- |
| Text or translation missing | Check source and edition hashes, then run the unit tests. | Edition, slug, source revision, first mismatch. |
| Links break only on Pages | Match the prefix used by the build, verifier and browser. Inspect the exported href and fragment. | Requested path, redirect, target ID and HTTP status. |
| Returning opens the wrong place | Save a bookmark in one edition. Visit another and return. Repeat with storage denied. | Edition, local test key and resulting URL. Keep personal storage out of reports. |
| Text disappears on paper | Test both system preferences with light, dark and automatic site appearance. Measure computed text against the actual background. | OS preference, appearance, tone, accent, RGB pair and ratio. |
| A control cannot be used | Inspect its visible label, accessible name, landmark and focus return. Confirm with a keyboard and screen reader. | Trigger, result, browser and failing rule. |

Start with the first failure and its trace in `.artifacts/playwright/`, and keep the trace before the next run. Reproduce with the same prefix and screen size. Keep retries at zero.

### Coverage and limits

- CI follows the [browser matrix](release.md#browser-checks-while-the-design-evolves). Check all three jobs in the same attempt.
- Nothing automatic measures page weight, font loading, layout shift or animation. When a change could affect them, check it by hand. Colour contrast is checked from the tokens and by the automatic accessibility scan. Investigate its serious and critical findings.
- The heading font is a subset of Source Han Serif CN Bold 2.003 in two files. The first, [`VibeHeadingSerif-Bold.woff2`](../site/public/fonts/), holds the characters of the site's own titles and stays under 150,000 bytes. The second, `book/shelf/titles.woff2`, holds what the published shelf titles need besides. Only pages that show shelf titles name it, with a `unicode-range`, so a browser loads it only for its own characters. The same titles always give the same bytes. The [writer](../scripts/font-subset.ts) uses the font reader inside the locked Next.js. It gives Latin text in any language but Chinese the narrow curly quotes of the same font, so English needs the right `lang`. When two branches have each built the font, take either file and run `npm run heading-font` on the combined code.
- `npm run shelf publish` and `withdraw` build the second file as part of the same change, from public titles alone. The shelf refuses a file with any other character, because it could come from a private title. `npm run heading-font` builds both files again, and is needed only when a title of the three books, the landing page, the practice page, the table of updates or the reading routes changes, or the name of a checklist. The source font stays outside the repository: put it in `.local/fonts/` of the main checkout or name the file. The command stops unless its SHA-256 matches.
- Without the source font, or for a character that it lacks, a shelf title is set whole in the reading font, never half in each. `npm run heading-font -- --check` lists those titles. The private preview builds a file of its own in `.artifacts/shelf/`, and removes it when it stops. `verify:export` checks the titles of the three books and the landing page. The name “Vibe Heading Serif” is ours because the licence reserves “Source”. Keep the OFL text verbatim beside the font.
- The Chinese home page has a third font, [`MaShanZheng-Home.woff2`](../site/public/fonts/), for the name 随便写 and the shelf banners: a 19 KB subset of Ma Shan Zheng under the SIL Open Font License, loaded by that page alone. It holds the characters of `brushLines()` in [`home-page.ts`](../site/content/home-page.ts) and no digits. A test stops a line with a character it lacks. Reword that line, take a new subset, or mark the book `serif` and run `npm run heading-font`, which sets its lines in the font of the headings.
- A shelf book needs nothing new for the home page. It stands first there with its title and plain colours until `home-page.ts` gives it a line, two colours and a place. The line of the day comes from a list in the same file, and a test finds each one in its published text.
- `verify:export` also reads what search engines and chat apps read, from the exported HTML alone ([check](../scripts/search-information.ts)). Every canonical page needs its own title and a description. Language links must point both ways. Structured data must be valid, escaped, linked to published pages and visible on the page. It must never claim ratings, dates, prices, ISBNs or a course.
- The project pages in each language and 动手做 have their own 1200 × 630 sharing pictures. They are in `site/public/share/`, and [`share-images.ts`](../site/config/share-images.ts) names them with their text alternatives. A book shares its cover until it has a picture there too.
- The Safari run is local, outside CI. The places that need it are in [`places.spec.ts`](../tests/e2e/places.spec.ts). After a reload or Back, the reader corrects a stale position only for the same history entry and URL. What the reader does first takes priority. Without the Navigation API or access to `sessionStorage`, the browser restores the position itself and can lose a recent scroll.
- These results do not verify Safari on a real device. The iPhone walkthrough and VoiceOver checks still need separate evidence. With VoiceOver check home, contents, a chapter, reading settings and search. Record announced titles, controls, focus movement and where focus returns on close. Keep these observations separate from automated scans.

## Preview a build

To look at a verified Pages export without running the browser tests, start the [static server](../scripts/static-preview.ts) from that build's root. Choose a free loopback port. If a port is taken, find out who owns it and never stop someone else's server.

```sh
node --input-type=module -e "import {createStaticPreview} from './scripts/static-preview.ts'; await createStaticPreview({basePath:'/now-that-ai-is-here',port:4562})"
```

A local preview does not establish which version is live. Compare the shelf with and without reading history. Check keyboard focus during progress loading, then check that opening a book without reading does not reorder Continue.

## Print proofs

Use the [Volume I print guide](../book/print/volume-one/README.md). Choose a fresh output name for each proof and keep it outside public assets. The original 209-page Chinese edition uses macOS, Swift/PDFKit, local Chrome, the specified fonts and Python with [pinned pypdf](../book/print/volume-one/requirements.txt). The first command checks the 51 inputs without printing. The second typesets that edition.

```sh
node book/print/volume-one/make-volume.ts --check-inputs
node book/print/volume-one/make-volume.ts --stage proof-1
```

Read `.artifacts/print/proof-1/volume-one-zh-a5.pdf` and its `source-map.json`. Check the 54 contents entries and the facing choices on pages 42–43 before the results on 44–45. Chrome timestamps can change regenerated bytes.

The revised 293-page Chinese edition is A5-R7. Its [print guide](../book/print/volume-one/README.md#a5-r7--revised-edition) has the replay command, and the earlier printings. A changed manuscript needs fresh typesetting.

For a new revision verify the [edition digest](../site/content/volume-one-revised-a5.json), all 60 contents destinations and the ordered headings of all 51 matching reader articles against the PDF body. A5-R6 and A5-R7 have 222 headings. Check unnormalised text, figures and captions. Keep the original download unchanged. Use the Volume II tools below for its R4 proofs. Never substitute either Volume I script.

## Reprint Volume II on A5

Use the repository root, Node 24 with this checkout's locked packages (Playwright 1.65.1), local Chrome, and Python 3.10 or later with the [shared print pin](../book/print/volume-one/requirements.txt) (pypdf 7.4.2). The reference render used macOS, Chrome 159.0.8154.108, Songti SC, PingFang SC, Georgia and Arial. A missing font or a different browser can change the layout. No running website, previous proof, private handoff directory or agent runtime is an input.

Check the Python environment first. If the pin is missing, get installation approval before preparing a separate environment with `python3 -m venv .artifacts/print-env` and `.artifacts/print-env/bin/python -m pip install -r book/print/volume-one/requirements.txt`. Set `VCTW_PRINT_PYTHON=.artifacts/print-env/bin/python` for that shell. The print commands themselves work offline.

```sh
proof=proof-1  # choose an unused lowercase name
python="${VCTW_PRINT_PYTHON:-python3}"
"$python" -c 'import pypdf; print(pypdf.__version__)'
node book/print/volume-two/render.ts "$proof"
"$python" book/print/volume-two/finish.py "$proof"
# Optional macOS samples, using the system Swift toolchain and PDFKit
swift book/print/volume-two/samples.swift "$proof"
```

- [Render](../book/print/volume-two/render.ts) reads the two R4 editions from the tracked catalogue and checks the source hashes, chapter order and covers. R4 of 1 January 2027 prints the new pen name on the cover and page 6. Its texts are those of R3, at `d493b46`. The website has added essays since, so replay it in a checkout of `4ffb5f3e` with the current `book/print/volume-two/` and the two Volume II covers. A new edition needs a new review. Never use the raw Chrome files for distribution.
- [Finish](../book/print/volume-two/finish.py) repairs the Unicode copy map without changing the visible drawing streams. It checks the title, A5 size, running heads, page numbers, embedded fonts, 54 chapters per language, their full text ignoring whitespace, contents links both ways and the sets of source URLs. Find the PDFs and audit JSON in `.artifacts/print/volume-two/$proof/final/`. Expect 258 pages in Chinese and 351 in English.
- `sameLayoutBytes` compares the complete binary against the checked R4 proof after masking only the two UTC timestamps. This covers the original layout and full-width Chinese quotes without requiring a second PDF parser. A mismatch stops the command and leaves the output for inspection. Check browser and font versions, page edges, quote widths and pagination before considering a new reference. Do not update a reference just to pass the check.
- The [optional sampler](../book/print/volume-two/samples.swift) renders 12 pages per edition to `final/samples/`, including Chinese page 130 and English page 200. Without PDFKit, inspect those pages, the cover, contents, preface and final page in a local PDF viewer. Preserve the audit and SHA-256 values. A local print proof has no publication effect.

## Before release

1. Compare the full candidate to its target, including generated output. Verify [published section proofs](release.md#reader-and-pdf-release-checklist) and all four [PDF downloads](../site/content/downloads.ts). Run the [release checks](#run-the-tests) above. Record gaps, including real-device checks.
2. To rehearse locally, start with a **fresh, unstamped** Pages build of the clean candidate. Run the first block after the browser suite exits. In a second terminal at the same revision, run the second block. The [metadata writer](../scripts/release-metadata.ts) refuses an existing `release.json`.

   ```sh
   RELEASE_SHA=$(git rev-parse HEAD) NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here npm run release:metadata
   NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here node scripts/static-preview.ts
   ```

   ```sh
   npm run release:smoke -- http://127.0.0.1:4179/now-that-ai-is-here/ "$(git rev-parse HEAD)"
   ```

3. The [smoke check](../scripts/public-smoke.ts) downloads each file in `release.json` under `pdfs` and verifies its SHA-256. Expect `revised` and `first` for Volume I, plus `lifeZh` and `lifeEn` for Volume II. It also checks the proof link and label on each Volume II About page and in its footer. Every practice page must open with its own title and canonical address, and every topic must show the full prompt from its source. After an HTTP 5xx it reads the same address once more, a few seconds later. The address passes only if that read succeeds, `release.json` then names this release, and the page passes every check. Up to three addresses in one check may recover this way, and the output names each with both reads. A fourth fails the check. A missing page, wrong release or wrong content fails at once (the author, 1 January 2027). A pass is a sample at one moment: only `release.json` names the release, so it does not prove that every cached page came from it.
4. Check the reviewed PR head and then the integrated main SHA separately. The latest push CI attempt on that main must pass Quality and both Static export jobs. Confirm repository protections and the deployment environment. Keep author approvals for merge and release separate.
5. Record the last known-good release run, SHA and public checks before [manual dispatch](release.md#release-gate-and-manual-dispatch). Dispatch only for the approved SHA. Verify [live identity and HTTP responses](release.md#exact-public-identity-and-http-checks) and [browser journeys](release.md#public-browser-acceptance) after deployment. Stop on any mismatch.
6. Preserve the failed run and follow the [recovery process](release.md#recovery-and-return-to-the-intended-release). The [Pages workflow](../.github/workflows/pages.yml) rejects stale revisions. Review the fix or revert and repeat steps 4–5 for the replacement SHA.

### A practice topic's text and tags

**Tags.** Every topic in [`practice-catalogue.json`](../site/content/practice-catalogue.json) needs both, as [the roadmap](roadmap.md) defines them. The build stops with the topic's name when one is missing.

- `"level"`: `beginner`, `intermediate` or `senior`. The checklist and the topic's page show it in words.
- `"advice"`: `first`, `common` or `later`. `first` draws a ring round the number. A list where every topic comes first, or none does, has no rings.

**Text.** Put it in the topic's own file, after the front matter and before `## 主题`, under the heading `## 讲解`. The loader cuts it off before it builds the prompt, so the prompt and its version mark stay the same. A topic without a text needs nothing. [`topic-text.ts`](../site/content/topic-text.ts) reads it and stops the build at anything the page cannot show.

- Use `###` for its headings, at least one. They become the list 这一页 and the addresses on the page.
- Paragraphs, bold, `code`, links, lists and tables work as usual. Every code block names its language. Lines that start with `$ ` are commands, and `diff` blocks mark what was added and taken out.
- What an example prints follows it: a paragraph with only `打印出来：`, then a ` ```text ` block. The page puts both in one box.
- `npm test` runs every ` ```js ` block alone and compares what it prints. Write ` ```js continues ` for a block that needs the ones before it, back to the last one that stands alone, and ` ```js not-run ` for one that must not run.
- ` ```picture ` draws one of two figures. A conversation has a label on its first line, then `你：…` and `AI：…`, then `—— label ——` and the lines that are still in front of the model. A row of pieces has them on one line, separated by `｜`, with the caption below.
- ` ```html copy ` gives an example a copy button, for code that the reader takes somewhere else. ` ```live ` with the word `sign-up` puts the enrolment card there, which works when it is pressed. [`sign-up-card.tsx`](../site/components/practice/sign-up-card.tsx) draws it.
- The page counts the reading time: 300 Chinese characters a minute, 600 characters of code, rounded up.

**The topic at the door.** A checklist with `"leadsTo"` holds one small topic. The first page of 动手做 opens with its card, and its own page goes back there and on to the first topic of the list or project that `leadsTo` names.

**Words.** Every word of the topic page, the checklists and the first page of 动手做 that is not in a topic's file is in [`practice-words.ts`](../site/config/practice-words.ts), once for each language.

### Practice prompts

These checks are for changes to `book/practice/zh`. They need no extra tools.

- **Shared teaching rules, or a topic's steps, changed:** try one topic in fresh chats with two different models, one of them small.
  - The learner answers wrongly; says "I don't know"; asks what an unfamiliar command means; claims a step is done without output; cannot send a screenshot; and asks for the code.
  - The learner also comes back with a card holding an unseen result, with a card from another topic, and with only the progress line.
  - Read only what the teacher asks and whether it lets the learner through. For a change to the shared rules, run the same chats on the old text first.
  - One reply per situation shows that a fault can happen, not how often. This is simulation, never reader evidence.
- **A topic moved to another folder:** the page row (`where`), the prompt and the previous topic's closing line must agree. The unit test compares only the first two.
- **Clean installs from npm:** do them only when a tool's major version, a scaffold command or a configuration text changes, not on every release. Record versions, output and behaviour.
- **Length:** the shared rules stay at about 2,500 characters. A new rule replaces or merges an old one.
- **Tell readers what is new:** [`practice-updates.json`](../site/content/practice-updates.json) holds the day each topic went live or changed, and a short fingerprint of each part a reader follows: the whole 步骤 table, the starting code, 学完能做到, the facts at the top (`need`, `time`, `out`), and what it says about cost and clean-up. `npm run check` fails while the topics and this file differ. In the change that goes live, run one of these and commit the file:
  - `npm run updates` lists what differs, and names the parts that changed in each topic. It only reports. The check is the gate.
  - `npm run updates 2027-01-05` records all of it under the day of the release: 新增 for a new topic, 改过 for a topic where any of those parts changed. If the release moves to another day, change the date in the file.
  - `npm run updates wording` accepts new words without telling readers, when nobody who did the topic has anything to redo.
  - Topic ids after either command limit it to those topics. A day in the log takes more topics.
  - Other changes, such as a re-check, the page text above `## 主题`, the shared instructions or the notes marked 只给 AI 看, need nothing. A deleted topic leaves the log with the next release.
  - The table of all updates, the home page, the first page of 动手做 and the marks on the checklists all read this file. The books' rows come from their own published logs. A line of another kind, such as the opening of a section, goes into `handWritten` in [`all-updates.ts`](../site/content/all-updates.ts) once the author has read the words.
