---
name: Merge a branch back in
line: It worked. Put it back with the version people use.
need: Create branches and switch between them
time: 20 min
out: A branch you’ve merged and then deleted
checked: 2026-12-24
---
## Explanation

Left out of the station, straight on to the end, right at the chemist. Twenty minutes. Those are the directions you send people when they come to dinner.

Then you find a path through the park that takes twelve. It’s a nice path. You don’t know yet whether it’s lit at night or what it’s like after rain. Walk it yourself for a week before you tell anyone.

### Leave the old way where it is

Inside `practice`:

```text
$ mkdir way-home && cd way-home
$ pwd
/Users/lin/practice/way-home
```

Once you’re in `way-home`, carry on. If you’ve got one already, use another name.

```text
$ git init -q -b main
$ git config user.name "Way Home"
$ git config user.email "home@example.org"
$ printf 'Left out of the station\nStraight on to the end\nRight at the chemist\n' > route.txt
$ echo "Number 3, ring the bell" > door.txt
$ git add .
$ git commit -qm "From the station to my place"
$ git switch -q -c park
$ printf 'Straight out of the station\nInto the park, follow the lake\n' > route.txt
$ git commit -qam "Cut through the park, twelve minutes"
```

For the week, the new way lives on `park`. `main` is still what your friends have.

### It’s the one you’re standing on that changes

Seven days in. There are lights and you haven’t got lost. It can go into the proper directions. Go back to `main` first, then invite `park` in.

```text
$ git switch -q main
$ git merge park
Updating 08843d7..0102f91
Fast-forward
 route.txt | 5 ++---
 1 file changed, 2 insertions(+), 3 deletions(-)
$ cat route.txt
Straight out of the station
Into the park, follow the lake
```

What you write after `merge` is who’s being invited in. What changes is the branch under your feet. So look down before you type it. The first line of `git status` tells you where you are.

`Fast-forward` in the middle there means this was an easy one. All the time you were walking through the park, `main` hadn’t taken a step. It only had to move up to where `park` was standing. Nothing needed fitting together.

```text
$ git log --oneline
0102f91 (HEAD -> main, park) Cut through the park, twelve minutes
08843d7 From the station to my place
```

Two names on the same line.

### Peel off the label

You’ve finished with `park`. A branch is only a label stuck on a commit. Peel off the label and what’s under it stays put.

```text
$ git branch -d park
Deleted branch park (was 0102f91).
$ git log --oneline
0102f91 (HEAD -> main) Cut through the park, twelve minutes
08843d7 From the station to my place
```

`-d` is careful. It won’t peel off a branch that hasn’t been merged. Try it with a less promising shortcut.

```text
$ git switch -q -c worksite
$ echo "Through the building site, nine minutes" > shortcut.txt
$ git add shortcut.txt
$ git commit -qm "Go through the building site"
$ git switch -q main
$ git branch -d worksite
error: the branch 'worksite' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D worksite'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

It’s kind enough to mention that a capital `-D` will do it anyway. Don’t take it up on that just yet. That commit has only the one label on it, `worksite`. Take it off and the commit won’t show up in `git log` any more. When Git stops you here, first ask yourself whether you forgot to merge.

### When both sides have moved

It doesn’t always fall out so neatly. You were writing up the wet-weather route on another branch, and back here the doorbell died.

```text
$ git switch -q -c rain
$ echo "Bus 12, two stops" > rain.txt
$ git add rain.txt
$ git commit -qm "Take the bus when it rains"
$ git switch -q main
$ echo "Number 3, bell is broken, knock" > door.txt
$ git commit -qam "The bell is broken"
$ git merge --no-edit rain
Merge made by the 'ort' strategy.
 rain.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 rain.txt
$ git log --oneline --graph
*   d9959e4 (HEAD -> main) Merge branch 'rain'
|\
| * 9e06b7b (rain) Take the bus when it rains
* | 91947ec The bell is broken
|/
* 0102f91 Cut through the park, twelve minutes
* 08843d7 From the station to my place
```

This time `main` can’t just move up. Each side has something the other hasn’t. Git put both changes in and added one more commit to record that this is where the two lines met. That’s what the drawing on the left shows.

They’d changed different places, so Git managed on its own. If both of them had changed the line about the doorbell? It would stop and wait for you to say something.

Your friend came through the park and was right on time, with mud up to the ankles. It hadn’t rained. That’s the night they water the grass.

## Topic · Merge a branch back in

### Before we start

Have you made a branch before? What became of it?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-merge &&
cd git-merge &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Places: 10" > README.md &&
git add README.md &&
git commit -m "Record capacity" &&
git switch -c seats-20 &&
echo "Places: 20" > README.md &&
git commit -am "Raise places to 20" &&
git switch main
```

### Quick checks

1. (Step 1) You're on park and you type git merge main. Which of the two branches changes?
2. (Step 2) You're on park, its work is already in main, and git branch -d park is refused. Why?

### Goals

- Merge a branch into main and delete it.
- Explain which side to stand on for a merge.

### Leave out

Resolving conflicts, rebasing and remote branches.

### References

<https://git-scm.com/docs/git-merge>
<https://git-scm.com/docs/git-branch>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Merge seats-20 into main | The README on main says Places: 20 and git log --oneline has two lines |
| 2 | Delete seats-20 | git branch lists only main and the commit is still there |
| 3 | Do the whole round without looking back. Branch, change, commit, merge and delete | git log --oneline has one more line and git branch lists only main |

### Tutor notes and answer key (for the AI only)

**Step 1**

When main has no new commits of its own, merging only moves its name forward. That's a fast-forward. Run git merge from the receiving side. Check the star in `git branch`, run `git merge seats-20` and open the README.

Ask before moving on: What would happen if you ran git merge seats-20 while standing on seats-20?

Listen for: Nothing. It says Already up to date.

**Step 2**

A branch is only a name, so it can go once it's done its job. Use -d, which refuses to delete an unmerged branch. Don't force it with -D. Confirm the merge, run `git branch -d seats-20` and look at `git log --oneline` again. If it says the branch isn't fully merged, stop and check whether the merge was forgotten.

Ask before moving on: Is the commit still there now that the branch is gone?

Listen for: Yes. main points to it as well.

**Step 3**

Give me the task without the commands. Have me say the five actions in order first, and check git status after each one. Am I on the right branch before the merge?

Ask before moving on: Which one is easiest to forget?

Listen for: An open question. Often it's switching back to main before the merge.

### Quick check answers (for the AI only)

1. park, because you're standing on it. main stays where it is.
2. You're standing on it. Switch to main first, then delete it. The commits stay, because main has them.

### Explain it back

What do you do with a branch after you merge it?

For the AI only: Delete it. The commits are already part of main, so nothing is lost.

### Next

Sort out a merge conflict
