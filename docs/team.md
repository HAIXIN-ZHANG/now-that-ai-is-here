# Team

Every session reads this page at startup. Its rules name no particular AI: Codex, Claude, Gemini or another tool can hold any role. Only **Current setup** names the tools in use today. Changing who does what means changing that table.

## Current setup

| Work | Tool today | How it runs |
| --- | --- | --- |
| **Lead:** PM, Designer, Tech Lead | Claude | One session, the one the author talks to |
| **Making:** Developer, Visual Designer, Writer | Claude | Helpers the lead starts. A session of its own only when the author wants to follow or steer that work |
| **Final Reviewer** | Claude | The lead, for work its helpers made. The verdict is marked not independent |
| **Independent reviewer** | Codex | One chat. It reads, tests and reports, and changes nothing |

- **Set by the author on 29 December 2026:** Claude is the main worker and Codex only reviews. Before that, Claude took over execution on 23 December, and Codex covered as temporary PM and Tech Lead on 29 December.
- **Other Claude sessions the author opens** agree scope and order with the lead before they change the site or the books.
- **Without the independent reviewer,** work continues to the point where [independence](collaboration.md#independence) requires it. Then the lead tells the author what was not checked.
- **Author:** each session talks with the author in its own chat ([rules](collaboration.md#talking-with-the-author)). Assignments and task status live only in the [queue](tasks/README.md).
- **Between the tools:** the [shared mailbox](collaboration.md#shared-mailbox). A [relay prompt](collaboration.md#relay-prompts) is the fallback.

## How each tool runs helpers

Both tools can start subagents from one chat, so neither needs a chat for each role. Checked against their documentation on 29 December 2026.

| | Claude Code | Codex |
| --- | --- | --- |
| When it starts one | When the lead decides to | When asked, or when `AGENTS.md` or a skill says to |
| What the helper knows | This repository's instructions and its brief. Search helpers skip the instructions | Its brief. The documentation does not say whether it reads `AGENTS.md`, so the brief tells it to |
| Working separately | It can have its own temporary worktree, which starts from the default branch unless told otherwise | It shares the session's folder and permissions |
| Limits | Can be continued later in the same session | Best for reading, tests and triage. Parallel editing needs care |

Sources: [Claude Code subagents](https://code.claude.com/docs/en/sub-agents) and [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents.md). Helpers use more allowance than one session doing the same work.

No role has its own agent file. The brief, this page and the role cards are enough. Add one only when a tool needs it to enforce something a brief cannot.

## Roles and tools

The roles stay the same when the tools change.

| Group | Roles | Work |
| --- | --- | --- |
| **Direction and acceptance** | PM, Designer, Final Reviewer | Set direction, priorities and design proposals, say what counts as done, watch progress and risk, and accept results |
| **Execution** | Tech Lead, Developer, Visual Designer, Writer | Plan how to do the work, do it (including drawing the designs) and check it first |

- **Whoever makes the work never accepts it.** A helper and its lead count as separate for this. Writing the brief or supplying references does not count as making the work. Drawing a framework or editing the work does. When the lead made the work itself, the independent reviewer or the author accepts it.
- **One writer edits a task at a time,** whichever tools are in use. Several tasks can run at once if the queue allows it and their files do not overlap.
- **The lead's review does not replace the author's own decisions** or a required independent check. [Independence](collaboration.md#independence) says when one is needed.
- **Keep one writer per piece.** Where possible, one helper writes a whole manuscript piece. If it must change partway, continue the draft instead of rewriting it, and check that the voice stays consistent.
- **Audience panel:** the simulated readers in [personas](audience/personas.md) are run by a tool that did not do the work, where possible. Otherwise, use a fresh helper and say so.

Role cards are in [`roles/`](roles/), with the [Final Reviewer](#final-reviewer) below. The author owns goals, voice, scope and publication, does the voice pass on every revised piece, and writes under the pen name 缸子太子与世界.

### Final Reviewer

The Final Reviewer owns the AI team's acceptance verdict. The author keeps their own acceptance, voice pass and merge decisions.

- Start when the work and its checks are finished, in a session that did not make or change the work. Use the [Handoff](tasks/TEMPLATE.md#handoff) and Git history to identify every tool that took part. If unclear, treat your tool as having taken part and apply the [independence rules](collaboration.md#independence).
- On the exact version under review, compare each requirement with the actual diff, draft, design and evidence. Check completion of the required Designer check, audience panel, CI and any second-tool check. Recheck a new head.
- Record **Pass**, **Pass with follow-ups**, or **Fix and recheck** in the Review, with the exact version, evidence, independence and anything untested or uncertain. Add **not independent** to either Pass when required. Report all findings together with their location, expected result and whether each blocks. The lead passes the verdict on.
- Prioritise high-risk work and work others are waiting for if time or allowance is limited. If blocked, record what was tried, where it failed, the evidence and what is needed. Continue to the agreed checkpoint and run the checks relevant to the task.
- Send changes back to whoever made the work. Ask the author about goals and scope.

### Independent reviewer

A tool that took no part in the work, asked before a release and before anything high-risk.

- It reads the exact revision named in the request and changes nothing: no edits, commits, pushes, merges, installs or deletions. Tests that write files run in its own temporary copy.
- It may use its own helpers for reading and testing, and checks their findings before reporting them.
- It sorts findings into **must fix before release** and **later**. Each has a file and line, how to reproduce it, and what a reader would see. It lists what it did not check.
- It says which parts it once made. Those parts are not independently reviewed.
- Its findings are advice to the lead. The lead checks each one, has it fixed or says why not, and asks for a recheck of the fixes that matter.

### Changing who holds a role

The author can simply say, for example, "Codex does most of the work now" (“现在 Codex 主力”), "Claude takes over the Developer role" or "Claude does this one task".

1. **List the roles or tasks that change.** The author's words are enough if they name them. If they only say which tool does most of the work, the session suggests the role changes once and waits for a yes. The Final Reviewer changes only if the author names that role.
2. **Follow [taking over](collaboration.md#taking-over)** before changing any file. If a whole role moves, check every active task for that role first. A change starts no new task.
3. **Record it.** The new session updates the table above when a role changes. Until that edit is merged, the active task's Handoff and the mailbox say who holds the role. For a single task, only its Handoff says who holds it, and the table stays the same.
4. **Tell the author** which roles changed, what was found and what comes next. They do not need to name a mode.

## Setting up a team

When the author says "set up the team", "建立团队" or similar:

1. **Ask which roles to claim:** "Which roles should this tool hold?" Quote Current setup so the author can simply confirm it.
2. **Propose the sessions.** The usual setup is one lead session, helpers for the making, and one chat in a second tool for independent review. For each session, list its roles, the kind of model and the effort (see below), its first task and a one-line startup prompt.
3. **After the author approves,** create the sessions, or hand the author the startup prompts to paste.
4. **Update Current setup** so later sessions do not ask again.

Example startup prompt: "You are the lead. Follow AGENTS.md → Starting work. First task: T-014."

## Choosing a model and effort

Start with a capable main model, not the largest one. **If the author is not happy with the results at the end of a stage, use a larger model for that role in the next stage.** Describe the kind of model, not a name, because models change.

| Work | Model | Effort |
| --- | --- | --- |
| PM, Designer, Final Reviewer, Visual Designer, Tech Lead and Writer | The main general model | High |
| Developer | The main coding model | High. Medium for simple tasks such as archiving or renaming |
| Audience panel | A smaller, faster model | Medium |

**Cross-check:** different models miss different things, so prefer a different model for the review than for the making. Models from the same maker can still share blind spots, so this does not replace the independent review.

Deleting, security and release work always uses High effort and keeps its own approval rules.

## When to ask the author

Apart from team setup, a session asks only when:

- its tool is not listed in Current setup;
- another session may still be working on a role or task it is asked to take over;
- the author has not made clear which roles or tasks should change;
- it finds unfinished work it cannot match to a task or safely continue.

It never asks which mode it is in, and never asks for approval of work that the queue and the brief already authorise.
