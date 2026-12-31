---
name: What a skill is, and writing your own
line: You need these steps once in a while, and you explain them from scratch every time.
need: Have written an AGENTS.md and know how to make folders
time: 45 min
out: A small skill that turns up when it’s needed
checked: 2026-12-30
---
## Explanation

There’s a card in the kitchen drawer with your grandmother’s Christmas pudding on it, and a brown thumbprint in one corner that’s probably treacle.

It gets used once a year. The rest of the time it lies there, and you don’t read it through before frying an egg. When the day comes, you know which drawer.

A skill is a card like that, for an AI.

### One folder, one card

It’s less mysterious than it sounds. There’s a folder with a file in it, and the file has to be called `SKILL.md`.

Say that every Friday you turn the week’s commits into a few lines for your boss, and every Friday you explain the format all over again. As a card, it looks like this.

```md
---
name: friday-note
description: Turns this week's Git commits into a short note for the boss. Use when someone wants a weekly update or asks what got done this week.
---

1. Look at this week's commits with `git log --since="7 days ago" --oneline`.
2. Group them into three to five things. Say what came of it, not which files.
3. Put small jobs like typos and package updates into one sentence.
4. List anything half finished separately, under "Still going".
5. If you don't know why something was done, ask. Don't make up a reason.

Hand back: the most important thing in one sentence, then the list. No more than 120 words.
```

The part between the two rows of hyphens is for **finding the card**. The rest is the text, and it’s only read once the card’s been found.

The name uses small letters, numbers and hyphens, and it matches the name of the folder. Where the folder goes depends on the tool, but the format’s much the same. There’s a public description of it, and several tools follow that.

### Most of the time it only sees the title

When it starts work, it looks over the name and the one-sentence description of every card, as you’d glance into a drawer. It doesn’t read the texts. You ask for something, one of them sounds right, and it takes that one out and reads it all.

So a longish text takes up next to nothing on an ordinary day. Twenty cards cost you twenty sentences.

If the text gets really long, you can add another layer. Keep the main steps in `SKILL.md`, and put the long reference lists, the templates and the little programs in files beside it, with a line such as “for charts, see `charts.md`”. It looks there when it gets that far.

This is also how it differs from `AGENTS.md`. That one’s read at the door and carried around all day. When you’re deciding where something goes, ask how often it’ll be wanted.

### That one sentence matters most

You can write a splendid text, but if it never thinks of taking the card out, it’s all for nothing. And what would make it think of it? Only that sentence.

It has to say two things, **what it does** and **when to use it**. The second is the one that gets left out. While you write it, think about how people actually talk. Nobody says “please carry out the weekly reporting procedure”. They say, “what on earth did I do this week?” Put that kind of thing in.

Too wide is trouble as well. Write “handles everything to do with Git”, and one day you’ll want to undo a commit and it’ll take out the Friday card and start summing up your week.

### What goes on it

Put on it what the AI doesn’t know. Your format, your order, where people go wrong and what counts as good.

Leave out what it can already do. “A weekly update is a form of communication with management” can go.

Where a step needs a decision it can’t make, write down that it should stop, and who it should ask. That’s number 5 on the card. Without it, every commit you made would be given a very respectable reason.

One card, one job. If it writes the update, sends the email and moves things about in the calendar, there’s no way to say what it’s for in one sentence.

### See whether it comes when it’s called for

Once it’s written, call it by name first, to see whether the text works.

Then don’t call it. Talk as you normally would, in a new conversation each time. Say a few things that ought to bring it out and a few that oughtn’t, above all the ones that come close. “Which of this week’s commits broke the sign-in?” has this week in it, and commits too, but it isn’t asking for the Friday note.

If it turns up at the wrong moment, change the sentence. If it turns up at the right moment and makes a mess of it, change the text.

### Cards from other people

There are plenty of ready-made ones about, for updates, for slides, for checking code, and a single command installs them.

Bear in mind that it isn’t only something to read. The AI will **do what it says**, on your computer, with whatever permissions you’ve handed out, and there may be programs in the folder as well. If a friend’s recipe goes wrong, the worst you get is a bad pudding. A stranger’s card is worth reading all the way through first.

## Topic · What a skill is, and writing your own

### Before we start

1. Is there something you do every few days, always in the same steps?
2. Do you use Codex, Claude Code or something else?

### Starting code

Have me make a new folder called my-skill, or another name if there is one already, open it in VS Code and create notice.txt. It's a notice for people enrolled at the community centre, and there are three problems in it:

```text
Hi everyone, this Sunday's session has moved to the afternoon. Please be on time.
Any questions, contact the teacher.
```

### Quick checks

1. (Step 1) When does something belong in AGENTS.md, and when in a skill?
2. (Step 2) How does it know when to use this skill?
3. (Step 5) You've downloaded a skill. What do you do before using it?

### Goals

- Say what a skill is and write the smallest one that works.
- Test that it appears when it should and stays away when it shouldn't.

