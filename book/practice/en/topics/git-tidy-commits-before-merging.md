---
name: Tidy your commits before merging: rebase, squash, cherry-pick
line: Three emails: “Kitchen leak”, “Small correction” and “OK, this one”. The agent doesn’t know which to read.
need: Can branch and merge, have sorted out one conflict and opened a pull request
time: 40 min
out: A branch tidied into two commits, and one small fix taken out by itself
checked: 2026-12-31
---
## Explanation

The kitchen tap’s leaking, so Marek writes to the real estate agent. He’s pressed send before he remembers he didn’t say when he’s home, and he sends another one. The phone number wasn’t there either. He sends a third and calls it “OK, this one”.

The next morning the agent opens the inbox and there are three. They have to be opened, laid side by side and fitted together before anybody can tell what he wants done.

What if none of them had been sent yet? You can change a draft as often as you like. Then you write it out neatly once, and send that.

### Write it out neatly

On his own branch it’s three commits, with the newest at the top:

```text
$ git log --oneline main..
83c7dd9 OK, this one
65c7f9e Small correction
b77ec73 Kitchen leak
```

Saving as you go is the right thing to do while you’re writing. Before asking somebody to read it, you can fold them into one. That’s called squashing. `git rebase -i main` opens a list with the oldest at the top, one commit on each line. The word in front says what’s to be done with it:

```text
pick b77ec73 # Kitchen leak
fixup 65c7f9e # Small correction
fixup 83c7dd9 # OK, this one
```

To begin with all three say `pick`, which means keep it. The last two have been changed to `fixup`: put what’s in it into the one above, and never mind the title. Save the list, close it, and Git does the whole thing over again the way the list says:

```text
$ git log --oneline main..
8439478 Kitchen leak
```

Not a word of the email has changed. It was three, and now it’s one.

### It’s got a new number

Look at the front again. `b77ec73` has turned into `8439478`. Git didn’t alter the old one. It copied out a new one and put the old one aside.

That’s all a rebase ever does. It picks your commits up, takes them somewhere else, and writes them out again one after another. If you type `git rebase main` without the list, you’re saying: people have put more things on `main` in the last couple of days, so move mine along behind theirs, as if I’d only sat down to it this morning. The history’s one straight line, and it’s easy on the eye.

Every one has been newly written, so naturally every number’s different.

### Once it’s sent, leave it alone

Suppose the email had arrived, and the agent had already written notes in the margin. If you copy out a new one now, the two of you aren’t talking about the same email any more.

It’s the same with a branch. You push it, a colleague pulls it, and carries on after your commits. Then you tidy up, and the ones your colleague’s building on don’t exist at your end any more. The next time you merge, the same change turns up twice and nobody can say which is the real one.

So this is where the line goes. Tidy a branch that only you are using as much as you like. If somebody else is writing on it too, or it’s `main`, don’t. If you’ve pushed it but you’re certain it’s only you, an ordinary push will be refused after tidying. Use `git push --force-with-lease`. It asks one more question than `--force`. If there are commits at the other end that you haven’t seen, it doesn’t push.

### Only the one

Sometimes you don’t want the whole branch. At the bottom of the email Marek had added that the light on the stairs was out as well. Somebody could fix that today. It doesn’t have to wait until everyone’s finished about the tap.

`git cherry-pick` and a number copies that one commit onto the branch you’re standing on. The copy has the same things in it and a different number, so it’s a commit of its own. It’s good for something small, one or two of them. If you find yourself copying seven or eight, it probably should have been two branches in the first place.

### When it goes wrong

If it runs into a conflict halfway through, it stops and waits for you, just as a merge does. Sort it out, `git add`, then `git rebase --continue`. If you’ve had enough, `git rebase --abort` takes you back to before you started.

Before you begin, type `git branch backup`, which gives the way things are now a name. When you’ve finished, compare with `git diff backup`. If it prints nothing, you’ve moved the commits about and left what’s in them alone.

Or you needn’t do any of this. Plenty of teams choose Squash and merge on GitHub, where one pull request goes in as one commit, however many it had in it. Then it doesn’t matter much if you were untidy on the way. What matters is that the message on that one says something.

## Topic · Tidy your commits before merging: rebase, squash, cherry-pick

### Before we start

