---
name: Undo a change you’ve committed
line: Committed a mistake? Commit the opposite.
need: Commit changes and read git log
time: 25 min
out: Your own small table of what to do when you regret something
checked: 2026-12-24
---
## Explanation

There’s a rule about the account book at the milk bar. No tearing out pages and no scribbling over anything.

If you get something wrong, you start a new line underneath and cancel out the bad one. Accountants do much the same and call it a reversal. Whoever opens the book later can see there was a mistake and that somebody put it right.

### The eighty-dollar honey

Open a shop inside `practice`.

```text
$ mkdir milk-bar && cd milk-bar
$ pwd
/Users/lin/practice/milk-bar
```

Open the doors once you see `milk-bar`. If the name’s been used, call the shop something else.

```text
$ git init -q -b main
$ git config user.name "Milk Bar"
$ git config user.email "shop@example.org"
$ echo "Honey: 8 dollars" > honey.txt
$ echo "7 am to 9 pm" > hours.txt
$ git add .
$ git commit -qm "Open the shop"
$ echo "Honey: 80 dollars" > honey.txt
$ git commit -qam "Put up the honey"
$ echo "7 am to 9 pm, closed Sundays" > hours.txt
$ git commit -qam "Close on Sundays"
$ git log --oneline
fff6ceb (HEAD -> main) Close on Sundays
8735553 Put up the honey
0e5a478 Open the shop
```

The honey was going up to nine. A finger slipped and it went to eighty. By the time anyone noticed, there was another entry on top about Sundays.

### A new line underneath

The mistake is the one in the middle. Open it before you do anything and make sure you’ve got the right one.

```diff
$ git show --format=%s 8735553
Put up the honey

diff --git a/honey.txt b/honey.txt
index 16619e2..39d63ea 100644
--- a/honey.txt
+++ b/honey.txt
@@ -1 +1 @@
-Honey: 8 dollars
+Honey: 80 dollars
```

Now ask Git to write the exact opposite. Whatever that commit took away goes back, and whatever it added comes out.

```text
$ git revert --no-edit 8735553
[main 45fd3ba] Revert "Put up the honey"
 Date: Wed Dec 30 20:35:52 2026 +1100
 1 file changed, 1 insertion(+), 1 deletion(-)
$ cat honey.txt
Honey: 8 dollars
$ cat hours.txt
7 am to 9 pm, closed Sundays
```

`--no-edit` accepts the message Git has drafted for you, so no editor opens.

Honey’s back to eight. The shop still shuts on Sundays.

That second part is where people come unstuck. `revert` sounds like going back to a certain day. If we’d really gone back, the Sunday rule would have gone as well. It cancels that one entry and leaves everything written after it alone.

It cancels the whole of that entry, mind you. If the price of jam had changed in the same commit, the jam would go back too. That’s why we looked first.

```text
$ git log --oneline
45fd3ba (HEAD -> main) Revert "Put up the honey"
fff6ceb Close on Sundays
8735553 Put up the honey
0e5a478 Open the shop
```

Four lines. The mistake is still there, with another line above to say it’s been cancelled. If you cancelled the wrong thing, cancel the cancellation and the honey’s back up to eighty. Nothing got thrown away at any point.

### Why not just tear out the page?

People on the internet will show you something quicker. `git reset --hard` followed by the ID of an earlier commit. That’s tearing out pages. Every page after that ID comes off your branch at once. Changes in tracked files that you hadn’t committed go with them, and those you’ll most likely never see again.

If the book is yours alone, maybe nobody will know. But the supplier copied it out yesterday. You’ve torn a page out of yours and theirs still has it. Next time the two of you sit down to compare, whose page is that?

A new line saves you the conversation. The supplier copies out one more line and the books agree.

### When it won’t go through

| On the screen | What’s going on |
|---|---|
| `Your local changes to the following files would be overwritten` | You’ve got something uncommitted in your hands. Git hasn’t touched anything. Put your own work away first and try again. |
| `CONFLICT` | A later commit changed the same line and Git won’t choose for you. If you’re not sure, `git revert --abort` takes you back to before you started. |
| You’re suddenly in an editor you’ve never seen before | You left off `--no-edit` and it’s waiting for a message. If it looks like Vim, type `:q` and press Enter to use the one Git drafted. |

Nobody ever bought the eighty-dollar honey. One person did pick it up, ask how much, and put it back with both hands.

## Topic · Undo a change you’ve committed

### Before we start

Have you ever committed something and regretted it straight away?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-revert &&
cd git-revert &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Places: 10" > README.md &&
git add README.md &&
git commit -m "Record capacity" &&
echo "Places: 20" > README.md &&
git add README.md &&
git commit -m "Raise places to 20"
```

### Quick checks

1. (Step 1) How do you see what a particular commit changed?
2. (Step 2) The commit that's wrong hasn't been pushed. It's only on your own computer. Can you use `git revert`?

### Goals

- Undo a commit with git revert.
- Explain why I don't just delete it from the history.

### Leave out

The various uses of git reset, reflog and rebasing.

### References

<https://git-scm.com/docs/git-revert>
<https://git-scm.com/docs/git-show>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Find the commit that raised the places to 20 and see what it changed | Give its ID and say which line changed, from what to what |
| 2 | Undo that commit with git revert | git log --oneline has three lines and the file says Places: 10 |
| 3 | Write a table for changes not added, added but not committed, and committed, with how to undo each and whether you can get it back | All three rows are right and in your own words |

### Tutor notes and answer key (for the AI only)

**Step 1**

Identify the commit before undoing anything. `git log --oneline` starts each line with an ID, and the first few characters are enough. `git show ID` prints that commit's change, with minus for what was there and plus for what replaced it.

Ask before moving on: Why look before you undo?

Listen for: To avoid undoing the wrong one. A commit may also hold other changes, and they'd be undone with it.

**Step 2**

We don't rub out what's been committed. We add an opposite change, so the history shows both. For a commit others may already have, use revert and don't rewrite history. git reset --hard discards work, so leave it alone for now. The command is `git revert --no-edit ID` with the ID from step 1. Then look at the log and the file again. revert undoes only that commit's change. It doesn't go back to that point. If I'm stuck in an editor, I probably left off --no-edit, and `:q` then Enter leaves Vim. This is the latest commit, so there shouldn't be a conflict. If there is one, check the ID.

Ask before moving on: Why not simply delete that commit?

Listen for: Others may already have it. Delete it and the two histories no longer match.

**Step 3**

Give me the task without the answer. If I haven't learned the first two rows, let me fill in the one I know and suggest the topic on undoing a change I haven't committed. Each row should say what gets lost.

Ask before moving on: Which kind of change can't Git help you with?

Listen for: One that was never added or committed.

### Quick check answers (for the AI only)

1. `git show ID`.
2. Yes, it works anywhere. It only leaves one more entry in the history. For a commit other people already have, it's the one to use.

### Explain it back

How do you undo a commit that others already have?

For the AI only: Use git revert. It adds a new commit that reverses the change, so the shared history stays as it was.

### Next

Branches: making one and switching
