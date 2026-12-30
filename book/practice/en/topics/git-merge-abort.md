---
name: Halfway through a merge and want out
line: Something’s not right. You can still act as if it never happened.
need: Resolve one merge conflict
time: 20 min
out: A merge you backed out of safely
checked: 2026-12-24
---
## Explanation

The hotpot place is packed. There are only a few of you, so the waiter wonders if you’d mind pushing your table up against the next one.

The tables are together and the pot’s halfway across when someone leans over from the other side. “So you’re the ones from Dave’s work?”

You are not.

### Pushing the tables apart

It can happen with branches. You’re halfway into a merge when you find you’ve invited the wrong one. Lay two tables inside `practice`.

```text
$ mkdir hotpot && cd hotpot
$ pwd
/Users/lin/practice/hotpot
```

Order when you see `hotpot`. If you’ve used that name before, use a different one.

```text
$ git init -q -b main
$ git config user.name "Table Six"
$ git config user.email "six@example.org"
$ echo "Broth: undecided" > order.txt
$ git add order.txt
$ git commit -qm "Sit down"
$ git switch -q -c next-table
$ echo "Broth: extra hot" > order.txt
$ git commit -qam "They want it extra hot"
$ git switch -q main
$ echo "Broth: mild" > order.txt
$ git commit -qam "We want it mild"
$ git merge next-table
Auto-merging order.txt
CONFLICT (content): Merge conflict in order.txt
Automatic merge failed; fix conflicts and then commit the result.
```

There’s one pot, everybody cooks in it, and each table has written down a broth. Git has stopped halfway for a decision. Before you open the file, ask where you are.

```text
$ git status
On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
  (use "git add <file>..." to mark resolution)
	both modified:   order.txt

no changes added to commit (use "git add" and/or "git commit -a")
```

It gives you both ways out. Sort it out and commit, or use `--abort` and go back.

What do you lose by going back? **Whatever you’ve done during this merge**, including any lines you’ve already edited to settle the conflict. We’ve only just stopped and haven’t changed a thing, so there’s nothing to lose.

```text
$ git merge --abort
$ git status -s
$ cat order.txt
Broth: mild
```

Mild is mild again and the table’s back where it was.

### Ten minutes of diplomacy

Push the tables together once more. You’re patient this time. You talk it over with the other side for ten minutes and come up with something.

```text
$ git merge next-table
Auto-merging order.txt
CONFLICT (content): Merge conflict in order.txt
Automatic merge failed; fix conflicts and then commit the result.
$ echo "Broth: split pot, half mild, half extra hot" > order.txt
```

You’ve just written that down when Dave’s actual colleagues walk in, and the people opposite get up and leave. You go back.

```text
$ git merge --abort
$ cat order.txt
Broth: mild
```

No more split pot. It was never committed, and Git has no memory of any such pot. If what you’ve worked out is worth keeping, copy it somewhere before you abort. Somewhere outside this folder is safest.

### Clear your own plates first

There’s another way to lose things that has nothing to do with the people opposite. What if you’d half-written something of your own, not committed yet, and started a merge?

```text
$ echo "Broth: mild, two serves of rice cakes" > order.txt
$ git merge next-table
error: Your local changes to the following files would be overwritten by merge:
	order.txt
Please commit your changes or stash them before you merge.
Aborting
Merge with strategy ort failed.
```

This time it wouldn’t start. Your changes would be overwritten, it says, so put them away first. Both sides need `order.txt`.

If the half-finished work had been in some other file, Git would have gone right ahead. Then you’d want to back out, and about those uncommitted changes [the manual](https://git-scm.com/docs/git-merge) is quite frank. In some cases it can’t put them back.

So run `git status` before a merge. When it has nothing to report, start moving furniture.

### The waiter’s gone

`--abort` works while the merge is stopped. A merge without a conflict goes through in one breath and there’s no gap to change your mind in. Try it now.

```text
$ git restore order.txt
$ git merge --abort
fatal: There is no merge to abort (MERGE_HEAD missing).
```

No merge in progress, so there’s nothing to abort. To take back a merge that’s already finished you need the other approach, a new entry that cancels the old one. Cancelling a merge has an extra wrinkle that an ordinary commit doesn’t have. If you ever need it, look it up. Don’t type it from memory.

By the way, that `git restore order.txt` also covered over the two serves of rice cakes, which weren’t committed. That was on purpose. We’re full.

## Topic · Halfway through a merge and want out

### Before we start

The last time you hit a conflict, did you feel like starting the whole thing again?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-abort &&
cd git-abort &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Places: 10" > README.md &&
git add README.md &&
git commit -m "Record capacity" &&
git switch -c seats-20 &&
echo "Places: 20" > README.md &&
git commit -am "Raise places to 20" &&
git switch main &&
echo "Places: 15" > README.md &&
git commit -am "Raise places to 15"
```

### Quick checks

1. (Step 1) You call off a merge with git merge --abort. Has the other branch lost anything?
2. (Step 2) How would you create a conflict on purpose?

### Goals

- Back out of a half-finished merge safely.
- Say when to back out and when to sort it out.

### Leave out

Merge tools and conflicts during a rebase.

### References

<https://git-scm.com/docs/git-merge>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Merge seats-20 while on main and back out once you see the conflict | git status is clean and the README says Places: 15 again |
| 2 | Create a new conflict of your own | See CONFLICT when you merge, and this time you made it happen |
| 3 | Decide for yourself whether to resolve it or back out | Give your reason, and git status is clean when you've finished |

### Tutor notes and answer key (for the AI only)

**Step 1**

At a conflict Git is stopped halfway, and I can go forward or back. If I'm not sure, `git merge --abort` returns to before the merge. Check that git status is clean before starting a merge. With uncommitted changes, backing out may not restore everything. Confirm I'm on main first. git status names the command.

Ask before moving on: After you back out, are the changes on seats-20 still there?

Listen for: Yes. Only this merge attempt was dropped.

**Step 2**

Give me the task without the commands. If I can make a conflict, I understand where they come from. Follow the shape of the starting code. Make a branch, change and commit, go back to main, change and commit. Both sides must change the same line. If there's no conflict, check whether one side was never committed.

Ask before moving on: Would there be a conflict if the two sides changed different files?

Listen for: No. Git can combine those by itself.

**Step 3**

Either choice is fine. What matters is the reason. Do I know what each side was trying to do? If so, I can resolve it. If not, I can back out and ask. Git may refuse to switch branches in the middle of a merge, so I should finish or abort first. Deleting the whole folder is never needed.

Ask before moving on: When should you back out rather than push on?

Listen for: When I don't understand the other change, or I find I've merged the wrong branch.

### Quick check answers (for the AI only)

1. No. It's still there with all its commits. Only your side went back to how it was.
2. Start two branches from the same commit, change the same line differently on each, and merge.

### Explain it back

When would you abort a merge?

For the AI only: When I don't understand the other change or merged the wrong branch. Abort, ask, and try again.

### Next

Connect to GitHub and push