1. Are there any commits of yours called "small change" or "wip"?
2. Have you sorted out a merge conflict before?
3. Where do you write commit messages? Which editor opens from the terminal, and can you save and close it?

### Starting code

Have me run this somewhere new:

```bash
mkdir tidy-practice &&
cd tidy-practice &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
printf '# Course sign-up\n\nPhone: (02) 5550 0100\n' > README.md &&
echo '<h1>Course sign-up</h1>' > index.html &&
git add . &&
git commit -m "Sign-up page and README" &&
git switch -c add-waitlist &&
echo '<p>If it is full, join the wiatlist</p>' >> index.html &&
git commit -am "Waitlist" &&
echo '<button>Join the waitlist</button>' >> index.html &&
git commit -am "wip" &&
printf '# Course sign-up\n\nPhone: (02) 5550 0199\n' > README.md &&
git commit -am "Fix the phone number in the README" &&
sed -i.bak 's/wiatlist/waitlist/' index.html &&
rm index.html.bak &&
git commit -am "typo" &&
echo '<p>If somebody drops out, we ring you</p>' >> index.html &&
git commit -am "more" &&
git switch main &&
echo '<footer>Weekend School</footer>' > footer.html &&
git add footer.html &&
git commit -m "Add a footer" &&
git switch add-waitlist
```

`add-waitlist` has five commits. Four are about the waitlist, and one fixes a phone number while we were at it. Meanwhile somebody else has put one more on `main`. The phone numbers are made up.

### Quick checks

1. (Step 2) What does `fixup` mean in the list?
2. (Step 3) Nothing new has gone onto `main` since you branched off. If you type `git rebase main`, do the numbers change?
3. (Step 5) A colleague has made a branch from yours and is carrying on from there. Can you still quietly rebase yours?

### Goals

- Tidy messy commits into a few that make sense, without changing a word of what's in them, and prove it.
- Take one commit out and put it on another branch.
- Say when you mustn't tidy.

### Leave out

All the ways to use `git reset`, `reflog`, and merge queues in big projects.

### References

<https://git-scm.com/docs/git-rebase>
<https://git-scm.com/docs/git-cherry-pick>
<https://git-scm.com/docs/git-push>
<https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | See what each of the five commits changed, write down what I'd like them to become, and make a backup | I can say why it should be two. `git branch` shows `backup` |
| 2 | Fold the four about the waitlist into one with a good message, and keep the phone number by itself | `git log --oneline` has two more than where we branched off, and `git diff backup` prints nothing |
| 3 | Move those two along behind the latest `main` | `git log --oneline --graph` is one straight line, with the footer below them |
| 4 | The phone number has to be fixed today. Make `fix-phone` from `main`, take only that commit, and merge it into `main`. Then move `add-waitlist` along once more | On `main` the phone number's right and there's no waitlist. `add-waitlist` has only the waitlist commit left |
| 5 | Look at three situations and say whether I may tidy | I can give a reason for all three |

### Tutor notes and answer key (for the AI only)

This repository isn't connected to GitHub. It's all on my own computer, and if I make a mess there's `backup`. Don't touch branches in my real projects.

About the editor: if VS Code's `code` command works, type `git config core.editor "code --wait"` in this repository. The list opens in VS Code. Save it, then close that tab. If it doesn't work, what opens is most likely Vim. Press `i` before typing, then Esc when I've finished, and `:wq` and Enter to save. To change my mind, `:cq`. It stops and does nothing.

**Step 1**

One commit says one thing. First `git log --oneline main..`, then `git log --stat main..` to see which files each one changed. The phone number has nothing to do with the waitlist. By itself, it's easy to take out or undo later. The backup's `git branch backup`. It's only another name, and takes up no room.

If I'm stuck: which titles make no sense without the one before? Which commit didn't touch `index.html`? Whose typo does "typo" fix?

Ask before moving on: Why not write it properly the first time, and save myself the tidying?

Listen for: While I'm writing I want to be able to go back at any moment, so saving often is right. The tidying comes afterwards, for whoever's going to read it.

**Step 2**

First only tidy, without moving anything. `git rebase -i $(git merge-base main HEAD)`. The long bit asks where the two branches parted.

