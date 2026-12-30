---
name: Your first commit
line: Take a picture of the page before you break it.
need: Git installed and some terminal practice
time: 25 min
out: A repository with two commits
where: course-signup
checked: 2026-12-24
---
## Explanation

The box office is about to close. Lin has put a blue umbrella in the lost property file and is about to record the day’s find. A voice from the door calls out, “Hang on, there’s a pair of glasses too.”

Lin adds a line, saves the file and commits. In the version just recorded there’s an umbrella.

Where are the glasses?

### A copy you can come back to

Save a file and the next time you open it you get the new one. To keep the old one, you might make a copy first and call it “Lost property old”. Given time, the folder acquires “old”, “old old” and “the one from yesterday that was actually right”.

Git lets you pick what to keep at a particular moment, give it a description and look it up later. Recording a version like this is called making a commit. Git keeps the records in a repository. Try it in a new empty folder. You could make one called `lost-property` inside `practice` and step into it. Check with `pwd` that you’re not inside another project. Keep this folder. We’ll need it again when we connect to GitHub. These are made-up details for the club, just for this practice repository.

```text
$ git init -q -b main
$ git config user.name "Film Club"
$ git config user.email "club@example.org"
```

`init` starts a repository here. The `-q` asks for quiet and `-b main` names the first branch, the line of history we’ll follow for now. Don’t worry if `ls` shows nothing new. Git keeps its books in a hidden directory called `.git`.

The last two lines tell Git whose name to put on future commits in this repository. For your own work, pick a name and address you’re willing to have readers see. To keep a personal address private, look in your GitHub account’s Emails settings for the `noreply` address it gives you. Changing these details leaves old entries alone.

### The exact moment the glasses went missing

Make `found.txt` in this folder. Type `Blue umbrella`, press Enter at the end of the line and save. Back in the same terminal, take a look.

```text
$ git status -s
?? found.txt
$ git add found.txt
$ git status -s
A  found.txt
```

The two question marks say Git sees a new file it isn’t tracking yet. The `-s` asks for the short reply. After `add` there’s an `A` on the left. That version of the new file is in the **staging area**, the contents you’ve picked for your next commit. On Windows you may also get a `warning` that `LF will be replaced by CRLF`. That’s about the marks at the ends of lines. Your words are untouched.

Only now do the glasses arrive. Put `Black glasses` on the second line, press Enter and save. Hold off on another `add`.

```text
$ git status -s
AM found.txt
$ git commit -qm "Record the umbrella"
$ git show HEAD:found.txt
Blue umbrella
$ cat found.txt
Blue umbrella
Black glasses
$ git status -s
 M found.txt
```

Both letters in `AM` have a point. The one on the left says there’s a new file ready to go into the next commit. The one on the right says the file in your hands has changed since you picked it. **You picked the contents at that moment.** The file can keep exactly the same name and still need another trip to the staging area for the second line to make it in.

`commit` records what you picked. The `-qm` combines quiet mode with `-m` for the message. We asked for two readings. `git show HEAD:found.txt` reads the version just committed. `cat found.txt` reads the file on disk. Both have the umbrella. Only one has the glasses. That last `M` is still waiting for you.

### Who’s on tomorrow?

Carry on by recording the glasses. Give the next person a fair chance of finding them in the morning by saying what you added.

```text
$ git add found.txt
$ git commit -qm "Record the glasses"
$ git log --format=%s
Record the glasses
Record the umbrella
$ git status -s
```

`log` lists the commits newest first. The `%s` asks for just the subject of each message. This time the final status command says nothing. The working file, the staged copy and the latest commit agree.

Lin closes the laptop. Tomorrow’s volunteer could sit down at this computer and find both entries. There’s just one thing. They’re working in the other box office.

## Topic · Your first commit

### Before we start

Which folder holds index.html? Have you used Git here before?

### Starting code

Keep your own course-signup and its page. Only use the starter in a fresh location if you have neither.

```bash
mkdir course-signup &&
cd course-signup &&
echo "<h1>Course enrolment</h1>" > index.html
```

### Quick checks

1. (Step 2) You save a file five times before lunch and commit once. How many versions can you find in the history?
2. (Step 3) Two files have changed, and you only want one of them in this commit. How do you do it?
3. (Step 3) What does a commit record besides the files?

### Goals

- Put a folder under version control with Git.
- Make a commit without copying the commands.
- Explain what `add` prepares and what `commit` records.

### Leave out

Uploading, changing history and branches.

### References

<https://git-scm.com/docs/gittutorial>
<https://git-scm.com/docs/git-commit>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start tracking course-signup and choose an identity | Check both local settings privately and confirm they're suitable for public history |
| 2 | Write Places: 10 in a new README.md and inspect the result | git status lists README.md and index.html under Untracked files |
| 3 | Commit the README and the page separately | Two meaningful lines from git log --oneline and a clean status |

### Tutor notes and answer key (for the AI only)

**Step 1**

Check pwd before `git init -b main`. In this repository only, set user.name and user.email. Both become public with the repository, so user.name can be a nickname. Use the GitHub noreply address from Settings → Emails or practice@example.com for a local exercise. Avoid --global.

Ask before moving on: Who could read the address later?

Listen for: Anyone with access to the history, even after I change the setting.

**Step 2**

Save first. Ask about anything else listed. Don't stage the whole folder.

Ask before moving on: Is the page in Git history yet?

Listen for: No, it exists on disk but isn't committed.

**Step 3**

Show `git add README.md`, check status and explain `git commit -m "message"`. Let me choose a message and repeat for the page unaided. If an editor appears, ask what it says.

Ask before moving on: Why not go straight to commit?

Listen for: add selects a snapshot. Neither new file was staged. Saving, committing and uploading are different.

### Quick check answers (for the AI only)

1. One. Git records what you commit, not every time you save.
2. `git add` with that one's name, then `git commit`. The commit only takes what's been picked.
3. Who made it and when, the message, and which commit came before it.

### Explain it back

What is a commit? Why make two?

For the AI only: A recorded snapshot with a message. Each can explain one change.

### Next

For the project, connect to GitHub and push. For the Git checklist, read status and diff.
