---
name: Read your own changes, then merge
line: Before you ask anyone to look, be a stranger yourself.
need: A pull request that hasn’t been merged
time: 25 min
out: A merged pull request with everything tidied up
checked: 2026-12-24
---
## Explanation

The printer sends through a proof. “Have a look. If it’s fine I’ll run it. Three metres wide.”

You have a look. Good colour, nice big letters. You write back, “Fine.”

The banner goes up. A boy in his first year of school stops underneath and reads it out, one word at a time, with his finger in the air. “Come. To. The. The. Grand. Opening.”

When you wrote it yourself, your eyes read you what you meant.

### The proof is waiting for a yes

An open pull request that hasn’t been merged is a proof that hasn’t been printed. Get a feel for it on your own computer first. Inside `practice`:

```text
$ mkdir banner && cd banner
$ pwd
/Users/lin/practice/banner
```

If it ends in `banner`, get to work. If you’ve got one already, change the name.

```text
$ git init -q -b main
$ git config user.name "Banner"
$ git config user.email "banner@example.org"
$ printf 'New for spring\nPhone 0491 570 006\n3 Wattle Street\n' > banner.txt
$ git add banner.txt
$ git commit -qm "Spring banner"
$ git switch -q -c opening
$ printf 'Come to the the grand opening\n3 Wattle Street\n' > banner.txt
$ echo "asdf trying out the printer" > test.txt
$ git add .
$ git commit -qm "Banner for the opening"
```

### Start with who’s here

Before you read any contents, see which files are involved. This is the same thing as the list beside Files changed on GitHub.

```text
$ git diff --stat main...opening
 banner.txt | 3 +--
 test.txt   | 1 +
 2 files changed, 2 insertions(+), 2 deletions(-)
```

The job was one banner. Why are there two files? Whatever’s in the extra one, first ask what it’s doing here. This one was for trying out the printer, and nobody threw it away.

Now the banner itself.

```diff
$ git diff main...opening -- banner.txt
diff --git a/banner.txt b/banner.txt
index e9706c4..bd16a12 100644
--- a/banner.txt
+++ b/banner.txt
@@ -1,3 +1,2 @@
-New for spring
-Phone 0491 570 006
+Come to the the grand opening
 3 Wattle Street
```

Stop there and look for yourself. One change was planned, the slogan. What else is there?

### Read the minuses first

Eyes go to the plus signs. New things are fun. The trouble tends to be in the minuses, because something that’s gone won’t put its hand up.

So go down the minuses. The old slogan, yes, that was the idea. **The phone number**. Hang on. Who said to take out the phone number?

Then read the plus line. Read it aloud, one word at a time, finger in the air if it helps.

That’s three problems, and nothing went red. No tool stepped in. As far as Git’s concerned it was a perfectly good commit.

### The same thing on GitHub

Open Files changed on GitHub and it’s these pluses and minuses again, with a few conveniences.

- Move the mouse over a line and a plus appears beside the line number. Click it to leave a comment on that line, for someone else or for yourself.
- When you’ve finished with a file, tick Viewed at the right of its heading and it folds away. If the file changes later, the tick comes off by itself so you know to look again.
- Found something? Go back to your own computer, fix it on this same branch, commit and push. The page updates. You don’t need to open another one.

GitHub won’t let you click Approve on your own pull request. You can leave comments on it, though. “I’ve put the phone number back here. I’d dropped it by accident” will probably answer the first thing your reviewer was going to ask.

### Run it

You’ve looked, you’ve fixed it, and now you can press Merge. The little arrow beside it has three choices, and they [leave different things on `main`](https://docs.github.com/en/pull-requests/reference/pull-request-merges).

| Choose | What `main` gets |
|---|---|
| Create a merge commit | Every commit from your branch, plus one that says they met here. |
| Squash and merge | One commit with all of yours pressed into it. Nobody in years to come has to read “Fix typo” followed by “Fix typo again”. |
| Rebase and merge | Each of your commits, in a straight line, with new IDs. |

Teams have usually agreed on one of these. Go with that.

Afterwards it’ll offer to delete the branch. The banner’s up, so the proof can go.

All of this happened at GitHub’s end. As for which banner is hanging on the `main` in your own computer right now, you’d have to go home and look.

## Topic · Read your own changes, then merge

### Before we start

Do you read through your own changes before you merge them?

### Starting code

Use the unmerged pull request from Open a pull request. If you don't have one, do that topic first and come back.

### Quick checks

1. (Step 1) In your own diff, the line with the opening hours is gone, and your description doesn't mention it. What do you do before you ask anyone to look?
2. (Step 3) After the merge, does your local main update by itself?

### Goals

- Read my own changes as a stranger would.
- Tidy up both ends after a merge.

### Leave out

Complex review rules, automated checks and forks.

### References

<https://docs.github.com/en/pull-requests/reference/pull-requests>
<https://docs.github.com/en/get-started/using-github/hello-world>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open Files changed, read every line and leave yourself a comment | At least one genuine comment, or a clear note of what you checked if you found nothing |
| 2 | Merge it on GitHub and delete the remote branch | The page says Merged and the branch is gone from the list |
| 3 | Update your local main, then delete the local branch | Local main has the new line and git branch no longer lists the old branch |

### Tutor notes and answer key (for the AI only)

**Step 1**

Seeing the change somewhere else often shows what I missed while writing it. I should read every line before asking anyone else to. Have me act as a first-time visitor. The plus beside a line number leaves a comment. Did any unrelated files come along?

Ask before moving on: If someone asks why it's the day before and not the same day, what do you say?

Listen for: An open question. I need a reason. If I never thought about it, I should say so and then ask or change it.

**Step 2**

The merge happens on GitHub and my computer doesn't know yet. Click Merge pull request and confirm. Delete branch appears after the merge. Check the README on the Code page for the new line.

Ask before moving on: Why delete the branch after a merge?

Listen for: It's done its job. Left lying around, it's hard to tell which branches are still in use.

**Step 3**

The online side is tidy, so now my side. The local copy doesn't update by itself. I have to pull. Run `git switch main`, then `git pull`, then `git branch -d add-cancel-rule`. If it says the branch isn't fully merged, stop. That happens after Squash and merge. Run `git diff main add-cancel-rule`. Only if it prints nothing are the contents the same, and only then is -D all right.

Ask before moving on: Where should the branch for your next piece of work start?

Listen for: From the main I've just updated. Carrying on with the old branch, or starting from a main I haven't pulled, causes trouble later.

### Quick check answers (for the AI only)

1. Ask yourself whether you meant to. If you did, say so in the description. If you didn't, put it back.
2. No. Switch to main on your own computer and run git pull.

### Explain it back

With no colleagues, is it still worth opening pull requests for your own project?

For the AI only: Yes. It makes me explain the change and read it once more, and it leaves something an interviewer can look at.

### Next

Write commit messages that say something
