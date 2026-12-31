---
name: Branches: making one and switching
line: Can you try an idea without disturbing the version that works?
need: Commit changes and read git log
time: 25 min
out: Three branches and a history graph you can explain
where: course-signup
checked: 2026-12-24
---
## Explanation

The reading room might stay open till 7 pm. Hold off on the leaflets. The 5 pm closing time still stands. Two timetables, one digit apart. What would you call the second file?

I live in fear of someone turning up next week with `hours-final-really-final.js` and asking when we’re closing tomorrow.

### Same file, different hours

First, a reading room to practise on. If you made `reading-room` for the README topic and committed both files, carry on with that. Otherwise, make one inside `practice`.

```text
$ mkdir reading-room
$ cd reading-room
$ git init -q -b main
$ git config user.name "Reading Room"
$ git config user.email "room@example.org"
$ echo "console.log(17 - 9);" > hours.js
$ git add hours.js
$ git commit -qm "Open nine to five"
```

The `echo` line writes what’s in the quotes to `hours.js` and saves you a trip to the editor. Check `git status` next. You want to be on `main` with a clean working tree. Run `git branch --list late` too. No output means the name is free locally.

Run `git switch -c late`. That gives the current commit another name, `late`, and switches you to it. Open the file. Still 17. Both names point to the very same commit. There’s no difference yet, right down to the last comma.

Change 17 to 19 and save. Stage it with `git add hours.js` and commit with `git commit -m "Stay open later"`. Now we have two timetables. The new commit follows the old one. You made it on `late`, so `late` moved along to point to it. `main` stayed put.

Carry on in the same terminal. Each time you change shifts, ask the program first and Git second. Git also announces each switch separately.

```bash
git switch main
node hours.js
git branch --show-current
git switch late
node hours.js
git branch --show-current
```

Here’s the standard output from the program and the branch name checks, in order:

```text
8
main
10
late
```

We didn’t even change the filename in the command. When you switch, Git updates the tracked files in your working directory to match the target commit. There’s one timetable in front of you. You can get the other one back from its commit.

To see both at once, ask Git to draw them.

```text
$ git log --oneline --decorate --graph --all
* 1e0b4dd (HEAD -> late) Stay open later
* 8c709ad (main) Open nine to five
```

Each line is a commit, newest at the top. Your IDs will differ, and an older repository will have a few earlier commits underneath. In brackets are the names stuck to that commit right now, and `HEAD ->` points to the branch you’re on.

### Who owns a pencil mark?

Rewind to the moment just after you created `late`, when both branches pointed to the same commit. Suppose you changed 17 to 19, saved the file and switched straight back to `main`. Why does it say 19 here too?

Saving made a pencil mark on the sheet in your hand. If Git can let you carry that mark over when you switch, it will. The commit that `main` points to hasn’t changed. Try `git status` and compare your file with the current commit using `git diff HEAD -- hours.js`. There’s the pencil mark. If switching would overwrite a local change, Git will usually stop you. Take stock of what you’ve got before you go any further. Don’t force the switch.

### Where does Saturday start?

Someone suggests opening an hour earlier on Saturdays. If you branch straight from `late`, the Saturday proposal comes with late closing thrown in. To discuss them separately, finish putting your work away and switch back to the original `main` before starting the Saturday branch. Then ask Git for another drawing and look for the three names. The two sitting on the same dot might surprise you.

## Topic · Branches: making one and switching

### Before we start

How do you try a change you're unsure about? Do you make a copy of the folder? Have you seen main before?

### Starting code

Use course-signup with a clean git status on main. If there's no capacity line, add English places: 10 to README.md and commit it first. Only use this starter in a fresh location if you have no project.

```bash
mkdir git-branch &&
cd git-branch &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Places: 10" > README.md &&
git add README.md &&
git commit -m "Record capacity"
```

### Quick checks

1. (Step 1) A project has three hundred files, and you make a branch. How many files get copied?
2. (Step 2) Git won't let you switch, because your changes would be overwritten. What's the tidy way out?
3. (Step 3) You're on late, and the Saturday branch should start from main. What do you type?

### Goals

- Make and switch branches.
- Describe what each branch contains.

### Leave out

Merging, rebasing and remote branches.

### References

<https://git-scm.com/docs/git-switch>
<https://git-scm.com/docs/git-branch>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Create seats-20 and switch to it | git branch shows main and seats-20 with the star beside seats-20 |
| 2 | Change ten to twenty on seats-20, commit and return to main | The README shows 10 on main and 20 on seats-20 |
| 3 | From main create add-notes, add notes.txt and commit | Explain all three branch tips and the files at each |

### Tutor notes and answer key (for the AI only)

**Step 1**

A branch is a name pointing at a commit. Try `git switch -c seats-20`. The -c creates the branch. Check your current branch before editing.

Ask before moving on: How do the files differ at this point?

Listen for: They don't. Both names point at the same commit.

**Step 2**

Committing moves the current branch forward. Check git status before switching. Uncommitted edits can follow you or block a switch, so don't force it. Compare the README on each branch with `git switch main` and `git switch seats-20`.

Ask before moving on: Did we lose twenty when we switched back?

Listen for: No. That change belongs to the commit on seats-20.

**Step 3**

Let me try without commands first. If stuck, check the starting branch, stage the new file and inspect `git log --oneline --all --graph --decorate`.

Ask before moving on: What would change if add-notes started from seats-20 instead?

Listen for: It would inherit the change to twenty.

### Quick check answers (for the AI only)

1. None. A branch is a name stuck to a commit.
2. Commit them on the branch you're on, then switch. They'll be there when you come back.
3. git switch main, then git switch -c saturday. A new branch starts from where you're standing.

### Explain it back

Why work on a branch rather than making every change on main?

For the AI only: Others can review the idea before it affects the working version.

### Next

For the site, open a pull request next. On the Git checklist, try merging a branch back.
