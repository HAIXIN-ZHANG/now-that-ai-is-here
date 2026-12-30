---
name: A repository’s own rules: PR template, CODEOWNERS, protected branches
line: There are four rules on the wall of the shared kitchen. Every one of them used to be an evening.
need: Can make a branch, commit and open a pull request
time: 40 min
out: A pull request written by the rules, and three kinds of rule in a repository of your own
checked: 2026-12-31
---
## Explanation

There’s a kitchen at the back of the community centre, and anybody can cook in it. A sheet of paper’s taped to the wall:

Last one out turns the gas off. Wash the knives and put them back in the block. The top shelf of the fridge is Maureen’s. If the oven won’t light, get Mei. Do not fix it yourself.

The first time you come, it seems a bit much. People who’ve been coming for years know that nobody sat down and thought those up. Every one of them used to be an evening.

### Read the wall first

A code repository has a wall like that too. It’s just that the bits of paper are all over the place. In a repository you’ve never seen, look for these before you touch anything:

- `README.md` says what this is and how to get it running.
- `CONTRIBUTING.md` says what to do if you want to change something: what to call a branch, which checks to run, how it gets merged.
- The `.github` folder has a few things in it for GitHub to read.

Give it ten minutes. What you save is the next morning, when somebody answers you very politely, “Would you mind having a look at our guidelines?”

### The list by the door

Later on the kitchen got another sheet, by the door, for running your eye down on the way out. Gas off? Windows shut? Bin taken out?

`.github/pull_request_template.md` is that one. With it there, whoever opens a pull request finds a few headings already waiting in the box: what changed, why, and how you checked. It isn’t clever and it can’t stop anybody. You can leave it all blank and send it anyway. What’s good about it is that nobody has to remember.

So keep it short. With twenty things on the list, people learn to tick all the way down with their eyes shut.

### Whose shelf is it?

`.github/CODEOWNERS` says who has to be asked when you touch something:

```text
*              @maureen
/oven/         @mei
/oven/*.txt    @maureen
```

On the left is the place, and on the right is the person. Change the program for the oven, and GitHub goes and asks Mei.

In one way it isn’t like ordinary reading. If a file fits several lines, only the last of them counts. `/oven/clean.txt` fits all three. Maureen gets asked, and Mei never hears about it. So the more particular a line is, the further down it goes.

The people in it also have to be allowed to write to the repository. If they aren’t, their line doesn’t count.

### The gas main

Somebody will always miss what’s on the wall. Gas is too serious for that, so the kitchen has put a little box over the main tap. If you don’t go through the box, it won’t turn.

A protected branch is that box. Put it on `main`, and nobody can push to it directly any more. They have to open a pull request. You can ask for more: that it can’t be merged until the automatic checks have passed, or until whoever looks after that part has said yes. Overwriting the history and deleting the branch are stopped as well, without your asking.

The others are written for people. This one’s watched by a machine. It’s worth putting something in the box when it’s really gone wrong before, and you couldn’t stand it happening again. If everything’s locked up, and it takes three people with keys to make a bowl of noodles, then before the week’s out somebody will have had a master key cut.

There is a master key, in fact. Administrators aren’t held to it unless you tick one more thing, and then it covers you as well.

### The one that makes no sense

There’s one rule that looks unnecessary to you, whichever way you turn it.

Do as it says first, and then go and ask where it came from. Maybe you weren’t there that evening. Maybe it really is out of date, and the oven was replaced ages ago. In that case, open a pull request that changes just that one, and say why. That’s how every sheet on that wall got there.

## Topic · A repository's own rules: PR template, CODEOWNERS, protected branches

### Before we start

1. Have you ever suggested a change to somebody else's repository? Which files did you look at first?
2. Do you have a public practice repository on GitHub? If not, that's fine. It can wait until Step 4.

### Starting code

A ticket. The school and the people are made up:

```text
SIGN-21  Materials fee goes from $20 to $15

The teachers have already told the parents. It starts next Monday.
```

First type `node -v`. It has to be 22 or newer. `cd` to wherever you keep your practice folders, make a new file called `make-rules.mjs`, and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'rules-practice';
mkdirSync(root); // if there is already a folder by that name, it stops here and overwrites nothing
const put = (name, text) => {
  mkdirSync(dirname(join(root, name)), { recursive: true });
  writeFileSync(join(root, name), text);
};
const git = (...args) => execFileSync('git', args, { cwd: root });

