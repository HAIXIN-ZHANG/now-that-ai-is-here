# Reader checks

Start with the failure a reader would notice. The [release guide](release.md) owns production checks, dispatch and recovery. The [task queue](tasks/README.md) tracks T-023. Use a check from an open draft on its own branch until it lands.

## Reproduce a failure

Use the Node version in `.nvmrc` and the locked dependencies. Run these commands at the repository root in an isolated checkout. Check that Chromium is available and port 4179 is free. A build replaces the previous export. If changing prefixes triggers a Turbopack cache conflict, use separate clean worktrees. Finish checking one prefix before building the other.

```sh
npm run check
npm run build
npm run verify:export
npm run test:e2e:smoke

npm run build:pages
NEXT_PUBLIC_BASE_PATH=/vibe-coding-then-what npm run verify:export
NEXT_PUBLIC_BASE_PATH=/vibe-coding-then-what npm run test:e2e -- --workers=2
```

| Symptom | First check | Evidence to keep |
| --- | --- | --- |
| Text or translation missing | Check source and edition hashes, then run the unit tests. | Edition, slug, source revision, first mismatch. |
| Links break only on Pages | Match the prefix used by the build, verifier and browser. Inspect the exported href and fragment. | Requested path, redirect, target ID and HTTP status. |
| Returning opens the wrong place | Save a bookmark in one edition. Visit another and return. Repeat with storage denied. | Edition, local test key and resulting URL. Keep personal storage out of reports. |
| Text disappears on paper | Test both system preferences with light, dark and automatic site appearance. Measure computed text against the actual background. | OS preference, appearance, tone, accent, RGB pair and ratio. |
| Reading jumps on load | Measure a cold 390 × 844 Chapter 2 load. Check the heading font request, first paragraph displacement and CLS. | Prefix, locale, font status, elapsed time and transfer delta. |
| A control cannot be used | Inspect its visible label, accessible name, landmark and focus return. Confirm with a keyboard and screen reader. | Trigger, result, browser and failing rule. |

To narrow a browser failure append `--grep 'part of the test title'` after the npm argument separator. Start with the first failure and its trace in `.artifacts/playwright/`. Reproduce on the same prefix and viewport. Preserve the failing case before fixing it. Keep retries at zero.

## Coverage and limits

- Default CI runs quality and both exports. Root runs Chromium smoke tests and Pages runs the full suite. Documentation-only PRs can skip browser steps. Check each job in the same attempt.
- The T-023 drafts add colour pairs, rendered paper contrast, heading measurements, initial response sizes, cross-book state and targeted axe checks. A size increase over 10% is a warning. Decoded bytes include prefetch and differ from compressed network transfer. Investigate serious and critical axe findings. Record moderate findings separately.
- For an optional engine comparison on macOS or Linux, build locally, run `npm run test:e2e:install:webkit` in the WebKit branch and then `npm run test:e2e:webkit`. Set the Pages prefix as above when needed. Inspect the product, the test's assumptions and OS differences separately.
- Physical iPhone, Safari and VoiceOver require separate evidence. With VoiceOver check home, contents, a chapter, reading settings and search. Record announced titles, controls, focus movement and where focus returns on close. Keep these observations separate from automated scans.
