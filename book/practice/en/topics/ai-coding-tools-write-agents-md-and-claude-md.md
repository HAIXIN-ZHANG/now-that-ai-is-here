---
name: Writing an AGENTS.md and a CLAUDE.md
line: Every new conversation starts with you explaining everything again.
need: Codex or Claude Code helps, but you can do it without
time: 45 min
out: A file of instructions under 20 lines, tested to see that it works
checked: 2026-12-30
---
## Explanation

You’re out for the evening and your brother’s minding your five-year-old. You’ve left a note on the bench.

Pasta’s in the fridge. She’ll tell you she’s allowed three episodes. It’s one. The bathroom door sticks, so don’t let her lock it.

You didn’t write “children have two legs”. Nor did you write “please look after her with care”.

### It’s always its first time here

You tell the AI that this project uses pnpm, not npm. Right you are, it says. You close it. Tomorrow you start a new conversation, and it types `npm install`.

It isn’t being difficult. Yesterday’s one and today’s one have never met.

So put what you say every time into a file in the project, called `AGENTS.md`. Many coding tools read it before they start work. Claude Code has its own, called `CLAUDE.md`, which does the same job.

It’s an ordinary text file with no special grammar. Write it the way you’d write to someone on their first day.

### What the note looks like

Here’s one for a small recipe site.

```md
# Recipe site

- Install packages with pnpm, not npm.
- After a change, run `pnpm check`. It checks links and pictures.
- Weights are in grams, not "a knob of". If it really varies, write "to taste".
- `recipes/old/` is Grandma's, scanned from her notebook. Leave the spelling mistakes in.
- Write new recipes in the style of `recipes/tomato-egg.md`.
```

Five lines, and each one is something you **couldn’t work out** by walking in and looking round. Why are the spelling mistakes still there? You could read the code all day and not find out. If nobody says, it’ll very kindly correct Grandma.

The last line is a labour-saver. You could write half a page of rules, or you could point at one that was done well.

While you’re writing, think about how you’d check it. “Weights are in grams” takes one glance. “Write with warmth” is another matter. You couldn’t say yourself which recipe has managed it.

### It takes up room the whole time

This file’s read in at the start of every new conversation, and there it stays, going along with every sentence you exchange.

Your brother would read a note of two hundred lines too. By the end of it, the bathroom door would have faded somewhat. Claude Code’s own guide suggests staying under two hundred lines. That’s a ceiling and not a target. For your first one, ten or so will do nicely.

Some things only concern certain files, and some are long lists of steps you need once in a while. Don’t pile them all up in here. The first sort can go in a file of its own in that subfolder. The second has a better home, and that’s the next topic.

There’s also a command that’ll write one for you. It looks through the project and turns out something very tidy. If you use it, treat it as a draft and go through line by line. Could it have seen this for itself? If so, out it goes.

### Two names, one text

People use different tools. Some read one name and some read the other. At the end of 2026, Claude Code reads `AGENTS.md` directly when there’s no `CLAUDE.md` in the folder or in any above it. Once there’s a `CLAUDE.md`, that’s the only one it reads unless you tell it otherwise.

To be safe with both, put the text in `AGENTS.md`, and add a `CLAUDE.md` with a single line in it.

```md
@AGENTS.md
```

The `@` means bring in what’s in that file.

If you’re not sure it’s read anything, don’t guess. In Claude Code, type `/memory` and it lists what it’s loaded. With another tool, start a new conversation and ask something that’s only in the note. Are we allowed to change Grandma’s recipes, for example?

There’s one more, and it’s only yours. It sits in your own home folder and holds your own habits, like “keep answers short”. That’s your business, and it needn’t go in everybody’s project.

### Does it do anything?

You’ve written it and you feel very reassured. So far nothing’s been proved.

Here’s how to try it. Take one small job and ask for it in the same words, once without the note and once with it, in a new conversation each time and starting from the same code. Then go down the lines. Did it do this one? What would it have done if the line hadn’t been there?

If both came out the same, that line’s a waste of paper.

If it didn’t do something, see whether you were too vague. Make it concrete, add an example and try again. Reading it isn’t the same as always obeying it. The note may say don’t let her lock the bathroom, but you’d still take the key out.

One last thing. Passwords and keys don’t go in there. This file travels with the project, and it’ll end up in a lot of places.

When you got home, your brother had added a line at the bottom. She also says she’s allowed to sleep in the bath. We compromised on the sofa.

## Topic · Writing an AGENTS.md and a CLAUDE.md

### Before we start

1. What have you told an AI more than three times?
2. Do you use Codex, Claude Code or only a chat window?

### Starting code

Have me make a small new project. We do all of this in agents-file and don't try it on a real project of mine:

```bash
mkdir agents-file &&
cd agents-file &&
npm init -y &&
npm pkg set type=module scripts.test="node --test" &&
git init &&
git config user.name "Learner" &&
git config user.email "learner@example.com"
```

Open it in VS Code and create price.mjs and price.test.mjs:

```js
// price.mjs: money is always in cents, as whole numbers
export function total(cents, people) {
  return cents * people;
}
```

```js
// price.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from './price.mjs';

test('two people', () => assert.equal(total(4500, 2), 9000));
```

Run `npm test`. Once one test passes, commit it.

### Quick checks

1. (Step 2) What doesn't need to go in?
2. (Step 3) If it's written down, will it always be done?
3. (Step 4) Do both files need the full text?