put('README.md', `# Weekend School sign-up

npm start shows the price list, npm test runs the tests. Before you change anything, read CONTRIBUTING.md.
`);
put('CONTRIBUTING.md', `# If you want to change something, start here

- Branch from the latest main. The name is the ticket number and a few words, such as SIGN-12-room-name
- Nobody pushes to main. Everything goes through a pull request, merged with Squash and merge
- One pull request does one ticket. If you see something else that is wrong, open another ticket
- If you change anything about money, there has to be a test with the exact amount in it
- The files in data/ are exported by the teachers. Do not edit them by hand
`);
put('.github/pull_request_template.md', `## Ticket

## What changed, and why

## How I checked
<!-- Write what you really did. If you did not do it, say so -->

- [ ] npm test passes
- [ ] If money changed, there is a test with the exact amount in it
- [ ] If a page changed, there is a picture

## After it is merged, who still has to do what
`);
put('.github/CODEOWNERS', `# Later lines win over earlier ones
*                 @demo-harriet
/src/pay/         @demo-omar
/data/            @demo-lin
*.test.js         @demo-harriet
`);
put('package.json', `{
  "name": "rules-practice",
  "private": true,
  "type": "module",
  "scripts": { "start": "node src/list.js", "test": "node --test" }
}
`);
put('data/courses.json', `[
  { "name": "English", "price": 8000 },
  { "name": "Coding", "price": 12000 }
]
`);
put('src/pay/fee.js', `// All money is in cents
export const MATERIAL_FEE = 2000;

export const total = (course) => course.price + MATERIAL_FEE;
`);
put('src/pay/fee.test.js', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { total } from './fee.js';

test('the fee and the materials together', () => {
  assert.ok(total({ price: 8000 }) > 8000);
});
`);
put('src/list.js', `import { readFileSync } from 'node:fs';
import { total } from './pay/fee.js';

const courses = JSON.parse(readFileSync('data/courses.json', 'utf8'));
for (const course of courses) console.log(course.name + ', altogther $' + total(course) / 100);
`);
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Practice');
git('config', 'user.email', 'practice@example.com');
git('add', '.');
git('commit', '-q', '-m', 'The price list, and the rules of this repository');
console.log('Done: cd ' + root);
```

Run `node make-rules.mjs`, then `cd rules-practice`. The rules of this repository are all written down in there. Don't read them out to me. I'll go and find them.

### Quick checks

1. (Step 1) In `CODEOWNERS`, `/docs/ @demo-omar` is at the top and `* @demo-harriet` is at the bottom. You change `docs/a.md`. Who gets asked to look?
2. (Step 3) There's something in the template you haven't done. What do you write?
3. (Step 4) With only a PR template and `CONTRIBUTING.md`, can you stop somebody pushing straight to `main`?

### Goals

- In a repository I've never seen, find out in ten minutes how to make a branch, what to run and who to ask.
- Fill in a pull request from a template, and be honest about what I didn't do.
- Give my own repository a template, a `CODEOWNERS` and a protected branch, and try whether it really stops me.

### Leave out

Team permissions in an organisation, the details of rulesets, and how to write automatic checks (see "Check every push automatically").

### References

<https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository>
<https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners>
<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches>
<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule>
<https://docs.github.com/en/get-started/learning-about-github/githubs-plans>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Leave the code alone. Find the rules this ticket has to follow, and write them in five lines | What to call the branch, what to run, who to ask, how to merge and what not to touch, each with the file I found it in |
| 2 | Make a branch by the rules, change the materials fee, and add to the test | The test has the exact amount for English in it, $95. `git diff main` has only this ticket in it |
| 3 | Fill in the pull request description from the template and save it outside the repository. Then answer one question from you as the reviewer | There's something under every heading. What I didn't do says so. Under the last one I've thought of the people who've already paid |
| 4 | Add all three to a public practice repository of my own, then push straight to `main` on purpose | The push is refused. A pull request can be merged |

### Tutor notes and answer key (for the AI only)

**Step 1**

Look at the names of the files before opening any. `ls -a`, because the ones that start with a dot don't usually show.

I should find: a branch with `SIGN-21-` and a few words. `npm test`. Merge with Squash and merge. `data/` isn't edited by hand. If money changes, there's a test with the exact amount.

Who to ask: `src/pay/fee.js` fits the first and second lines, and the later one wins, so it's `@demo-omar`. `src/pay/fee.test.js` fits the last line as well, so it's `@demo-harriet`. If I change both files, both get asked.

If I'm stuck: the rules aren't only in `CONTRIBUTING.md`. The first line of `CODEOWNERS` says how to read it. Go file by file, not a whole folder at a time.

Ask before moving on: Omar wants to look at the tests as well. How would you change that file?

Listen for: Add `/src/pay/*.test.js @demo-omar` at the end, or move the `/src/pay/` line to the bottom.

**Step 2**

The money in `fee.js` is in cents, so $20 is written as 2000.

After changing it to 1500, the old test's still green, because all it looks at is "more than the fee". The rule wants the exact amount: `assert.equal(total({ price: 8000 }), 9500)`.

I'll probably notice that the screen says "altogther". That's something else. By the rules it goes in another ticket and doesn't get fixed on the way past. If I haven't seen it, mention it and let me decide.

If I'm stuck: change the test first and see it go red, then change the number. `npm start` should show 95 for English and 135 for Coding. Before committing, look at `git diff` and count the files.

Ask before moving on: Does `data/courses.json` have to change?

Listen for: No. That's the price of the course and not the materials, and the file's exported, so it isn't edited by hand.

**Step 3**

Open `.github/pull_request_template.md`, copy all four headings, and save them as `pr.md` outside the repository. We aren't really sending this one.

I haven't touched a page, so next to that one I write "no page changed". I don't leave it blank and I don't tick it.

You play Harriet, and ask one question only: "What about parents who've already paid the $20?"

A good answer: code can't settle that. The teachers have to say whether there's a refund, and from which day. Write it under the last heading, and ask before merging.

If I'm stuck: "why" is what the teachers decided, and next Monday. "How I checked" is the command and the numbers I saw. The spelling mistake gets one sentence about its own ticket.

Ask before moving on: Why isn't it enough to write "all the tests pass"?

Listen for: The old test passed too, and it couldn't look after this number. Only if I say which test I added will the reader know.

**Step 4**

Use a practice repository of my own and not the one above. With a free personal account, only public repositories can have protected branches. For a private one, see in the official plans on the day what's needed. Don't pay for the sake of practice. If I haven't got a public repository, explain this step to me and then have me say it back. Before making one public, look for anything in it that people shouldn't see. The old commits become public as well.

Put all three in place. Four or five lines are plenty for `.github/pull_request_template.md`. `.github/CODEOWNERS` has `*` and my own user name. Push to `main`. A template only works once it's on the default branch.

Then add the protection. I click this myself: Settings, Branches, Add classic branch protection rule. The name's `main`. Tick Require a pull request before merging. If there's only me, untick Require approvals inside it. I can't approve my own, so if it's left on nobody can merge anything. Then tick Do not allow bypassing the above settings. I'm the administrator, and otherwise it won't stop me. If the menus are different, go by the official page.

Try it: change a word and `git push origin main`. It'll say something about a `protected branch` and refuse. Then make a branch from this commit, push it, open a pull request, and see whether the headings are already in the box.

If I'm stuck: if the push went through, that last tick is probably missing. After a refusal the commit's still on my computer and nothing's lost: `git switch -c` and a new name. My local `main` has one commit too many. After merging, `git switch main` and `git pull`, and if they don't fit, ask you. No force push.

Ask before moving on: I wrote the pull request, and I'm the only owner. Who does GitHub ask?

Listen for: There's nobody else to ask. In a repository with one person, `CODEOWNERS` isn't much use until there's a second. A protected branch is useful even for one. It's there for when my own fingers are too quick.

### Quick check answers (for the AI only)

1. `@demo-harriet`. `*` fits everything and it's last, so the line at the top doesn't count.
2. Say that I didn't do it, and why.
3. No. Those two are for people to read. `main` has to be protected.

### Common mistakes (for the AI only)

- Putting `*`, the widest one, at the end, so that none of the lines above it count.
- Having twenty things in the template, so that people tick straight down.
- Asking for two approvals in a repository with one person, and locking yourself out.
- Finding the rules a nuisance and going round them as an administrator without telling anybody.

### Explain it back

1. A new colleague asks, "Why do I have to open a pull request to fix a typo?" What do you say?
2. What do you look at before making your first change in a new repository?

For the AI only: The box can't tell a typo from a big change. With one way for everything, nobody has to decide, and a small change is quick to read. If it's really too slow, change the rule together, and don't each look for a side door. For the second: read the README and the contributing guide, then look in the .github folder for a pull request template, code owners and checks. Also read a few merged pull requests to see how people really work.

### Next

One look before you leave: check before each commit.
