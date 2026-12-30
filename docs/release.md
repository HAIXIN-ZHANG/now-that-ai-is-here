# Pages release and recovery

The release operator is a maintainer explicitly assigned to the release or recovery. That operator coordinates review, Git integration, setting verification, dispatch and observed public acceptance under the owner's applicable authorization. This runbook grants no additional access or publication authorization: preserve the protected public repository, required checks and main-only `github-pages` environment.

Expected URL: <https://haixin-zhang.github.io/now-that-ai-is-here/>. An expected URL or successful build is not evidence that the site is live.

The [series migration](decisions/pdr-007-titles-and-positioning.md#series-identity) changes the project prefix. GitHub [does not redirect Pages URLs on a repository rename](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository). In the same browser on the same origin, the reader retains existing in-app bookmarks and reading history, but external links using the old prefix need updating. Check the repository identity in the release workflow, both language shelves, a deep chapter URL with a passage fragment, all four PDF downloads, the sitemap and the release SHA under the new prefix. If recovery needs older content, rebuild it with the current repository identity and prefix before dispatch.

## CI and manual release

Only a push to main produces a release candidate. CI stamps the tested Pages export with the exact commit, checks the export boundary and retains the archive for seven days. Publishing requires a separate manual **Pages release** dispatch. The release stages that archive without rebuilding. It checks that main still matches the approved revision after staging and immediately before deployment.

### Browser checks while the design evolves

CI runs lint, type checks, unit tests, both static builds and both export verifiers. Browser coverage depends on the event.

| Event | Root | Pages prefix | Release candidate |
| --- | --- | --- | --- |
| Pull request with code or uncertain scope | Smoke | Core | No |
| Documentation-only pull request | Skip browser | Skip browser | No |
| Push to main | Smoke | Core | Yes |
| Manual **CI** run | All | All | No |

The [engineering guide](engineering.md#run-the-tests) lists the commands and explains the tags. Core is every test except the one tagged `@local`. CI includes that one only when someone starts **CI → Run workflow** on a branch. A manual CI run never publishes or qualifies a commit for release.

Before a release, also do the [short Safari run](engineering.md#run-the-tests) on macOS or Linux. It is local and does not replace testing Safari on an iPhone.

A pull request skips the browser tests only when every changed file is documentation: `docs/`, `book/planning/` or one of the root guides listed in [`ci-browser-scope.mjs`](../scripts/ci-browser-scope.mjs). Any other file, or a change that cannot be read, runs them. Pushes to main always run the browser checks, including documentation-only changes.

Playwright defaults to eight minutes per suite and 30 seconds per test. Keep the first failure and trace. Diagnose regressions before adjusting time limits.

## Reader and PDF release checklist

Compare Chinese Chapter 2 with the 16 December 2026 cold-load baseline before each release. Use the local Pages export, a fresh 390 × 844 mobile Chromium context, disabled cache, 40 ms latency, 1,250,000 B/s down and 625,000 B/s up. Take the median of nine navigation loadEventEnd readings. The combined reader update measured 1,096 ms and 1,246,801 transferred bytes, up 115,786 bytes from the prior export. Sum navigation and resource transferSize after document.fonts.ready. The difference includes both typography and other reader changes. Explain a slowdown above 10% in the release report. Keep compressed transfer, decoded size and on-device timing separate. See the [test map](engineering.md).

Before review, check the inputs for every release.

- Recompute the Volume I rows in [published-sections.json](../site/reading-progress/published-sections.json)
  from the live SHA verified against `release.json`. Use full texts in both
  languages, excluding archives and overviews. For each `locale/chapterId`,
  compare the source SHA-256 and [sectionProofs](../site/reading-progress/section-proof.ts)
  in document order. Record the live SHA and differences.
- Update a row only when that chapter changes in the incoming release. Use
  the live row, never the incoming draft. For unchanged chapters keep the
  last distinct published version's proofs. Replacing them with the current
  text would remove the optional return for readers of the earlier version.
  Check that only unchanged sections offer a return and unknown versions
  open at the chapter start.
- Check the archived preview with `python3 scripts/generate.py --check` and
  both export prefixes. Verify archive labels, same-language links to the
  current chapter and onward from Chapter 2 to Chapter 3. Keep all 18 assets
  byte-identical unless the PR explicitly lists the intended changes.
- Whenever generating the revised Chinese A5 PDF, independently collect the
  `h1`–`h4` headings inside each current reader `article` from the matching web
  export, in reading order. Include the preface and closing. The current
  baseline is 51 articles and 222 headings. Compare all of them in order with
  the final PDF body text, excluding the contents. Ignore layout whitespace
  only. Record the extractor, page matches and any differences. Stop for
  review on any omission, reordering or unexplained change in totals. A check
  against print HTML alone cannot catch headings lost in conversion.

## Release gate and manual dispatch

1. Review the actual implementation and resolve findings with its original owner. Merge only after the reviewed PR head passes `Quality`, `Static export (root)` and `Static export (pages)`. Wait for all three jobs to succeed in the latest attempt of the most recent **CI** run triggered by a push to the exact integrated `main` SHA in this repository. Record that SHA, the CI run and its attempt in the release review.
2. Confirm Pages Source is GitHub Actions, the default HTTPS domain has no unexpected custom domain, and the `github-pages` environment still allows only `main`, with no tags. These are operator preconditions; this workflow does not change settings or protections.
3. In **Actions → Pages release → Run workflow**, select **main** and click **Run workflow**. There are no inputs. Verify the resulting run's event is `workflow_dispatch`, ref is `refs/heads/main` and full head SHA is the reviewed integrated SHA. If main moved to an unreviewed revision, stop before dispatch; if an incorrect run was already dispatched, do not accept it as the intended release. Repeat review/checks for the new main before release.
4. Follow staging, freshness, deployment and public verification. The [gate](../scripts/check-pages-push-ci.sh) requires all three successful jobs from the same latest main push attempt. It checks the archive digest, the single tar payload and the commit and base path in `release.json`. The release stages that tar unchanged. Only the environment-gated deployment job has Pages write and OIDC permissions.
   - Missing or expired candidate, or incomplete push attempt? If the approved SHA is still main, choose **Re-run all jobs** on its original push CI run, wait for all three checks and the new archive, then dispatch Pages again. A PR run or manual CI run cannot replace this step. Stop and investigate any integrity mismatch.
   - If **Verify the deployed site** (`public-check`) fails after deployment, the site may already be live. Preserve the evidence and check the public revision. For a transient issue on the same release, re-run only that job. Do not repeat deployment. For a real regression follow [recovery](#recovery-and-return-to-the-intended-release).
5. Record run URL/attempt, exact SHA, actual successful steps, deploy URL and timestamp. A deploy-job success still requires the public acceptance below. Keep current and previous known-good run IDs and their source SHAs for recovery.

Workflow concurrency uses `pages-production`, `cancel-in-progress:false` and `queue:max`; a new run does not cancel a running deployment. GitHub allows up to 100 pending runs, but ordering of starts is not guaranteed. Observe the latest release and never manually cancel an active deploy as a routine release technique.

## Exact public identity and HTTP checks

The public-check job waits for the expected public commit and runs the HTTP smoke helper. To repeat the check independently, use the reviewed source checkout matching the expected release SHA and its existing locked tooling. This matters because the smoke helper compares the public chapter set/hashes against that checkout's canonical reviewed manifest. Do not alter a shared dirty workspace to prepare it; the release operator can use a separate verified checkout.

```sh
npm run release:smoke -- https://haixin-zhang.github.io/now-that-ai-is-here/ FULL_40_CHARACTER_RELEASE_SHA
```

Replace the placeholder with the actual reviewed SHA from the run. The helper
uses cache-busting GET requests, a ten-second timeout per request, and a
90-second deadline for the run. The multi-book candidate allows up to
`70 + chapters.length + english.length + additional.size + practice.size`
requests. With 51
texts per language in Volume I and 154 distinct additional routes, the
limit is 326 requests, plus one for each practice page. The 154 cover 129 texts (54 per language for
Volume II and 21 for the Chinese guide), eight About or Known Issues
pages, five update logs, three directories, five book introductions, two
home pages and the two old bookshelf addresses. The helper accepts the official
Pages origin or explicit IPv4 loopback on the exact Pages prefix and rejects
credentials, redirects and other prefixes. Its default target is IPv4 loopback.
It checks:

- `release.json`: exact full commit, project prefix, version, Chinese source
  hashes and English edition identities, including the distinction between
  full text and overviews. The four PDF entries identify the revised
  and first Chinese editions of Volume I and the Chinese and English A5
  proofs of Volume II. Before stamping, the release builder verifies all
  four files and both Volume II chapter inventories. The smoke check
  downloads each file and compares its SHA-256 with the expected edition.
- Both language homes and directories, the companion pages and all admitted
  reading routes: HTTP 200, document language, edition and source identity
  where applicable, and same-origin assets under the Pages prefix. English
  overviews link to the corresponding Chinese chapters.
- Every Chinese practice page: HTTP 200, language, title and canonical
  address. Each topic page must show the full prompt from its source.
- Five search indexes in the multi-book candidate (`zh`, `en`, `life-zh`,
  `life-en` and `guide-zh`). Each covers its own full texts and checks
  source hashes, routes and heading anchors against the matching edition.
  `verify:export` also checks `site-zh` and `site-en`, the titles in
  practice and on the shelf, and `explanations-zh` and `explanations-en`, the
  text of the practice topics, against their sources and pages.
- An unknown prefixed route: HTTP 404 with bilingual recovery text and noindex.

The helper does not submit issues, follow external correction links, execute JavaScript or prove browser behavior. If propagation gives a mismatch, record the actual result and retry after a short bounded interval; never change the expected SHA merely to match stale public output.

## Public browser acceptance

After HTTP identity checks pass, the release operator uses the actual public site in a browser. Record the observed URL/SHA, viewport, actions/results and relevant evidence separately from local and CI results. Check the chapter set and interface belonging to the expected release SHA; a feature merged on newer main is not automatically part of an older deployment or recovery target.

- Open `/` and `/zh/`, enter Volume I from each and open its directory. Follow the preface → Chapter 1 → Chapter 2 and back, switch languages on a paired chapter, and follow the English links from Chapter 21 to 22 and from Chapter 48 through 49 to the closing. On an earlier release where Chapter 48 is an overview, check its link to the full Chinese chapter instead. Check these paths against the edition range of the dispatched revision.
- For a release containing both betas, enter through each language's shelf.
  In Volume II, switch languages on the same essay and follow 52 → closing
  in both languages. The two Chinese essays without a number follow 29 and
  50, and offer no English page. Open each Volume II proof from About and the series
  footer. Check the language, proof label and page count (258 Chinese,
  351 English). Verify both Chinese Volume I downloads separately.
  In the Chinese guide follow 15 → 16 → 17 → 18 → 19 → coda. Open the
  last three pieces directly from the contents and confirm each shows
  “初稿 · 作者修订中” once below the title. Check that no English guide is offered.
- In one browser, save distinct progress and bookmarks in each available
  edition. Refresh, resume and search in each. Verify English search covers
  the released full texts. Open a hit at its heading and check the book and
  language in the issue preview without submitting it.
- System/Light/Dark preference works and survives refresh when storage is available. Search/share/correction UI renders correctly; inspect the correction preview without submitting an external issue.
- At 320px and a normal desktop width, keyboard focus remains visible, navigation remains usable and the page has no horizontal overflow; code blocks and tables stay within their intended containers. Verify an overflowing code block scrolls locally. Ordinary tables may fit and are not required to overflow.
- An unknown URL renders the bilingual 404 and links back under the project prefix. Check the browser for unexpected console/page errors and failed site asset requests.

The maintained Playwright suite stays loopback-only. A local/CI pass does not replace these observations of actual hosting/CDN behavior. The release operator records acceptance and requests any factual public-status documentation update afterward.

## Recovery and return to the intended release

1. Identify a previously observed known-good release, its source SHA and public acceptance evidence. Diagnose the current failure and preserve the failing run and its logs.
2. Restore the desired source with a narrowly reviewed revert or fix PR. Preserve protected main and required checks; do not force-push, weaken protections or rerun an old release expecting it to pass the latest-main guard.
3. After the replacement reaches main, wait for the same three CI checks on that exact SHA. Dispatch **Pages release** from **main** using the steps above, then verify `release.json` against the new SHA and perform the public HTTP and browser checks.
4. Record the recovery, including the prior known-good evidence, replacement revision, actual release run and public checks. A reviewed revert preserves historical commits; it does not reproduce an earlier artifact byte-for-byte.

Production release concurrency can hold up to 100 pending runs, but start order is not guaranteed. The latest-main checks reject queued releases once main has advanced. A successful action does not replace public smoke checks.

## Local reproduction and output boundary

After the installed runtime/browser prerequisites in the [developer guide](../site/DEVELOPMENT.md):

```sh
NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here npm run check
npm run build:pages
NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here npm run verify:export
NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here npm run test:e2e
RELEASE_SHA=FULL_40_CHARACTER_RELEASE_SHA NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here npm run release:metadata
NEXT_PUBLIC_BASE_PATH=/now-that-ai-is-here node scripts/static-preview.ts
# In a second terminal:
npm run release:smoke -- http://127.0.0.1:4179/now-that-ai-is-here/ FULL_40_CHARACTER_RELEASE_SHA
```

For a local uncommitted implementation check, explicitly label metadata's SHA as the baseline/test identity; it does not make uncommitted files that published revision. Production identity comes from the stamped main push archive verified against the manual dispatch SHA. Stamping requires a fresh export with no existing `release.json`, verifies the actual reviewed manuscript hashes and refuses symlinks, hardlinks, unusual files or hidden content (except an ordinary root `.nojekyll`). Do not upload repository directories, traces, env files, caches or dependencies as Pages content. No source/review file paths, private credentials or machine paths are included in metadata.

## Official action pins and limits

Verified against the official GitHub release/tag API and commit-specific `action.yml` on 2026-11-17:

| Action | Release | Full commit |
| --- | --- | --- |
| upload-pages-artifact | [v5.0.0](https://github.com/actions/upload-pages-artifact/releases/tag/v5.0.0) | `fc324d3547104276b827a68afc52ff2a11cc49c9` |
| deploy-pages | [v5.0.1](https://github.com/actions/deploy-pages/releases/tag/v5.0.1) | `368f82528645a54fb793d4d04e342629a3f51346` |

The uploader is composite and pins its nested upload-artifact to `bbbca2ddaa5d8feaa63e36b76fdaad77386f024f` (v7.0.0); deploy-pages runs Node24. Existing checkout/setup-node/diagnostic uploader pins remain those documented in the developer guide. This workflow follows [GitHub's separate Pages build/deploy requirements](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages); it does not invoke configure-pages or mutate settings. Official top-level pins do not freeze hosted runner images or the runtime patch. Dependency maintenance remains a separate disposition; this pipeline does not resolve or silently accept advisory findings.

## 10 December 2026 · Volume I first release and A5 correction

Volume I was published on 10 December 2026 from
`db8185888bdfa5b16c500a72c3cf7c41e7111c26`. The release includes 49 revised
Chinese chapters, the preface, the closing, eight part introductions and the
book map. The existing Chinese addresses open the current texts. Version
notes link to archived first editions and preserve links to their original
sections. English includes the preface and Chapters 1–21 in full, with Chapter
48 available as an overview.

The corrected 293-page Chinese A5 was verified locally for the existing
`/downloads/volume-one-zh-revised-a5.pdf` address. It uses the published
manuscripts and restores seven subheadings omitted during print conversion.
All 222 headings were checked in order against the corresponding reader
articles. The cover, 35 illustrations and 60 table-of-contents entries were
verified in the corrected PDF. After deploying a revision that includes this correction,
confirm its `release.json` and compare the downloaded PDF with the size and
SHA-256 in [the download metadata](../site/content/volume-one-revised-a5.json).

## 25 December 2026 · Chapter 43 link correction candidate

The AWS link on idempotency keys in Chapter 43 returned 404. Both languages now point to the same practice in the Reliability Pillar. No other text changes. A5-R6 does not change and still contains the old URL. Its label now also names Chapter 43. All 102 Volume I rows were recomputed at `6ecb293b5dd73b79751b37fb626bea506a5dd4f4`, the latest successful Pages deployment in the GitHub record. The public `release.json` was not fetched. Both Chapter 43 rows already hold these proofs. The other 11 differences are the ten rows of the 23 December revision and `zh/p7-restore`, which stay on their earlier versions because those chapters do not change here. A position saved in the earlier Chapter 43 opens at the chapter start. Three of its four sections also offer a return. “日历还得让他自己看” / “Let him look at his own calendar” does not, because it holds the link. Confirm the live SHA against `release.json` before release.

## 23 December 2026 · Volume I web revision candidate

Chapters 5, 44–46 and 48 change in both languages. A5-R6 does not change, and its label names these chapters. All 102 Volume I rows were recomputed against the live `aff7134df75be6afb72c4399f98ed9290ec3d1ee`. The ten incoming chapter rows already hold the live proofs. The only difference is `zh/p7-restore`, which stays on its earlier version because Chapter 40 does not change here. After release, check that unchanged sections in the five chapters offer a return and changed sections open at the chapter start. Generate the update entries from main after the merge, and include them before the release.

## 15 December 2026 · Volume I maintenance release

[Pages run 49351859956](https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/actions/runs/49351859956)
published #88 at `5dbffe3b28dcdfb7c4b18907272c8b208936fbaa`. The public
Chinese Chapter 40 and page 236 of the 293-page [A5-R6](../site/content/volume-one-revised-a5.json)
now say replay starts before the mistaken deletion. The English passage
already gave that sequence. The 209-page first edition is unchanged.
This release did not include the Volume II or guide betas.

Recomputing all 102 Volume I rows at `5dbffe3` against the stored proofs
from `d0572b9720c855b67cdabbfeb0bc1e67958cb28d` found one difference,
`zh/p7-restore`. Three sections matched and one changed. The multi-book
candidate keeps the same Volume I texts as `5dbffe3`, so retain the earlier
row. With progress saved on `d0572b9`, check that the three matching sections
offer a return and the changed section opens at the chapter start.

Dependency note, 15 December. [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w) affects the development dependency `minimatch` 11.0.8 used by lint tooling. A long-lived matcher cache can consume excess memory. Check the resolved tree and update to a compatible patched version (11.0.10 or later in the 11.x line) in a separate dependency review. #88 did not change the lockfile.

## 14 December 2026 · English edition and A5-R5 candidate

Verify both editions have the preface, 49 chapters, eight part openers, a map
and the closing. Check that the English reader continues past Chapter 21,
both languages resume independently and no preview banner appears. The four
archived HTML pages and 14 other archive assets are unchanged from #86.

For the A5-R5 candidate, verify the printing code on page 2, the download
label and `release.json` at `pdfs.revised.editionCode`. Search the downloaded
file for “页面” and check a link from its contents. Page count alone cannot
identify a printing. See the
[reproduction notes](../book/print/volume-one/README.md) for the text layer
and layout checks. Treat a local stamp as rehearsal evidence only.

The 209-page first edition remains at `/downloads/volume-one-zh-a5.pdf`. Its
existing builder and checksum still apply.
