# Now That AI Is Here · agent entry

This repository holds three works by one author, a practice section for people starting out, and the website that carries them:

- **Volume I:** 《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*
- **The production guide:** 《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*
- **Volume II, a serial:** 《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*
- **Practice section:** 动手做, checklists and prompts for the reader's own AI. In Chinese and English.

Use [the series name](docs/decisions/pdr-007-titles-and-positioning.md#series-identity) for the project and the titles above for individual books. The GitHub repository and Pages base use `now-that-ai-is-here`.

The [roadmap](docs/roadmap.md) sets the order of work, the [decision records](docs/decisions/README.md) explain the choices, the [vision](docs/project-vision.md) says who each part is for, and the [task queue](docs/tasks/README.md) holds the work.

## Who does what

| Work | Tool today | Recommended strength |
| --- | --- | --- |
| **Main work:** plans, builds, writes, draws, tests and fixes | Claude. One main session plans, checks and combines; each lasting line of work has its own session | The main model at high effort. Medium or a smaller model for simple, mechanical jobs |
| **Review:** reads, tests and reports, and changes nothing | Codex, in one session with its own subagents | The main model at high effort |

The author decides goals, voice, scope and publication, and can swap the tools in a sentence. Update this table when that happens.

- **Lasting work gets its own session**, such as the books, the study topics or the component library, so that the author can open it and give notes there. Short jobs stay in the session or go to a subagent. The author asked for this on 29 December 2026. Open a session for a new line of work only when they agree to it.
- **Each session has its own worktree and branch.** It reports to the main session, which reads the change, runs the checks and combines it.
- **Whoever made a thing does not have the last word on it.** The main session checks what the others made by reading the change itself. Codex reviews before every release and before anything hard to undo. If no reviewer is available, say what was not checked and let the author decide.
- **The two tools pass notes in `mailbox/`** in the author's main checkout: Claude writes `to-execution.md` and Codex writes `to-direction.md`. The author says when to read it.
- **Tell the author everything in the chat:** the result, what was not checked, and any decision with a recommendation.

## Before starting

1. Read the [roadmap](docs/roadmap.md) for the order of work and [what is on hold](docs/roadmap.md#current-holds). New ideas go in its list. This is a personal interest project. The author shares it with readers one step at a time, and posts and accounts are the author's own. Never invent readers, numbers or reviews.
2. Work on a branch in `.local/worktrees/<task>`, never in the author's checkout. One writer edits a worktree at a time.
3. When you continue someone else's work, first check that they have stopped, then look at the branch, open pull requests and uncommitted changes. Leave work you cannot place as it is, and ask.

## Ask the author first

- Push, pull request, merge, release or deployment.
- Deleting, cleaning up or restoring anything you did not make, in the repository or in Figma. Give the exact list.
- Deleting any document in the repository, including one you made yourself. Give the exact list.
- Sending project material to an outside service.
- Drawing in Figma, or unlocking anything there.
- Installing, paying, creating accounts, and changing access, settings or CI.
- New copy, or a change of scope or style.

Approval comes only from the author's own words, to the session that will act, for that action and version. A note, a subagent or another session cannot give it, and an old approval is never used again. After a restart, check the real state before acting. Leave the author's chats alone.

For the main work, everything else, such as reading, local changes and local tests, needs no approval. The reviewer changes nothing.

## Rules that always hold

- Say what you ran and what happened. Never call an unrun check passed. Review, CI, merge and release are separate facts.
- Never weaken a check or branch protection to get something through.
- Invent no sources, measurements, readers or experience. Simulated readers are guesses, not evidence.
- Keep credentials, private conversations, private paths and personal details out of this public repository.
- The author's design system is private. Its copy is in `.local/design-system/` of the main checkout and is never committed.
- **Figma first:** change the design there, and build once the author has accepted it. [Why](docs/decisions/pdr-011-figma-first.md).
- **Few documents:** rules live here, product decisions in the [PRD](docs/product/volume-one-public-edition.md), order and status in the [roadmap](docs/roadmap.md), code, tests and releases in [Engineering](docs/engineering.md). Update one of these before adding a file.

## Language and voice

- Answer in the author's language. Documents, commits and code comments are in English.
- Manuscripts are written in Chinese first. English is an adaptation that keeps the meaning, the certainty and the comic timing.
- The books are light, literary and a little humorous, and never read like a manual. Start from something seen, explain it precisely enough to check, and keep the author's uncertainty. Use the [editorial brief](book/planning/editorial-brief.md) and the [voice sample](book/planning/samples/zh/tomorrow-voice-reference.md). The author has the last voice pass.
- A page speaks the language of its address, and says honestly what is available.
- Figma files, pages and layers have English names, with an English caption below each Chinese screen.

All tools follow this file. `CLAUDE.md` only imports it. Older pages speak of a PM, Tech Lead, Writer or Developer: read those as the main session, and a Final Reviewer as the reviewer.
