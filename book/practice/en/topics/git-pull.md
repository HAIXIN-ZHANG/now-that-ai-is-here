---
name: Pull, and what to do when a push is refused
line: Things have changed online and your computer hasn’t heard.
need: Push to a remote once
time: 30 min
out: A push that was refused and then went through
checked: 2026-12-24
---
## Explanation

Picnic on Saturday. In the group chat everyone’s copying the last message, adding a line for what they’ll bring and posting it again.

You copy, type your line and send. In the half minute that took, Anika has sent hers. You’re not on her list. She’s not on yours.

The next person copies whatever’s at the bottom, and so does the one after. That’s how Anika and her watermelon dropped out of the picnic.

### Three folders, two people

You don’t need GitHub or a connection for this. One folder plays the copy online and two more play your computers. Inside `practice`:

```text
$ mkdir picnic && cd picnic
$ pwd
/Users/lin/practice/picnic
```

Go on once the path ends in `picnic`. If you’ve got one, choose another name so the old and the new don’t get tangled up.

Set out the online copy first and call it `list.git`. Then clone it for yourself as `me`. If a `clone` or a `cd` doesn’t work, stop there and don’t type the rest. You sign up first.

```text
$ git init -q --bare -b main list.git
$ git clone -q list.git me
warning: You appear to have cloned an empty repository.
$ cd me
$ git config user.name "Me"
$ git config user.email "me@example.org"
$ echo "Me" > rug.txt
$ git add rug.txt
$ git commit -qm "I'll bring the rug"
$ git push -q -u origin main
$ cd ..
```

Never mind the `empty repository` warning. It is empty. Each thing to bring gets its own file, with a name inside.

Anika makes a copy too, called `anika`, puts down the watermelon and sends it back.

```text
$ git clone -q list.git anika
$ cd anika
$ git config user.name "Anika"
$ git config user.email "anika@example.org"
$ echo "Anika" > melon.txt
$ git add melon.txt
$ git commit -qm "Anika brings a watermelon"
$ git push -q
$ cd ../me
```

### Your computer won’t go and look

You’re back on your own side. Ask how far you are from the copy online.

```text
$ git status -sb
## main...origin/main
$ ls
rug.txt
```

Level, by the look of it. But the watermelon’s already up there. `origin/main` is what your computer saw the last time it looked. It hasn’t been back since.

`git fetch` goes and looks. It brings home what’s new and puts it to one side. The files in your hands don’t change.

```text
$ git fetch -q
$ git status -sb
## main...origin/main [behind 1]
$ git log --oneline main..origin/main
caf959e (origin/main, origin/HEAD) Anika brings a watermelon
$ ls
rug.txt
```

`behind 1` means you’re missing one. Read the two dots as “what they’ve got and I haven’t”. Now you can see what’s coming before you take it in.

```text
$ git pull
Updating df298fc..caf959e
Fast-forward
 melon.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 melon.txt
$ ls -1
melon.txt
rug.txt
```

`git pull` does two jobs in a row. It fetches, then merges what it fetched into the branch you’re on. The `-1` in `ls -1` lists one name per line.

### Half a minute later

Anika remembers that nobody’s doing drinks and sends another. You don’t know that. You’ve thought of something as well.

```text
$ cd ../anika
$ echo "Anika" > lemonade.txt
$ git add lemonade.txt
$ git commit -qm "Anika brings lemonade"
$ git push -q
$ cd ../me
$ echo "Me" > knife.txt
$ git add knife.txt
$ git commit -qm "I'll bring a knife"
$ git push
To /Users/lin/practice/picnic/list.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to '/Users/lin/practice/picnic/list.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

`rejected`. It didn’t take it.

It’s doing what the group chat couldn’t. There’s something online that you’ve never seen. Put your version up in its place and that something is gone, so the answer is no. `fetch first` means go and have a look.

You’ll find people recommending `--force` on the end, and they’re right that it’ll go through. Think about what happened to the watermelon.

### Get in line behind her

Bring hers in, then send.

```text
$ git pull --no-rebase --no-edit
From /Users/lin/practice/picnic/list
   caf959e..fa6a746  main       -> origin/main
Merge made by the 'ort' strategy.
 lemonade.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 lemonade.txt
