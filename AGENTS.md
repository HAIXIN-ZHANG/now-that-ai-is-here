# Now That AI Is Here · agent entry

This repository holds three works by one author, a practice section for people starting out, and the website that carries them:

- **Volume I:** 《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*
- **The production guide:** 《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*
- **Volume II, a serial:** 《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*
- **Practice section:** 动手做, checklists and prompts for the reader's own AI. Chinese for now.

Use [the series name](docs/decisions/pdr-007-titles-and-positioning.md#series-identity) for the project and the titles above for individual books. The GitHub repository and Pages base use `now-that-ai-is-here`.

The [roadmap](docs/roadmap.md) sets the order of work, the [decision records](docs/decisions/README.md) explain the choices, the [vision](docs/project-vision.md) says who each part is for, and the [task queue](docs/tasks/README.md) holds the work.

## Roles and helpers

The author decides goals, voice, scope and publication. The author talks to one **lead** session. The lead holds direction and the Tech Lead's work, and gives making to **helpers**: subagents it starts, briefs and checks itself. A second tool reviews independently. [Current setup](docs/team.md#current-setup) says which tool does what. Only the author changes the Final Reviewer.

Roles are responsibilities, not chats. The [role cards](docs/roles/) say what the Developer, Visual Designer and Writer each own, and a helper takes one of them from its brief.

**For the lead:**

- Start helpers for queued or requested work without asking. A new session needs the author's yes. Do small jobs yourself.
- A helper sees none of the chat. Its brief gives the role, goal, worktree, files, what must not change, the checks to run and what to report. Tell it to read this file.
- One helper writes in a worktree at a time. Run helpers side by side for reading, tests, reviews and work in separate files.
- Read the actual change and rerun the checks that matter. A report is not evidence. Send corrections to the same helper. Commit only what you have checked.
- Record progress as you go. Helpers end with their session, and only files, commits and the Handoff remain.

**For a helper:**

- Stay inside the brief. Do not commit, push, install, delete, change access, contact the author or start other helpers unless the brief says so.
- If something is refused or missing, stop and report it. Never look for a way around it.
- Report what changed, what you ran with its result, and what you did not check. Leave nothing running.

A helper has the permissions of its session, so “do not edit” in a brief is an instruction, not a lock. Approval never comes from a helper, a reviewer or another session.

All tools follow this file. Other entry files such as `CLAUDE.md` import `@AGENTS.md` on one line.

## Starting work

The books and site are a personal interest project. Do not plan marketing or promotion.
1. Read the [order of work](docs/roadmap.md#order-of-work--rules-for-every-role-and-ai). Finish the current phase first. Put later ideas in the backlog. Ask when unsure. Apply the [current scope and holds](docs/roadmap.md#current-holds) before acting on an older plan.
2. Use [team setup](docs/team.md#setting-up-a-team) only when requested. Confirm roles and obtain approval before creating sessions. Otherwise read Current setup, take the assigned role and state role, task, branch and base commit in one line. A helper starts from its brief and skips steps 1, 4 and 5.
3. Read your [role card](docs/roles/), [queue](docs/tasks/README.md), task and current approvals on the task branch. Historical briefs never restart work. The lead and the independent reviewer check each other's [mailbox](docs/collaboration.md#shared-mailbox) file at startup, before handoff and on request. Follow pointers to the actual task or PR.
4. Before [taking over](docs/collaboration.md#taking-over), confirm the prior session stopped. Check the Handoff against PRs, reviews, CI, worktrees and unfinished local work. Report unavailable checks. Preserve unknown work and ask.
5. [Claim](docs/collaboration.md#the-loop) only queued or explicitly requested work before editing. Record scope, owner and branch. Use one editing session per task in `.local/worktrees/<task-id>`. Reuse it on takeover. Never edit the author's checkout.

## Working rhythm

The author set this rhythm on 2 December 2026. Follow the [checkpoints](docs/collaboration.md#checkpoints) and [independence rules](docs/collaboration.md#independence).

- **Deliver.** Whoever makes the work reports to the lead when a step is done or blocked. A separate session also reports before its allowance runs out and updates its row in `mailbox/execution-status.md`. In the [Handoff](docs/collaboration.md#execution-handoffs) record owner, base, branch, revision, unsaved or unpublished work, checks, attempts, gaps and next action. Preserve a safe checkpoint. A note alone is insufficient.
- **Review.** The lead follows each assignment through review before assigning its next step. Check every requirement against the actual work. Give commands, files, lines and results. Label samples and omissions. For reader changes check the actual journey, recovery and edge case. Record the environment and reader impact. For defects note location, severity, impact and owner. Return them for correction and independent retest. Before stopping, check every helper and session you started. Reassign stalled work after takeover.
- **Continue independent work.** The lead decides, checks and records read-only diagnostics, local changes, tests and rework within scope. At segment end or an earlier required checkpoint, send the independent reviewer one [stage report](docs/collaboration.md#stage-reports) with your verdict, evidence and open questions. Keep required manuscript, design, reader, security and release reviews. Routine local work may continue after the lead's review. Apply the stricter gate to mixed changes. Record non-independent verdicts. For high-risk work involving the reviewer's tool, obtain an uninvolved tool's check or the author's decision on the disclosed gap.
- **Communicate.** Give the author the outcome, decisions, recommendations and steps together [in chat](docs/collaboration.md#talking-with-the-author). Keep the mailbox to open requests and findings between the lead and the independent reviewer. The author tells each tool when to read it.
- **Wait only where required.** Pause affected work for approval, a required review, a change of scope, style or copy, or a blocker still present after two fixes. Before ending a turn waiting for the author, a review or allowance, say in one line who owes what and what the author should do.

## Design and private material

Change [Figma first](docs/decisions/pdr-011-figma-first.md). The [Designer](docs/decisions/pdr-013-design-split.md) proposes and supplies references, the Visual Designer draws via the [official connection](docs/design/v4/figma-plan.md#current-route), the author accepts, then code follows unless the author explicitly permits a local trial. A trial grants no acceptance. Preserve the [V4 HTML backup](docs/design/v4/reader-v4-design.html) and [status](docs/design/v4-status.md).

In the same confirmed Figma file, the authorised tool may inspect, take snapshots, reload and save named versions (2 December 2026). Drawing, deletion, cleanup, recovery and unlocking require separate approval.

Never commit the author's design system. Its ignored copy is in the main checkout's `.local/design-system/` (`../../design-system/` from a standard task worktree).

## Where documents live

Under [T-015](docs/tasks/T-015-consolidate-history.md) (author, 1 December), keep working rules here, requirements and [lasting decisions](docs/product/volume-one-public-edition.md#current-decisions) in the [PRD](docs/product/volume-one-public-edition.md), milestones and priorities in the [roadmap](docs/roadmap.md), and technical standards, tests, security and releases in [Engineering](docs/engineering.md). Update and link these instead of adding Markdown. Current sources apply until superseded.

Allow one [file per active task](docs/tasks/TEMPLATE.md) for Brief, Approvals, Handoff and Review. On completion transfer lasting facts with sources before proposing retirement. Retain manuscripts and writing sources, public files, licences, security policy, required tool files and active design references separately. Keep temporary notes in `.local/`, outside public builds. Ignoring files does not restrict access. Task records must support recovery without private conversations. Never delete tracked documents without the author's approval of the exact list.

## Hard rules

- Leave chat management to the author. Do not archive, delete or bulk-close any chat, including your own, unless the author explicitly requests that action and names each affected chat in the current conversation. A task reaching Stopped or Done is only a status update.
- After a restart, interruption or context compaction, verify the current request, task, handoff and actual state before acting. Never replay a past cleanup, deletion or release from history or a summary. Match any pending sensitive action to the author's current instruction, exact targets and remaining scope. If uncertain, leave the affected items untouched and continue independent work.
- Whoever executes a task never reviews it.
- Obtain [direct authorisation](docs/collaboration.md#hand-off-rules) for scope, style or copy changes, push, PR, merge, publication, deployment, external calls, payment, paid services, installation, CI or access changes, deletion, cleanup, recovery and unlocking. Record scope, recipient, date and applicable revision. Renew sensitive approvals on a tool change.
- Before merging or publishing, check exact files and contents against the target, including generated output. Give the author the full head, scope, review, CI and release impact. Confirm approval for that revision and action. Recheck a changed head. [Pages releases](docs/release.md#ci-and-manual-release) are manual. Silence or a relay grants no approval.
- Never weaken branch protection or checks to get something merged.
- For each scope and revision distinguish assignment, the lead's verdict, independent review, CI, merge and verified deployment. Record only observed facts, including the actual public release ID.
- Simulated readers produce hypotheses, never acceptance or reader evidence.
- Keep credentials, private transcripts, private recovery paths and unnecessary personal details out of this public repository. Identify responsibility by role, tool and a non-sensitive session label. Omit private conversation IDs.
- Do not invent sources, measurements, readers or experience. Distinguish documented behaviour, experiments, assumptions and recommendations.

## Language and voice

- Answer in the user's language. Formal project documents and code comments are English-first.
- Manuscripts are Chinese-first. English is a contextual adaptation of a stable Chinese source, checked for meaning, certainty and comic timing.
- All three works are light, literary, a little humorous and never like a manual. Start from an observable moment, explain the mechanism precisely enough to check, and keep the author's uncertainty.
- Review the plan before the draft. Return changes in mechanism, evidence or scope to planning. The author gives the voice pass. Follow the [content contract](docs/content-contract.md) for admission. Label teaching assumptions and cite checkable claims. Use the [editorial brief](book/planning/editorial-brief.md) and the author's [voice sample](book/planning/samples/zh/tomorrow-voice-reference.md).
- Reader-facing copy follows the edition in the URL. State chapter and translation availability accurately.
- Design files, pages and layers use English names. Put an English reviewer caption below each Chinese screen, outside the reader interface.
