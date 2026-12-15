# PDR-014 · V4.1 refinements within V4

**Accepted by the author on 15 December 2026.** This amends the typography and layout freeze in the [roadmap](../roadmap.md) within the scope below. It keeps the direction of [PDR-010](pdr-010-v4-acceptance-and-edition.md). The [motion rules](pdr-012-v4-motion.md) and the [design review process](pdr-013-design-split.md) still apply.

## Context and choice

After the three betas went live, the author asked for more care in the desktop and tablet experience. Keep the reading measure, body font stack, palette, quiet header and navigation. Give headings a consistent voice across devices without loading a web font for the whole manuscript. A full body font would add transfer cost. System fonts alone leave headings dependent on the device.

## Scope and sequence

1. **Headings and spacing (U1, U2).** Use a self-hosted WOFF2 subset of [Source Han Serif](https://github.com/adobe-fonts/source-han-serif/releases/tag/2.003R) for chapter titles, chapter numbers and part labels. Include only the characters in use. Keep the SIL Open Font License 1.1 and copyright notice, and respect reserved names when subsetting. Specify the heading scale in both languages for phone, tablet and desktop. Balance lines, compress CJK punctuation where appropriate, keep punctuation off the wrong end of a line and tune opening and closing space. Treat quotation marks and dashes consistently without rewriting source passages.
2. **Shelf and feedback (U4, U6).** Give the existing covers depth using motion effect 1. Specify brief feedback for bookmarking, finishing a chapter and returning to the last reading position. Keep all operations usable with reduced motion. Keep the 12 approved effects and their technical gates. Exclude drop caps, parallax, autoplay and looping animation.
3. **Themes (U7).** Review all 24 theme combinations. Check text against its actual background for at least 4.5:1 contrast, including covers, figures and code. Check dark and paper surfaces explicitly.

## Evidence required before release

The author approved the direction and the official font download. The author still reviews the Figma frames before implementation. Measure the added first-load transfer against a 150 KB ceiling and compare mobile first-load time under the same conditions with the current baseline (at most 10% slower). Check titles at 320 px with 145% text, including Chinese line breaks. Confirm the result on iPhone and desktop with the author. These are acceptance targets.

Volume II illustrations (U5) require a separate source and rights decision. Which chapters merit margin notes and what those notes would contain remain open editorial questions. Propose automated contrast checks where no new dependencies are needed. Any CI changes require separate approval. [Reader plan](../roadmap.md) · [T-021](../tasks/README.md) · [related planning PR #91](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/pull/91).
