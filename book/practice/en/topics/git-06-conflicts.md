---
name: Sort out a merge conflict
line: One says 15, the other says 20, and Git waits for you to speak.
need: Create and merge branches
time: 30 min
out: One conflict you sorted out yourself
checked: 2026-12-24
---
## Explanation

The cake shop’s on the phone. “Is your nonna eighty or eighty-one?”

Your sister rang this morning and told them eighty. You rang after lunch and told them eighty-one. You can both count. Your sister went by the passport. You went by Nonna, who says the clerk wrote down the wrong year when she got off the boat.

Somebody in the shop is holding a piping bag and would like an answer.

### Two orders, one line

Take the order again from the start. Inside `practice`:

```text
$ mkdir cake && cd cake
$ pwd
/Users/lin/practice/cake
```

If the path ends in `cake`, keep going. If you had one already, choose another name.

```text
$ git init -q -b main
$ git config user.name "Cake Shop"
$ git config user.email "cake@example.org"
$ printf 'Sponge, cream\nHappy birthday Nonna\nPick up Saturday 10 am\n' > order.txt
$ git add order.txt
$ git commit -qm "Order a cake"
$ git switch -q -c sister
$ printf 'Sponge, cream\nHappy 80th birthday Nonna\nPick up Saturday 10 am\n' > order.txt
$ git commit -qam "Add her age, going by the passport"
$ git switch -q main
$ printf 'Sponge, cream\nHappy 81st birthday Nonna\nPick up Saturday 10 am\n' > order.txt
$ git commit -qam "Add her age, going by Nonna"
```

Your sister’s on `sister` and you’re on `main`. You both started from the same order and you both changed the middle line. Invite her side in.

```text
$ git merge sister
Auto-merging order.txt
CONFLICT (content): Merge conflict in order.txt
Automatic merge failed; fix conflicts and then commit the result.
$ cat order.txt
Sponge, cream
<<<<<<< HEAD
Happy 81st birthday Nonna
=======
Happy 80th birthday Nonna
>>>>>>> sister
Pick up Saturday 10 am
```

`CONFLICT` sounds as though somebody’s about to raise their voice. It’s only the shop ringing up.

### It asks about one line

Nobody touched the sponge or the pick-up time, so there’s no question about those. Git has stopped at that one line and copied out both versions, with three rows of marks around them.

- **`<<<<<<< HEAD`** starts the side you’re standing on.
- **`=======`** is the line down the middle.
- **`>>>>>>> sister`** ends the side being invited in.

You can’t tell which one to believe by staring at the two lines. To find out why they differ, read what each side wrote at the time.

```text
$ git log --oneline --merge
1f9be74 (HEAD -> main) Add her age, going by Nonna
a23b680 (sister) Add her age, going by the passport
```

`--merge` only works while you’re halfway through a merge. It picks out the commits from both sides that touched the file in dispute. The passport, and Nonna. So that’s what it’s about.

Git can’t rule on that, and it isn’t really up to you or your sister either. Go and ask Nonna.

### Nonna’s ruling

Nonna says eighty. If a clerk makes a mistake in your favour, you leave it alone.

So change the file to the way you want it to end up. The marks aren’t for the cake shop. All three rows have to go.

```text
$ printf 'Sponge, cream\nHappy 80th birthday Nonna\nPick up Saturday 10 am\n' > order.txt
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

The file’s right and it still says `both modified`. Git can’t tell by looking when you’re happy with it. You have to say so, and the way to say so is in the brackets. `git add` the file, then commit.

```text
$ git add order.txt
$ git commit -qm "Ask Nonna, make it 80"
$ git log --oneline --graph
*   16b67ec (HEAD -> main) Ask Nonna, make it 80
|\
| * a23b680 (sister) Add her age, going by the passport
* | 1f9be74 Add her age, going by Nonna
|/
* 30e29c3 Order a cake
```

The two lines have met. Your eighty-one is in there too. If anyone asks one day, they can look up what the argument was about.

### The time nobody rang

Your brother had heard about the eighty-one early on and was keen to help. He’d started a branch from before you talked to Nonna and added something for the top of the cake. `main~1` means one commit back from `main`.

```text
$ git switch -q -c brother main~1
$ echo "Number candles: 8 and 1" > candles.txt
$ git add candles.txt
$ git commit -qm "Buy the candles"
$ git switch -q main
$ git merge --no-edit brother
Merge made by the 'ort' strategy.
 candles.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 candles.txt