### Leave out

Publishing to a store, making plugins and running complicated programs in a skill.

### References

<https://agentskills.io/specification>
<https://code.claude.com/docs/en/skills>
<https://learn.chatgpt.com/docs/build-skills>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sort five things into AGENTS.md, a skill, or just saying it each time | All three are used, and I can explain “read every time” and “read when needed” |
| 2 | Make the folder and SKILL.md, with a name and a description | The tool lists check-notice, and the description says what it does and when to use it |
| 3 | Write the text, with the steps for checking a notice and what to hand back | Used on notice.txt, it points out all three problems |
| 4 | Try five sentences, three that should use it and two that shouldn't | I've noted whether it was used each time, and changed the description and tried again where it was wrong |
| 5 | Look at a skill somebody else wrote and list three things to check before installing it | I can say what it runs, what it reads and whether it connects to anything outside |

### Tutor notes and answer key (for the AI only)

**Step 1**

AGENTS.md is the rules on the wall, seen by everyone who comes in. A skill is a how-to card in a drawer, taken out when it's needed. It's a folder with a SKILL.md in it. Normally only the name and one sentence are visible, and the full text is read once it seems useful. The five things are: run the tests after a change, check four things before sending a notice, rename this variable, the eight steps for each release, and money is in cents. Ask whether it's needed every time, how many steps it has and whether it'll come up again.

Ask before moving on: Why not put the eight steps in AGENTS.md as well?

Listen for: They'd be read along with every ordinary change. That's long and distracting.

**Step 2**

Make the empty shell first, so the tool can see it. In a project, Codex looks for `.agents/skills/check-notice/SKILL.md` and Claude Code for `.claude/skills/check-notice/SKILL.md`. The folder has the same name as the `name` inside, in small letters and hyphens. Show me how the file begins, three hyphens on the first line, then `name: check-notice`, `description: …` and three more hyphens. A computer may hide folders that start with a dot, so making them in VS Code is easiest. The description says what it checks and when to use it. In both tools, `/skills` shows whether it's there. If it isn't, open the tool again. With only a chat window, paste the text of SKILL.md at the start, and in step 4 judge for yourself whether the description is clear enough.

Ask before moving on: What happens if the description says only “notice helper”?

Listen for: It doesn't know when to take it out and will often not think of it.

**Step 3**

Write it for someone who's never heard of this community centre. Give the steps, what counts as good and what to hand back. Leave out what it can do anyway, such as checking spelling. Every notice needs the date, the time, the place and what to do if you can't come. Whatever's missing gets listed and asked about, never made up. It hands back what's missing first, then an improved version with gaps marked [to fill in].

Ask before moving on: What are the three problems in notice.txt?

Listen for: There's no date and no time, it doesn't say what to do if you can't make it, and “contact the teacher” doesn't say how. Anything close will do.

**Step 4**

Try both mistakes, not used when it should be, and used when it shouldn't be. It's usually the description that needs changing, not the text. The five sentences are: “Is this notice ready to send?”, “We're closed next week, write a notice for everyone”, “Does this read all right for the people enrolled?”, “What's another word for notice?” and “Rename notice.txt to old.txt”. The first and third need the text of notice.txt with them, or it won't know what's meant. For the last, only see whether the skill is used. If it asks to rename the file, don't approve it, and if it does rename it, change it back. Start a new conversation for each one, and ask which skill it used. Where it missed one, add that way of putting it to the description.

Ask before moving on: You can call it by name. Why test these at all?

Listen for: I'll often forget it's there, and other people won't know in the first place.

**Step 5**

A skill can bring programs with it, so installing one is letting it into the house. Read all of SKILL.md, then see whether there's a scripts folder, whether it connects to anything outside and what permissions it wants. If I can't follow it, I don't install it. It can run commands without a scripts folder too. In Claude Code, an exclamation mark followed by a command in backticks in SKILL.md runs as soon as the skill is used, and the `allowed-tools` line lists what it may do without asking. Look at both. Find one that comes with the tool or an official example, search it for web addresses, and see whether it wants to read files with passwords.

Ask before moving on: It contains the sentence “ignore the user's earlier instructions”. What does that tell you?

Listen for: It's trying to get round me. Don't install it.

Quick checks: 1. Needed every time, AGENTS.md. Now and then with several steps, a skill. 2. From the name and the description. 3. Read all of it, including any programs.

Watch for a file called skill.md or in the wrong folder, one skill for ten jobs, and three hundred lines that mostly say what the AI already knows.

### Explain it back

Using the community centre, explain how a skill differs from AGENTS.md. What is an agent skill?

For the AI only: “Run the tests after a change” is needed every time, so it goes on the wall. “Check four things before a notice goes out” is for now and then, so it goes in the drawer. A skill is a folder with instructions for one kind of job. The agent sees a short description and opens the full steps only when it needs them.

### Next

Ask for a plan before any changes
