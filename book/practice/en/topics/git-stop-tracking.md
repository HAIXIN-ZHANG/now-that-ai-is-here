---
name: Stop tracking a file you’ve already committed
line: The list came too late. First you have to ask Git to let go.
need: Write a .gitignore
time: 20 min
out: A file Git no longer tracks that’s still on your computer
checked: 2026-12-24
---
## Explanation

You put a sticker on the letterbox. No junk mail.

The next day there’s no junk mail. The day after, you open it up and lying there, nice and flat, is a fitness magazine.

There’s nothing wrong with the sticker. You subscribed to that magazine yourself, in January.

### Things you signed up for

A lot of people take up exercise in January, and some of them start a folder. Inside `practice`:

```text
$ mkdir gym && cd gym
$ pwd
/Users/lin/practice/gym
```

Wait for `gym` at the end of the path. If you’ve already got one, pick another name. Anyone can see the plan. The weight is nobody’s business, but it was the first day and `git add .` was quicker.

```text
$ git init -q -b main
$ git config user.name "Gym"
$ git config user.email "gym@example.org"
$ echo "Monday, run" > plan.txt
$ echo "72.4" > weight.txt
$ git add .
$ git commit -qm "Starting today"
$ git ls-files
plan.txt
weight.txt
```

`git ls-files` lists the files Git is tracking. Think of it as your subscriptions. `weight.txt` is on there.

Now put up a `.gitignore` and get back on the scales.

```text
$ echo "weight.txt" > .gitignore
$ echo "73.1" > weight.txt
$ git status -s
 M weight.txt
?? .gitignore
```

Sticker’s up. The weight’s still showing. A `.gitignore` only says “don’t bother” about files Git isn’t tracking yet. It has no say over anything you’ve already subscribed to.

Sometimes there are dozens of files and you’ve lost track of what you signed up for. This one only looks. It picks out whatever is on both the sticker and the subscription list.

```text
$ git ls-files -ci --exclude-standard
weight.txt
```

### Ringing up to cancel

Watch one word before you go any further. `git rm weight.txt` is for taking away both copies, the one in Git’s list and the one on your disk. You want to keep yours. That takes `--cached`, which tells it to touch Git’s side only.

```text
$ git rm --cached weight.txt
rm 'weight.txt'
$ git status -s
D  weight.txt
?? .gitignore
$ cat weight.txt
73.1
```

The `D` looks alarming. It means the next commit won’t have this file in it. Your 73.1 is right where you left it. Commit that together with the sticker and weigh in again.

```text
$ git add .gitignore
$ git commit -qm "Keep the weight out of it"
$ echo "72.9" > weight.txt
$ git status -s
```

The last command has nothing to say. From here on it’s between you and the scales.

You need the cancellation and the sticker. Cancel without putting up the sticker, and the next `git add .` signs you up all over again.

### What about your gym buddy?

If other people use this repository, have a word with them before you commit. What you’ve kept is the copy on your own disk. When your gym buddy pulls, their Git follows the commit, and the commit says this file is gone.

Have a think about what happens to their copy. The exercise will ask you. Meanwhile it wouldn’t hurt if they put a copy somewhere else first.

### The back issues

Cancelling takes care of next month. The ones that already came are still on the shelf. That 72.4 is in the first commit, and anyone with the repository can leaf back and find it.

If it’s your weight, you go a bit red and life goes on. If it was a password, don’t start here. Go to wherever it was issued, cancel it there and get a new one. Then come back and tidy up.

## Topic · Stop tracking a file you’ve already committed

### Before we start

Have you ever committed a file you shouldn't have? If it held a real password, revoke that first and come back to practise afterwards.

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-untrack &&
cd git-untrack &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Course enrolment" > README.md &&
echo "For my eyes only" > notes.txt &&
git add . &&
git commit -m "Start the project"
```

### Quick checks

1. (Step 1) `.gitignore` already says `*.log`. After that, `run.log` turns up for the first time. Does `git add .` pick it up?
2. (Step 2) How do you get Git to stop tracking it without deleting it from your disk?
3. (Step 3) You've stopped tracking the file and pushed. A new colleague clones the repository. Is the file in their folder?

### Goals

- Get Git to stop tracking a file and keep my own copy.
- Say what this doesn't erase.

### Leave out

Rewriting history and global ignore files.

### References

<https://git-scm.com/docs/gitignore>
<https://git-scm.com/docs/git-rm>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add notes.txt to .gitignore, then change its contents | git status still lists notes.txt as modified, and you can say why |
| 2 | Get Git to stop tracking it, then commit | Change notes.txt again and git status no longer lists it, with the file still on your disk |
| 3 | Find the old contents of notes.txt in the history | See the line For my eyes only and say what you'd do if it were a real password |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess first whether Git will still watch the file once it's on the list. .gitignore only covers files that aren't tracked yet. Add one line, `notes.txt`, write another sentence in the file, save and look at what follows modified in git status.

Ask before moving on: Why doesn't the list keep it out?

Listen for: Git was already tracking it, so the list doesn't apply.

**Step 2**

Git has to let go before the list can work. The command is `git rm --cached notes.txt`. Without --cached the file on disk is deleted too. Stage .gitignore and commit both together, then use `ls` to see that the file is still there. If I left out --cached and haven't committed, `git restore --staged --worktree notes.txt` brings back the last committed contents. Edits I hadn't committed can't be recovered. If I forget the .gitignore line, the next git add . puts the file back.

Ask before moving on: What happens to notes.txt on a colleague's computer when they pull this commit?

Listen for: It's deleted. As far as their Git is concerned, this commit deletes the file.

**Step 3**

Stopping only affects what comes later. The old snapshots are still there. Use `git log --oneline -- notes.txt` to find the commits that touched it and `git show` to open the first. A real secret that was ever committed has to be revoked where it was issued and replaced.

Ask before moving on: Would making the repository private be enough?

Listen for: No. Anyone who already took a copy still has it. Revoke first.

### Quick check answers (for the AI only)

1. No. Git has never tracked it, so `.gitignore` works on it.
2. `git rm --cached filename`, then commit.
3. No, the latest version doesn't have it any more. It's still there if they go back to an earlier commit.

### Explain it back

You've already committed a file you should have ignored. What do you do?

For the AI only: Add it to .gitignore, run git rm --cached and commit. If it held a real secret, revoke that first, because the old commits still have it.

### Next

Undo a change you haven’t committed
