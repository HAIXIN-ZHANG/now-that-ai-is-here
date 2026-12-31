---
name: Undo a change you haven’t committed
line: Broke it, or picked the wrong thing? Step back while it’s still uncommitted.
need: Read git status and git diff
time: 25 min
out: A practice repository you’ve broken twice and put back twice
checked: 2026-12-24
---
## Explanation

The night before the wedding, a cousin offers to give the playlist a once-over.

It comes back with a break-up song for the walk down the aisle.

### See what he touched

Get the playlist out. Make an empty folder inside `practice`.

```text
$ mkdir wedding && cd wedding
$ pwd
/Users/lin/practice/wedding
```

If the path doesn’t end in `wedding`, stop here and start again with a name you haven’t used.

```text
$ git init -q -b main
$ git config user.name "Wedding"
$ git config user.email "wedding@example.org"
$ printf 'Aisle: piano\nToasts: old favourites\nLast dance: something quick\n' > songs.txt
$ git add songs.txt
$ git commit -qm "The list we both agreed on"
```

You’ll be playing the cousin. Type this in for him.

```text
$ printf 'Aisle: break-up song\nToasts: old favourites\nLast dance: something quick\nCake: trumpet\n' > songs.txt
```

The urge is to put it back at once. Give it a second and find out everything he touched.

```diff
$ git diff
diff --git a/songs.txt b/songs.txt
index 8939a55..5774de3 100644
--- a/songs.txt
+++ b/songs.txt
@@ -1,3 +1,4 @@
-Aisle: piano
+Aisle: break-up song
 Toasts: old favourites
 Last dance: something quick
+Cake: trumpet
```

Two things, as it turns out. The aisle is a disgrace. But he’s also added a line at the bottom, a trumpet for cutting the cake, and that’s not a bad idea.

### Putting it back takes both

`git restore songs.txt` takes the copy Git has and **lays it over the whole of yours**. It can’t tell a good line from a bad one, so they both go. What it covers up was never given to Git. Ask for it afterwards and Git won’t have it either.

So write the trumpet on the back of your hand first. Then:

```text
$ git restore songs.txt
$ cat songs.txt
Aisle: piano
Toasts: old favourites
Last dance: something quick
$ git status -s
```

We’re back to the piano. `status` has nothing to say, because your copy matches the stored one. Now copy the line back off your hand.

```text
$ echo "Cake: trumpet" >> songs.txt
$ git add songs.txt
$ git status -s
M  songs.txt
```

Two arrows add to the end. With only one you’d have replaced the whole playlist with a trumpet.

### Somebody else is getting married too

You’ve just done the `add` when it occurs to you that nobody’s asked the other half of the couple about the trumpet. Take it out of the pile for now. The long version of `git status` tells you how.

```text
$ git status
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	modified:   songs.txt

$ git restore --staged songs.txt
$ git status -s
 M songs.txt
$ tail -1 songs.txt
Cake: trumpet
```

The `M` has moved back from left to right and the trumpet’s still in the file. With `--staged`, all you’ve changed is the decision about what goes into the next commit. Not a word on the playlist has moved.

The two commands look very alike, and that one word is easy to leave off in a hurry. You’ve already seen what happens without it.

### Where does it get its copy?

The trumpet’s approved. You pick it again. The cousin happens to be passing and adds one more.

```text
$ git add songs.txt
$ echo "Farewell: chicken dance" >> songs.txt
$ git restore songs.txt
$ cat songs.txt
Aisle: piano
Toasts: old favourites
Last dance: something quick
Cake: trumpet
```

The chicken dance has gone. The trumpet’s still here, and yet there’s no trumpet in the last commit.

Left to itself, `git restore` goes to **what you’ve picked**. When you haven’t picked anything, that’s the same as the last commit, so you’d never notice. This time you had, and it only went back as far as that.

### Out of its reach

Suppose he’d made a whole new file and never added it. `restore` doesn’t know who that is.

```text
$ echo "Solo by the cousin" > solo.txt
$ git restore solo.txt
error: pathspec 'solo.txt' did not match any file(s) known to git
```

You’ll also see it written with a dot where the filename goes. That covers over every change you haven’t picked in every tracked file from this folder down, all in one go. Before you type that dot, read `git diff` from top to bottom. There could be an afternoon of your own work in there.

They walked down the aisle to the piano. The cousin listened for a while, then leaned over. “What happened to mine?”

## Topic · Undo a change you haven’t committed

### Before we start

Have you ever broken a file and wished you could go back a few minutes?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-undo &&
cd git-undo &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Places: 10" > README.md &&
git add README.md &&
git commit -m "Record capacity"
```

### Quick checks

1. (Step 1) Three files have changed, and one of them should go back to how it was. What do you read first, and what do you type?
2. (Step 2) You added notes.txt and haven't touched it since. You want it out of the next commit, but you type git restore notes.txt and leave out --staged. What's changed?

### Goals

- Choose the right way to undo a change that isn't committed.
- Say what I'll lose before I do it.

### Leave out

Undoing a commit, which is the next topic, and git reset.

### References

<https://git-scm.com/docs/git-restore>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Change the places to one million, don't add it, look at the change and undo it | The file says Places: 10 again and the working tree is clean |
| 2 | Change it to 20 and add it, then take it out without losing the change | git status shows the change is still there and isn't staged |
| 3 | Write two lines in your own words on undoing a change before add and after add, and what each one loses | Both are right and neither is copied from the manual |

### Tutor notes and answer key (for the AI only)

**Step 1**

Before add, the new contents exist only in the file, and undoing covers them with the earlier version. `git restore README.md` throws away changes that haven't been added and Git can't get them back, so read `git diff` first. git status names the command to use. If I turn up with git reset --hard from the internet, stop me and explain that it discards every uncommitted change to tracked files.

Ask before moving on: Can you still get that one million back?

Listen for: Not from Git, which never recorded it. The editor's own undo might manage it.

**Step 2**

This time the mistake was picking it, not changing it. `git restore --staged README.md` only takes it out of the next commit. The change stays in the file. The hint is under Changes to be committed in git status. Have me open the file and look for the 20.

Ask before moving on: What difference does --staged make?

Listen for: With it, only the list for the next commit changes. Without it, the file itself does.

**Step 3**

Give me the task without the answer. Each line must say what gets lost. git restore can't help with a new file that was never added.

Ask before moving on: You've broken something at midnight. What's the first command you type?

Listen for: git status. Look before doing anything.

### Quick check answers (for the AI only)

1. Read git diff first, because what you cover up can't be got back. Then git restore with that one file's name, not a dot.
2. Nothing. It copied back what you'd picked, which was the same. The file's still waiting to be committed.

### Explain it back

You changed a file but haven't staged it. How do you undo that?

For the AI only: Check git diff first, then run git restore on the file. The change is gone for good, because Git never saved it.

### Next

Undo a change you’ve committed