$ git push -q
$ ls -1
knife.txt
lemonade.txt
melon.txt
rug.txt
$ git log --oneline --graph
*   c4c64da (HEAD -> main, origin/main, origin/HEAD) Merge branch 'main' of /Users/lin/practice/picnic/list
|\
| * fa6a746 Anika brings lemonade
* | dbda5b5 I'll bring a knife
|/
* caf959e Anika brings a watermelon
* df298fc I'll bring the rug
```

`--no-rebase` asks for the two to be joined with a merge. You’ve each taken a step, and unless Git’s been told how to join them it stops with a message about `divergent branches`. `--no-edit` uses the message it has drafted.

With a real remote you may see some extra lines starting with `remote:`. That’s the other end counting what there is to carry. Leave it to it.

Rug, watermelon, lemonade, knife. All there. This time you’d each written in different files, so they went together without any help. If you’d both put your names in `melon.txt`, it would have stopped. That’s a conflict, and you’ve met those.

| On the screen | What to do first |
|---|---|
| `Already up to date.` | Nothing. There’s nothing new online. |
| `Your local changes ... would be overwritten by merge` | You’ve got uncommitted work and Git won’t cover it over. Commit, then pull. |
| `There is no tracking information for the current branch` | This branch hasn’t been paired with one online. Adding `-u` to its first push settles that. |

On Saturday everything on the list turned up. The watermelon weighed eight kilos. The knife was for apples. They took it in turns, and it was about twenty minutes before anybody ate any.

## Topic · Pull, and what to do when a push is refused

### Before we start

Have you ever had a push refused? What did you do?

### Starting code

Use the repository from Connect to GitHub and push. If you don't have it, create a private course-remote repository on GitHub and tick the option to add a README this time. Copy its HTTPS address under Code, run git clone followed by that address and enter course-remote. Set user.name and user.email in this repository only, using your GitHub noreply address.

### Quick checks

1. (Step 1) You run git fetch, and then the train goes into a tunnel. Can you still merge what came in?
2. (Step 2) Your push is refused with fetch first. Is your own commit lost?
3. (Step 3) You pull, join the two, and the push is refused again. What's probably happened?

### Goals

- Bring changes from the remote to my computer.
- Deal with a refused push calmly and without forcing it.

### Leave out

SSH details, rebasing and forks.

### References

<https://git-scm.com/docs/git-pull>
<https://git-scm.com/docs/git-push>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Edit the README on the GitHub website, commit it there, then pull it to your computer | The local file matches the website and git log shows that commit |
| 2 | Create a file on the website and commit it, then change the README locally, commit and push | See rejected and explain why |
| 3 | Pull and merge first, then push again | The push goes through and both changes are on the website |

### Tutor notes and answer key (for the AI only)

**Step 1**

The remote is one commit ahead, and pulling fills the gap. fetch only brings the new commits home to look at. pull fetches and then merges into the current branch. Use the pencil icon to edit on the website. Back in the terminal, check that git status is clean, then run `git pull`.

Ask before moving on: Before you pulled, did your computer know that anything had changed online?

Listen for: No. It only asks when I fetch or pull.

**Step 2**

Both sides have moved on, and Git won't cover what's online. Use Add file on the website. Don't pull yet. Change, commit and push locally, then read the hint below rejected.

Ask before moving on: Why wouldn't it go through this time?

Listen for: The remote has a commit that I don't have locally.

**Step 3**

Bring in what's online, then send the joined result. After a refusal, pull and look. Don't use git push --force. Run `git pull --no-rebase`. If Git says it needs to know how to reconcile divergent branches, this option is the answer. If an editor opens, it's for the merge message, so save and close. Then `git push`. If uncommitted changes block the pull, commit them first.

Ask before moving on: What would a forced push do at this point?

Listen for: The remote commit would vanish from the branch, and someone else's work could be lost.

### Quick check answers (for the AI only)

1. Yes, with git merge origin/main. It's on your computer already, and only the fetching needed a connection.
2. No, it's still on your computer. Only the sending was refused, because the other end has something you haven't seen.
3. Somebody else got there first once more. Pull again and push again. It's still no reason to use --force.

### Explain it back

Your push was refused. What do you do?

For the AI only: Don't force it. Pull first, look at what changed, fix any conflict, then push again.

### Next

Open a pull request
