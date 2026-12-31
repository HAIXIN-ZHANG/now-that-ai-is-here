---
name: git stash: half done here, something to fix there
line: There’s half a jigsaw all over the dining table, and the visitors are at the gate.
need: Can make a branch, switch, commit and merge it back
time: 25 min
out: One urgent thing fixed, and a half-finished one with nothing missing
checked: 2026-12-31
---
## Explanation

There’s a thousand-piece jigsaw on the dining table. It’s about half done, and the sky’s only just starting to look like a sky. Then the gate goes. They’re early, and that’s the table they’re having dinner at.

You can’t bear to break it up. If you leave it, there’s nowhere to put the plates. People who’ve done this before start with a board underneath. They pick the whole thing up and slide it under the couch.

It’s often like that with code. You’re halfway through something here and it won’t even run. Then from over there comes, “The price is wrong. It has to be changed now.”

### Pick it up, slide it under

Priya’s writing the notice for the book club. She’s just added a line and hasn’t closed the bracket. Somebody comes over to say the place is wrong. It’s level 2 and not level 3.

```text
$ git status -s
 M notice.txt
?? names.txt
$ git stash push -m "what to bring, half written"
Saved working directory and index state On main: what to bring, half written
$ git status -s
?? names.txt
```

The half-written line has gone, `notice.txt` is back to the way it was at the last commit, and the table’s clear. Nothing’s lost. Git’s put it away, and `git stash list` shows you where:

```text
$ git stash list
stash@{0}: On main: what to bring, half written
```

What comes after `-m` is a note to yourself. You can leave it out, and then all it remembers is which branch and which commit you were on when you put it away. In a few days you’ll be looking at three that are nearly the same, and opening them one at a time to see which is which.

### There’s one thing left on the table

`names.txt` didn’t go. The two question marks in front of it mean Git’s never seen that file before. It’s new, and new ones don’t get put away unless you say so.

To take it as well, add `-u`. If you forget, it isn’t lost. It’s where it was. But when you switch to another branch it comes along too, and before you know it it’s got mixed up in a commit over there.

### Getting it back out

With the table clear, Priya changes the 3 to a 2 and commits. The visitors have dinner and go home. Now the board can come back up, with `git stash pop`.

If the two changes aren’t in the same place, they fit together without any fuss, and the one under the couch is cleared away for you. No such luck today. They’re right next to each other:

```text
$ git stash pop
Auto-merging notice.txt
CONFLICT (content): Merge conflict in notice.txt
…
The stash entry is kept in case you need it again.
```

It’s the same as a conflict when you merge a branch. Open the file, make one version out of what the two sides say, then `git add`. The line that matters is the last one. When there’s a conflict it doesn’t throw away what it was keeping, so if you make a mess of it you can start again. When it’s all sorted out, you don’t need that one any more. Clear it away yourself with `git stash drop`.

### Under the couch isn’t a cupboard

It’s so easy to put things away like this, and that’s just the trouble. What’s under the couch has one bad habit. You can’t see it, so you don’t think of it.

A month later `git stash list` prints seven of them, and the first three are all called `WIP on main`. Those are the ones without a note. They haven’t gone to GitHub either. If the computer dies, so do they.

So think of it as lasting about as long as dinner. If you won’t be back today, do the decent thing and commit it on your own branch, with “not finished, just saving this” for a message, and push. There’s no shame in a half-finished commit. You can tidy it up before it’s merged.

And have a look at which branch you’re on before you pick the board up. When you bring it back, it won’t ask where you’re standing. Wherever that is, that’s where it goes.

## Topic · git stash: half done here, something to fix there

### Before we start

1. You're halfway through a change and somebody wants something else fixed. What do you usually do?
2. Can you make a branch and merge one?

### Starting code

Have me run this somewhere new:

```bash
mkdir stash-practice &&
cd stash-practice &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
printf '<h1>Sign up</h1>\n<p>English, 12 places</p>\n<p>Fee $80</p>\n<!-- the form goes below -->\n' > index.html &&
git add index.html &&
git commit -m "Sign-up page" &&
git switch -c add-cancel &&
printf '<form><button>Cancel my place</button></form>\n' >> index.html &&
git commit -am "Add a cancel button" &&
printf '<p>After you cancel, your place (not finished\n' >> index.html &&
echo 'Ask the teacher: can people still cancel on the day it starts?' > questions.md
```

Now I'm on `add-cancel`, the last line of the page is half written, and there's a new file with a question in it. And then this comes in: the fee on `main` is wrong. It's $60, and parents are already asking.

### Quick checks

1. (Step 1) If there are changes you haven't committed, does `git switch` always refuse?
2. (Step 2) You've made a new file and run `git add` on it, but not committed. Does `git stash push` without `-u` take it?
3. (Step 4) You've stashed twice. If you just type `git stash pop`, which one comes back?

### Goals