### Goals

- Write only the rules it can't guess, keep it short and test whether it works.
- Have two tools read one text, so nothing has to be changed twice.

### Leave out

Layered rules for large companies, every setting of every tool and automatic memory.

### References

<https://agents.md/>
<https://code.claude.com/docs/en/memory>
<https://learn.chatgpt.com/docs/agent-configuration/agents-md>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | With no instructions yet, ask the tool for a feature, 10% off for ten people or more | I've noted three things it decided that I hadn't mentioned. I've read `git status` and `git diff`, made sure the changes are all its own, and gone back with `git restore price.mjs price.test.mjs` |
| 2 | Write AGENTS.md with how to run the tests, the rules it can't guess and what it mustn't touch | Under 20 lines, and for each line I can say what happens without it |
| 3 | Put the code back to where step 1 began, keep AGENTS.md, start a new conversation and ask in exactly the same words | Every line has a tick or a cross, and those with a cross have been made more concrete |
| 4 | Find out which file my tool reads and make sure both kinds can read it | It answers “how do I run the tests here?” without looking at the code |
| 5 | Delete two useless lines, put the code back and try once more. Then commit only the instructions and note when I'd change them again | The result is no worse without the lines, and the commit holds only the instructions, not the discount code from the trials |

### Tutor notes and answer key (for the AI only)

**Step 1**

It can see the code and can't see the rules in my head. This step is for finding out what it guesses. What does it do with fractions of a cent, does it add tests, does it install a package? `git restore filename` throws away changes that haven't been added, mine too, and they can't be recovered. So look first, then name the files. Never restore everything at once.

1. Start only when `git status` is clean, and say just this: “Add a feature: 10% off for ten people or more.”
2. When it's done, look at `git status` and `git diff` and write down the three things.
3. Once it's certain the changes are all the tool's, run `git restore price.mjs price.test.mjs`. If it changed other existing files, look at those too and restore them by name.

If I have uncommitted changes of my own, or can't tell whose they are, stop, and commit or copy mine first. If it has already used `git add`, `git diff` won't show it, so use `git diff --staged`, then `git restore --staged filename`, then go back as above. If it made a commit, stop and look at that together before deciding. Don't use `git reset --hard`. `git restore` doesn't delete new files, so I open them and decide for myself. If they stay, the later trials aren't fair. Don't use `git clean`, which would delete the uncommitted AGENTS.md as well. With only a chat window, paste both files along with the sentence.

Ask before moving on: Should the things it guessed right go into the instructions?

Listen for: There's no hurry. If it can tell from the code, the line only takes up room.

**Step 2**

Write for someone on their first day, very capable, who doesn't know our habits. Three sorts belong in it, commands, rules that can't be guessed and things not to touch. Each should be something you can check, such as “money is whole numbers, in cents” and not “code should be elegant”. No passwords. Hints: The first line is to run `npm test` after a change. Which way do we round a discount? May it install packages? How should an error message sound? Have me save a copy outside this folder, because the file isn't committed until step 5 and Git couldn't bring it back. Save again whenever I change it.

Ask before moving on: Is “please write high-quality code” any use?

Listen for: No. It doesn't tell the tool to do anything different, and I can't check it.

**Step 3**

Only the instructions may differ, or we can't tell whether they made the difference. So before every trial the code goes back to where step 1 began. It has to be a new conversation, because the old one remembers. The file is guidance and not a lock. Before asking, look at `git status`. There should be nothing extra but AGENTS.md, and CLAUDE.md after step 4. Undo leftovers as in step 1. In Claude Code, type `/memory` first and check that this folder's AGENTS.md is listed. If it isn't, do step 4, add the one-line CLAUDE.md, and come back.

Ask before moving on: Something must never happen. Is it enough to write it here?

Listen for: No. Permissions, tests or CI have to stop it.

**Step 4**

Several tools read AGENTS.md, while CLAUDE.md is Claude Code's own. Claude Code now reads AGENTS.md directly when there's no CLAUDE.md. With both, it reads only CLAUDE.md by default. A CLAUDE.md with the one line `@AGENTS.md` is the safe way, and there's only one text to look after. My own habits go in my personal settings, not in the project.

Ask before moving on: What goes wrong if both hold the full text?

Listen for: Sooner or later only one gets changed, and the two tools follow different rules.

**Step 5**

It goes along with every conversation, so length costs money and things get overlooked. Test a deletion too. The time to add a line is when it makes the same mistake twice. Look for lines the code already shows and lines that say nothing. Put the code back, keep both instruction files and run step 3 again. Then put the code back once more, `git add AGENTS.md`, and CLAUDE.md if there is one, check in `git status` that only the instructions are staged, and commit.

Ask before moving on: Which is worse, an out-of-date rule or none?

Listen for: The out-of-date one. It'll be followed very conscientiously.

Quick checks: 1. What the code shows, and what nobody can check. 2. Not always. What really matters needs stopping some other way. 3. No, one text and a pointer to it.

Watch for two hundred generated lines committed unread, trials in an old conversation, and an API key in the file.

### Explain it back

A colleague says “the more we put in, the better”. What do you say? And what goes in your AGENTS.md?

For the AI only: It's read every single time, so keep only what can't be guessed and can be checked, and test each line. How to run the tests, rules the code doesn't show, and what not to touch.

### Next

What a skill is, and writing your own
