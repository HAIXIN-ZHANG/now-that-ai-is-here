# Tasks

This page is the queue: the only place where task status lives. Each task has one file, `T-xxx-<slug>.md`, made from the [template](TEMPLATE.md), with four sections: **Brief**, by the PM, with the Tech Lead's approach; **Approvals**, recorded by the session the author told; **Handoff**, by the executor, with the Tech Lead's stage report; and **Review**, with the first review and the Final Reviewer's verdict. The rules are in [collaboration](../collaboration.md), and who holds which roles is in the [team file](../team.md).

**Status values:**

- `Ready`;
- `In progress · <role> · <branch>`, which is the claim;
- `In review`, meaning ready for acceptance;
- `Fix and recheck`;
- `Done`, with the PR number, or `Done, acceptance pending` for routine work;
- `Paused` or `Blocked`, each with its reason.

**The [Phase 1 milestones](../roadmap.md#phase-1-milestones) list the review stages and their checkpoints**.

## Queue · prepared 28 November 2026

The Tech Lead coordinates one engineering task at a time alongside writing. Volume I corrections take priority. The author approved parallel work on the guide and Volume II beta candidates. Drafts, review and permission to publish are separate.

| ID | Task | Executes | Depends on | Status |
| --- | --- | --- | --- | --- |
| T-017 | **TypeScript maintenance sources.** Migrate remaining maintained scripts and tests, preserving existing behavior and entry points. | Developer | Author's explicit priority, 2 December | Done · TypeScript migration merged in #76. |
| T-014 | [Legacy Figma bridge](T-014-figma-bridge.md) | — | — | Retired by the author. Use the official Figma connection. |
| T-001 | **Integrate the 27–28 November work.** Open a PR for branch `claude/pdr-005-project-purpose`, together with T-004 so that new and old rules are never mixed on main. It contains: PDR-005–009; the new roadmap (T-003), PRD, vision, project index and Chinese stage summary, with the archived originals; team, role cards, personas and task template; the Volume I revision plan and candidates; the guide material; the Writer standard samples and scene-led input brought in from their branches; and the widened content licence. Merge the 27 November delivery-branch roadmap note into the archive history if needed. Prose is not yet admitted to the site. | Developer | Author authorises the PR | Merged to main by PR at the author's instruction on 28 November, ahead of T-004; `AGENTS.md` carries a transition notice until T-004 lands |
| T-002 | **Settle the old branches and worktrees.** Save unfinished work on local branches that are never pushed, then give the author one list. Nothing is removed without the author's approval. | Developer | Preserve all existing work | Await explicit approval of any removal list. [brief](T-002-settle-old-work.md) |
| T-003 | **Replace the roadmap.** Claude supplies the new roadmap text (at most two pages). Codex archives the current file unchanged to `docs/archive/`, then repoints the 81 inbound links: current-facing documents point to the new roadmap; anchored links in historical records point to the archive with no other edits. | Delivery Lead (author instruction, 28 Nov) | T-001 | Done 28 Nov. Reviewed 28 Nov: Pass, by mechanical checks; not independent ([brief and review](T-003-replace-roadmap.md)) |
| T-004 | **Retire the old process documents.** | Developer | — | Merged into T-015 batch 1 (author, 1 December). Do not run it separately ([old brief](T-004-two-desk-structure.md)) |
| T-015 | **Merge the old project documents, one batch after each milestone.** Move what still applies into four main documents. Then delete the old files from lists the author has approved, or keep the evidence that is still needed. | Developer; PM moves the content, Tech Lead checks | Each batch follows its milestone. Batch 1 also waits for #68, #70 and the new role rules to be merged | Blocked until batch 1 can start: [brief](T-015-consolidate-history.md) |
| T-005 | **Product documents.** PRD, vision, project index and Chinese stage summary rewritten, with the old versions archived. | PM | — | Done 28 Nov |
| T-006 | [Titles and public pages](T-006-rename-and-public-pages.md) | Developer | Keep existing URLs and the first edition intact | In review · Local bookshelf and documentation updates. |
| T-007 | **Admit the Volume I candidates to the site.** Adopt the revised preface, the trimmed Part 8 chapter and the retitled closing: update manifest hashes, search, links and tests. Add part openers and the whole-book map, which need part-introduction support in the reader. | Developer | T-006; part-opener rendering needs the V4 design | Partly ready |
| T-008 | Production guide | Writer | Author-approved local exception | In review · Chinese beta candidate with a short preface and Chapters 1–17. Three entries are reserved. No comparative experiment or publication authorised. |
| T-018 | Volume II, everyday life with AI | Writer | Author-approved local exception | In review · Beta candidate with 54 pieces in Chinese and 54 in English. No PDF included. |
| T-009 | **Reader usability measurement.** No campaign analytics. | Developer | Separate author approval and privacy review | On hold |
| T-016 | [Content foundations](T-016-content-foundations.md) | Developer | Source and figure checks | Keep the English source check in force. Review further image support separately. |
| T-010 | [V4 reader](T-010-v4-reader.md) | Developer | Figma for design changes | In review · Volume I is live in both languages. The guide and Volume II share its reader in this candidate. |
| T-011 | [Volume I editorial revisions](T-011-volume-one-flagship-revision.md) | Writer | Check Chinese sources and English pairings | In review · The Chapter 40 correction and A5-R6 are live (#88). See [available editions](../reader-roadmap.md). |
| T-012 | **Check the Part 4 PostgreSQL example.** Desk trace of every schedule against the PostgreSQL 18 documentation, instead of a container run (author, 28 Nov). | Delivery Lead | — | Done 28 Nov: [trace](../../book/revisions/zh/volume-one-standard-samples-20261126/evidence/p4-roll-call-desk-trace-20261128.md). A container run is optional later |
| T-013 | **Phase 1 reader trial** with three to five target readers on F1–F3. | Author runs it; PM prepares and records | T-011, deployed | Planned: [plan](../audience/reader-trial-plan.md) |

## Backlog

Ideas that do not belong to the current phase are listed here, not designed or built (roadmap rule 2). Phase 3 items are already listed in the [roadmap](../roadmap.md#phase-3--reader-support-and-further-editions).

| Idea | Phase | Raised |
| --- | --- | --- |
| Link-preview (Open Graph) images | 3 | Designer, 28 Nov |
