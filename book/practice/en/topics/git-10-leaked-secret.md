---
name: A key got pushed by mistake. Now what?
line: Cancel it first and clean up second. In the other order, the cleaning does no good.
need: Commit changes and know what .gitignore is for
time: 30 min
out: Your own checklist for the day a key gets out
checked: 2026-12-24
---
## Explanation

The day you picked up the keys to the new place, you posted a photo of them. Home at last!

A reply came in almost at once. “You can see every notch. Take it down.”

You took it down. It had been up for three minutes and eleven people had seen it. From a clear enough photo, somebody can cut a key.

### If you’re holding a real one right now

Stop reading. Go to the site that issued the key, cancel the old one there and get a new one. If it belongs to your work, tell whoever looks after it, now. Don’t paste it into an AI chat to ask whether it matters.

Come back when that’s done. Nothing below is in any hurry.

### You deleted your own copy

Let’s use a fake to see why the rush. No connection needed this time either. A few folders will play all the parts. Inside `practice`:

```text
$ mkdir new-home && cd new-home
$ pwd
/Users/lin/practice/new-home
```

Make sure it ends in `new-home`. If you’ve got one, use another name.

`web.git` plays the copy online and `mine` is your computer. The key is made up, and in practice it always should be. You’ll see a warning about an `empty repository`, which is fine. If a `clone` or a `cd` gives you any other error, stop there and leave the rest untyped.

```text
$ git init -q --bare -b main web.git
$ git clone -q web.git mine
warning: You appear to have cloned an empty repository.
$ cd mine
$ git config user.name "New Home"
$ git config user.email "home@example.org"
$ echo "We've moved" > README.md
$ echo "fake-front-door-key" > key.txt
$ git add .
$ git commit -qm "Home at last"
$ git push -q -u origin main
$ cd ..
```

Just then someone walks past and takes a copy.

```text
$ git clone -q web.git passer-by
```

Three minutes later you notice. You delete it in a hurry and push again.

```text
$ cd mine
$ git rm -q key.txt
$ git commit -qm "Remove the key"
$ git push -q
$ ls
README.md
$ cd ..
```

Your side is spotless. There’s only `README.md`, and on the web page you wouldn’t see a key any more. Now call on the passer-by.

```text
$ cat passer-by/key.txt
fake-front-door-key
```

Still there. Nobody told them you’d pushed something, and they don’t have to do anything about it.

Your own side only looks clean, too. The deletion was a new commit. The one before it hasn’t changed by a single character. In the exercise you’ll go and dig the key out yourself.

### Couldn’t you change the history as well?

There are ways to rewrite history from the start so it looks as if that commit never happened. Plenty of people have spent a whole evening on it.

It gets to your copy and the one online. It can’t open a drawer in the passer-by’s house. [GitHub’s own guide](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) says that after a rewrite the old commits may still be in other people’s clones and in forks, and may still be reachable through pages GitHub has cached and through pull requests.

It also disturbs everybody. What they’ve got no longer matches what’s online. If it has to be done, do it with somebody who’s done it before.

Changing the lock is different. Once it’s changed, what those eleven people have is a photo. The same guide says that when a key has been revoked, rewriting the history often isn’t needed at all.

### Who’s still using the old key?

There’s one person you’re likely to forget, and that’s you. Your website opens the door with this key too. Cancel the old one and the site’s locked out. When you’ve got the new key, remember to drop one round there.

You’ll put the rest of the steps in order yourself in the exercise. When it happens for real your hands will be shaking, and it’s very tempting to start by wiping the bench.

### Someone’s watching the door

When you push to a public repository, GitHub takes a quick look first and turns away anything it recognises as a key. That’s called push protection, and for personal accounts it’s on by default.

It knows the ones with a fixed shape. Many big sites start their keys in a particular way. A password you made up yourself means nothing to it. If it does stop you, don’t be in a hurry to wave the push through. See what it’s caught.

There are two things you can do on your own side, and an earlier topic covers each. One belongs before the very first commit and the other before every commit.

The locksmith took half an hour. You took another photo afterwards. It’s of the door.

## Topic · A key got pushed by mistake. Now what?

### Before we start

Are you here to practise, or has a key really got out? If it's real, revoke it at the site that issued it first and come back afterwards. Don't paste the key to me. Do you know what usually goes in .env?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-secret &&
cd git-secret &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Course enrolment" > README.md &&
echo "SECRET=fake-123" > .env &&
git add . &&
git commit -m "Start the project"
```

### Quick checks

1. (Step 1) The key never went into Git. It showed up in a screen recording, and that's already in the group chat. Do you need a new key?
2. (Step 1) The repository is private. Do you still need a new key?
3. (Step 2) You notice before you push, so the commit is only on your own computer. How is that different from having pushed it?

### Goals

- Give the right order of steps and the reason for it.
- Find a committed secret in the history.
- Stop it happening again.

### Leave out

Actually rewriting history, and access settings for particular cloud services.

### References

<https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository>
<https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Suppose a real key has just been pushed. Without typing any commands, put what you'd do in order | The first item is revoking the key, not deleting the file |
| 2 | With the fake key in the practice repository, delete .env and commit, then go and find it in the history | Paste the part of the history where fake-123 is still visible |
| 3 | Write a checklist, then add how to prevent it next time | The order is right, each step says where to do it, and there are at least two ways to prevent it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Once it's been pushed, a person or a program may already have it. However fast I delete it, I can't take it back. Treat a pushed key as leaked. Revoke it, replace it, and only then clean up. Hints in order: does the copy someone took still work after I delete the file? How could that copy be made useless? A private repository changes nothing, because people and tools with access, or with an old copy, may have it. If I paste a real key into the chat, stop me and send me to revoke it first.

Ask before moving on: Revoking it may take the site down for a while. Would you still do it straight away?

Listen for: Usually yes. I can get a new key ready and switch over, but I can't keep putting it off. For an important system, tell the person responsible immediately.

**Step 2**

A deletion is just another commit, and the old snapshots are still there. Use `git rm .env` and commit. `git log --oneline -- .env` lists the commits that touched it, and `git log -p -S fake-123` searches for the text itself.

Ask before moving on: Would making the repository private now solve the problem?

Listen for: No. Anyone who took a copy still has it.

**Step 3**

People panic when it happens, so write this down now. Cleaning up the repository comes after revoking and replacing. Update everything that uses the key, or the site will stop working. Check the usage records at the issuing site for anything odd. Rewriting pushed history affects everyone, so a beginner should get experienced help and not do it alone. Force-pushing over it doesn't fix a leak. For prevention, write .gitignore before the first commit and read `git diff --staged` before each one. On a work project, tell the person responsible at once and don't handle it quietly.

Ask before moving on: Who would you tell first? If you're afraid of getting into trouble, would you keep it to yourself for a while?

Listen for: Tell the person responsible. Hiding it only gives others more time to use the key.

### Quick check answers (for the AI only)

1. Yes. Anyone who's seen it may have kept a copy. It's leaked, just as if you'd pushed it.
2. Yes. Anyone who can see the repository may have it, and so may any tool or person that has a copy.
3. Nobody else has it yet. Don't push. Take it out of that commit first, and if you aren't sure, change the key.

### Explain it back

Why revoke first and clean up afterwards?

For the AI only: Cleaning up can't bring back a copy someone already took. Revoking makes that copy useless.

### Next

That's the end of the Git checklist. Go back to any topic you haven't ticked.