- Put unfinished work away, fix something else, and get all of it back.
- Say when to stash and when to commit.

### Leave out

`git worktree`, stashing only part of the changes, and finding a stash you've already thrown away.

### References

<https://git-scm.com/docs/git-stash>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | See what I've got in hand, then try switching straight to `main` | I see it refuse, and can say what it's afraid of |
| 2 | Put both things away, with a note | `git status` is clean and `questions.md` has gone from sight. `git stash list` has one, and I understand the note |
| 3 | Make a branch from `main`, change the fee to $60, commit and merge it back | `main` says $60, and there's no half sentence about cancelling |
| 4 | Go back to `add-cancel` and get out what I put away | The half sentence and `questions.md` are both there, and `git stash list` is empty |
| 5 | Finish that line and commit, then merge `main` in | On `add-cancel` the fee is $60 and the cancel button's there |

### Tutor notes and answer key (for the AI only)

This repository isn't connected to GitHub, so the merging happens on my own computer. If I have things stashed in a real project, leave them alone. `git stash clear` throws them all away, and we don't use it here.

**Step 1**

First `git status -s`, then `git switch main`. `index.html` is different on the two branches, and I have changes in it that aren't committed. Switching would have to write over them, so Git stops and touches nothing.

If I'm stuck: read the line under `error:` to see which file it is. It gives two ways out, commit or stash. `M` means changed, and `??` means Git hasn't seen it before.

Ask before moving on: If there were only `questions.md`, could I switch?

Listen for: Yes, and it would come along. There's no file by that name over there, so nothing gets written over.

**Step 2**

`git stash push -u -m "cancelling, half written"`. `-u` takes new files Git hasn't seen, and `-m` is the note. Files ignored by `.gitignore` aren't taken, and don't need to be.

If I'm stuck: `git status -s` afterwards should print nothing. The note's in `git stash list`. `git stash show -p -u 'stash@{0}'` shows what's inside.

Ask before moving on: The computer dies now. Is this still anywhere? Is it on GitHub?

Listen for: It's gone. A stash is only on this computer, and a push doesn't take it along.

**Step 3**

The table's clear, so mend it the usual way: a branch `fix-price` from `main`, one change, a commit, and a merge. Change only the line with the fee. If I see something else, leave it for now.

If I'm stuck: `git switch main`, then `git switch -c fix-price`. Before committing, `git diff` should show one line that's different. Then `git switch main` and `git merge fix-price`.

Ask before moving on: It's urgent. Can I commit straight to `main`?

Listen for: In my own practice, yes. With other people, follow the repository's rules. Even when it's urgent, somebody else should have a look.

**Step 4**

First go back to the branch it came from, then get it out. `git switch add-cancel`, then `git stash pop`. `pop` brings it back and clears it away if it fits. `apply` brings it back and keeps a copy.

If I'm stuck: `git branch` beforehand shows where I'm standing. Afterwards look at `git status -s` and `ls`. If I've popped it on `main` by accident, don't commit. Stash it again, switch to the right branch and get it out there.

Ask before moving on: What if `pop` gives a conflict?

Listen for: Do what I'd do with a merge conflict. Open the file, sort it out, `git add`. What was put away is still there. When I'm sure it's right, `git stash drop`.

**Step 5**

Finish the half sentence, for example "After you cancel, your place goes to somebody else". Take out the bracket and add the closing tag.

If I'm stuck: `git add index.html questions.md`, because both have to go in. Commit first and then `git merge main`. The other way round, it'll refuse. If an editor opens, save and close it.

Ask before moving on: I can't finish today, and I'll carry on tomorrow on another computer. Stash or commit?

Listen for: Commit to my own branch, say it isn't finished, and push. A stash can't come with me.

### Quick check answers (for the AI only)

1. No. If that file's the same on both sides, or it's new, it comes along. It only refuses when it would write over your changes.
2. Yes. Git knows about it already. `-u` is for the ones that haven't been added.
3. The one you stashed last. For the one before, `git stash pop 'stash@{1}'`.

### Common mistakes (for the AI only)

- Leaving out `-u`, so that the new file comes along to the other branch and gets swept into a commit by `git add .`.
- Stashing twice and thinking the second one was added to the first. It's a separate one. The smaller number is the newer.
- Typing `git stash clear` because it looks untidy, and then remembering there was one you needed.
- Using a stash as a backup, and leaving it there for weeks.

### Explain it back

1. A colleague says, "I just make a copy of the whole folder. Works for me." What do you say?
2. You're halfway through a change and something urgent comes in. What do you do?

For the AI only: It does work. But in a few days there are two folders and I can't tell which is newer, and putting them back together has to be done by eye. With a stash there's only one, and Git helps fit it back in. For the second: if it's a quick fix, stash the work with a note, switch to main and fix it on its own branch, then come back and pop the stash. If I won't be back today, commit to my own branch and push it.

### Next

Connect to GitHub and push