```

Straight through. No conflict. He was working in a different file, so nobody was after the same line.

Now read the two files one after the other.

```text
$ cat order.txt candles.txt
Sponge, cream
Happy 80th birthday Nonna
Pick up Saturday 10 am
Number candles: 8 and 1
```

Git compares words. It doesn’t know what they mean. When it doesn’t ring you up, all you know is that no two people changed the same spot. After a merge, look over the whole thing with your own eyes, and if there’s something to run, run it. Git can’t do that part.

On Saturday the cake came out with an 80 in cream and an 81 stuck in the top. Nonna blew out the 1 first.

## Topic · Sort out a merge conflict

### Before we start

Have you run into a conflict before? What did you do? Have you used git switch and git merge?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-conflict &&
cd git-conflict &&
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

1. (Step 1) One side changes line 2 of a file, and the other side changes line 40. Will Git stop?
2. (Step 2) There's nothing between ======= and >>>>>>> sister. What did that side do?
3. (Step 3) You add the file and commit, and one row of ======= is still in it. Does Git stop you?

### Goals

- Read the conflict marks.
- Decide what to keep and finish the merge.

### Leave out

Giving up on a merge, which is the next topic, merge tools and conflicts during a rebase.

### References

<https://git-scm.com/docs/git-merge>
<https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-using-the-command-line>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Merge seats-20 while on main | See CONFLICT and paste git status |
| 2 | Open the README and, before changing it, say who wrote each part | Point out which part is from main and which is from seats-20 |
| 3 | Suppose you've asked and the answer is 20. Fix the file and finish the merge | The file only says Places: 20, git status is clean and git log --oneline --graph shows the two lines meeting |

### Tutor notes and answer key (for the AI only)

**Step 1**

Both sides started from the same commit and changed the same line, so Git stops partway. A conflict isn't an error. Git needs a person to decide. Confirm I'm on main with `git branch`, run `git merge seats-20` and read what's under Unmerged paths in git status. Nobody needs to delete the folder and start again.

Ask before moving on: Would there be a conflict if the two sides had changed different files?

Listen for: No. Git can combine those by itself.

**Step 2**

HEAD is where I'm standing. Between the marks, the top half is from the current branch and the bottom half is from the one coming in. I should understand what each side wanted before choosing. Have me count the rows of marks and read what follows <<<<<<< and >>>>>>>.

Ask before moving on: Can you decide from these two numbers alone? Who else would you ask?

Listen for: No. Ask the people who made the changes, or read their commit messages.

**Step 3**

Resolving a conflict means editing the file until it says what we want, then telling Git it's done. All three kinds of mark must go before add and commit, or they'll end up on the page. `git add README.md` marks the file as dealt with. Then run `git commit` with -m and a message.

Ask before moving on: Does the result always have to be one side or the other?

Listen for: No. It could keep both, or be something new.

### Quick check answers (for the AI only)

1. No. They're different places, so it puts both changes in. Read the result anyway.
2. It took those lines out, while your side changed them.
3. No. Adding the file is how you say that it's settled. Search it for the marks before you do.

### Explain it back

What does Git need from you when there's a conflict?

For the AI only: A decision it can't make, which is what the result should be. Read both sides, find out what each change was for, edit the file, then add and commit it.

### Next

Halfway through a merge and want out
