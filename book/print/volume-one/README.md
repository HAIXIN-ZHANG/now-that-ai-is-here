# Volume I · Chinese A5 edition

The [downloadable PDF](../../../site/public/downloads/volume-one-zh-a5.pdf) is the reviewed 209-page edition of 22 November 2026. Its [reading order](../../revisions/zh/volume-one-making-of/README.md) contains 51 Chinese chapters. The [edition record](edition.json) identifies the approved PDF bytes, ordered source digest and reference browser.

## A5-R5 · revised edition

The [293-page PDF](../../../site/public/downloads/volume-one-zh-revised-a5.pdf) carries the print code A5-R5 on page 2. Its [download record](../../../site/content/volume-one-revised-a5.json) identifies the ordered source digest, byte count and SHA-256. It includes the Chinese corrections and Chapter 22's grouping by both school and course.

The new printing adds continuation marks and hanging indents on pages 69, 139, 142 and 145. The chapter sources and page count are unchanged. The previous printing, A5-R4, has SHA-256 `1a8cba8e24fda753822e5c18d971ad8c3fcc8dcad7ec366565f081131ea24666`. Keep [its repair script](repair-r4.py) with that printing.

Reproduce the text-layer repair with Python 3 and [pypdf](requirements.txt) in a fresh directory. The script reads and checks the original typeset prefix preserved inside the PDF. It restores author metadata and corrects the font maps. It sets the printing code on page 2 to A5-R5. This reproduces the PDF from a frozen typesetting pass. New manuscripts require new typesetting.

```sh
mkdir -p .artifacts/print/a5-r5
python3 book/print/volume-one/repair-r5.py site/public/downloads/volume-one-zh-revised-a5.pdf .artifacts/print/a5-r5/proof.pdf
cmp .artifacts/print/a5-r5/proof.pdf site/public/downloads/volume-one-zh-revised-a5.pdf
```

Before replacing a revised PDF, compare the h1–h4 text from each of the 51 exported Chinese reader articles with that chapter in the new PDF. Check all 222 headings in order and record the PDF digest. Also check unnormalised text before the normalised prose audit. In A5-R5, pypdf 6.21.4 finds 53 occurrences of “接口” and zero of “接又”. Both pypdf and pdfplumber 0.11.9 read “接口” on pages 6 and 8, “最后一把椅子” on page 141 and “school_id、course_id” on page 155. Check the 60 contents destinations and preserve the illustration and caption checks.

## Reproduce the earlier A5-R3

A5-R3 uses an earlier chapter set. Its historical text-layer pass did not resolve the “口” glyph in “接口”. The following replay preserves those bytes for comparison.

Use Python 3 with [pypdf](requirements.txt) in a checkout containing commit `13b4a46`. Run the following from the root with a fresh output directory.

```sh
mkdir -p .artifacts/print/a5-r3
git show 13b4a46:site/public/downloads/volume-one-zh-revised-a5.pdf > .artifacts/print/a5-r3/base.pdf
python3 book/print/volume-one/repair-revised.py .artifacts/print/a5-r3/base.pdf .artifacts/print/a5-r3/proof.pdf
echo '29ef2fa9985c693da5f29b42f0c7c51dc6dcb541c525ed86f58fc3902cc7ef87  .artifacts/print/a5-r3/proof.pdf' | shasum -a 256 -c -
```

The script takes the typeset PDF as input and checks its exact digest. It appends corrections to the font ToUnicode maps and the edition line. It compares raw extracted text on every page before any normalisation, checks the 60 contents links and verifies that all other page drawing streams are unchanged. Keep the separate normalised prose audit when typesetting new manuscripts. A change to the chapter set requires a new typeset proof.

## Rebuild the first edition

Use the project's Node 24 environment and installed packages from the root `package-lock.json`. The reference print environment uses macOS, Swift with PDFKit, locally installed Google Chrome, and Python 3 with the [pinned pypdf dependency](requirements.txt). Page breaks depend on the Songti SC, PingFang SC and Menlo fonts. The renderer uses the pinned Playwright and Markdown libraries in the website lockfile. No publication credentials or hosted services are required.

Run from the repository root:

```sh
node book/print/volume-one/make-volume.ts --check-inputs
node book/print/volume-one/make-volume.ts --stage proof-1
```

Each whole-book build writes to a fresh directory under `.artifacts/print/`. Read `proof-1/volume-one-zh-a5.pdf` and `proof-1/source-map.json` there. A repeated run needs a new stage name. The default browser is the local Chrome channel; `VCTW_PRINT_CHROME` can select a compatible executable. `VCTW_PRINT_PYTHON` can select a Python interpreter containing pypdf.

The first pass takes actual destinations from a printed PDF. The second prints those folios into the contents and the paper choices. The checks follow all 54 contents entries, match the ordered prose to each chapter, confirm chapter starts, flag missing folios or oversized figures/tables, and check the physical reveal after the two prototype choice pages. The reviewed book places the choices on facing pages 42–43 and the outcomes on 44–45.

## Release checks

For an edition update, review the new ordered source digest before changing `edition.json`. Rebuild in a new stage, check the chapter boundaries and prototype spreads in a PDF reader, then publish the accepted bytes and record their SHA-256. A reproduced proof can have a different checksum because Chrome writes the production time into PDF metadata. Use this command to identify the distributed copy:

```sh
shasum -a 256 site/public/downloads/volume-one-zh-a5.pdf
```

The [Route C cover](../../assets/covers/cover-c-route-en-zh.png) is the approved print cover. The enrolment figure reuses the [site SVG](../../../site/public/illustrations/home-systems-desktop.svg). The browser diagram comes from the chapter source. The PDF contains the author's credit and a link to the [project content notice](../../../LICENSE-CONTENT.md). Fonts are supplied by the build environment.