The oldest is at the top of the list. Change `pick` on the first line to `reword`, and it'll ask me for the message again in a moment. Change "wip", "typo" and "more" to `fixup`. Move the phone line to the bottom and leave it as `pick`. A `fixup` goes into whatever's above it, so the order matters. The message could be `Let people join a waitlist when a course is full`.

If I'm stuck: before saving, count the lines. There should still be five. If a line's gone, so is that commit. If it's turned into something else, `git rebase --abort`, or `git reset --hard backup` to go back to the backup, but only when nothing's uncommitted. Afterwards, `git diff backup`.

If the editor just won't work, there's another way. `git reset --soft $(git merge-base main HEAD)` puts all the changes back to being staged. Then `git restore --staged README.md` and commit in two goes.

Ask before moving on: `git diff backup` is empty. What does that tell us?

Listen for: The files are exactly the same as before. All that's changed is how they're divided into commits.

**Step 3**

`git rebase main` picks up my two and puts them behind the latest one on `main`. Both numbers have changed again, because each commit records which one it comes after.

If I'm stuck: look at `git log --oneline --graph --all` before, and again after. Now `git diff --stat backup` shows only one more file, `footer.html`, and that's somebody else's. If there's a conflict, sort it out, `git add`, then `git rebase --continue`. No `git commit`.

Ask before moving on: Could I just `git merge main` instead?

Listen for: Yes. There'll be one more commit for the merge, none of the numbers change, and it's safer. Which to use depends on the repository's rules.

**Step 4**

`git switch main`, `git switch -c fix-phone`, then `git cherry-pick` and the number of the phone commit. What arrives is a new commit with the same change and a different number.

After merging it into `main`, go back to `add-waitlist` and `git rebase main` again. Git can see that the phone change is already there. It says `skipped previously applied commit` and leaves it out.

If I'm stuck: copy the number from `git log --oneline add-waitlist`. `git diff main` should show only the phone line. After merging, look for the waitlist button on `main`. It shouldn't be there.

Ask before moving on: Why not merge the whole of `add-waitlist` first?

Listen for: Nobody's read the waitlist yet, and it may not be finished. The urgent thing shouldn't have to wait for it, or bring it along.

**Step 5**

Have me say yes or no, and why:

1. The branch has been pushed. Only I'm using it, and nobody's looked at the pull request yet.
2. A colleague pulled this branch yesterday and added a commit.
3. There's a commit on `main` called "wip", and it bothers me.

Answers: 1 is yes, followed by `git push --force-with-lease`. If somebody has already started reading, tell them first, or they'll lose their place. 2 is no, unless we've talked and they've stopped for now. 3 is no. Everybody's history carries on from there. It can go on being ugly, and I'll write the next one better.

Ask before moving on: The push is refused, and the message suggests pulling first. I've just tidied this branch. What happens if I do as it says?

Listen for: The old ones come back and get mixed up with the new ones, and everything's there twice. First find out whether anybody else has commits over there. Only if not, use `--force-with-lease`.

### Quick check answers (for the AI only)

1. Put what's in it into the one above, and drop its own message.
2. No. They already come last, so there's nothing to write again.
3. No. Theirs carries on from your old commits. As soon as you rewrite yours, the two don't match any more.

### Common mistakes (for the AI only)

- Deleting a line from the list because you didn't want to look at it. What was in that commit has gone too. Get it back from `backup`.
- Typing `git commit` in the middle of a conflict and then `git rebase --continue`, so that the messages end up in a tangle. Run `git status` first. It says what to type next.
- Starting a rebase with changes that aren't committed, and being refused. Commit or stash them first.
- Typing plain `git push --force` afterwards and wiping out what a colleague's just pushed.
- Folding several clear things into one because it looks nicer. Undoing one of them later gets difficult.

### Explain it back

1. A colleague says, "History should stay the way it was. Rebasing is faking it." What do you say?
2. When would you not rebase?

For the AI only: Drafts on my own branch get tidied to help whoever reads them, and what's in them hasn't changed. Once it's in `main`, or somebody else is using it, I leave it alone, and there we agree. Which way to go is up to the repository. For the second: when other people are working on the same branch, or once it's in main. Rebasing writes new commits, so their copy no longer matches mine. On my own branch it's fine, and I push with force-with-lease.

### Next

A repository's own rules: PR template, CODEOWNERS, protected branches.
