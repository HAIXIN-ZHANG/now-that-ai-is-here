---
name: Reading status and diff
line: Have a look before you do anything.
need: Make a commit of your own
time: 25 min
out: A habit of checking your changes before you commit them
checked: 2026-12-24
---
## Explanation

You changed three files this afternoon. In the middle of it the phone rang, and then you went down to sign for a parcel. Now it’s evening, it’s time to commit, and what you’ve got left is a feeling that you changed some things.

That’s about par for a human being. Git keeps better track. Ask `git status` which files have moved and `git diff` which lines moved inside them.

### Changes used to arrive by mail

From 1991 to 2002, people working on the Linux kernel passed their changes around as patches and archived files. A patch leaves out the rest of the program. It says which file, which lines, what went and what came in. Whoever received it could read those few lines and skip the other several thousand.

In 2005 that same crowd sat down and wrote Git. Type `git diff` today and it still talks like a patch.

### Status: the view from the door

Put a notice up first. Inside `practice`:

```text
$ mkdir noticeboard && cd noticeboard
$ pwd
/Users/lin/practice/noticeboard
$ git init -q -b main
$ git config user.name "Notice Board"
$ git config user.email "notice@example.org"
$ printf 'Sausage sizzle, Sunday\n10 am\nBring a hat\n' > notice.md
$ git add notice.md
$ git commit -qm "Put up the notice"
```

Check that the path ends in `noticeboard` before you type past `pwd`. If `mkdir` says `File exists`, you’ve got one already, so pick another name.

Now move the sausages to the afternoon and start a list that Git has never seen.

```text
$ printf 'Sausage sizzle, Sunday\n2 pm\nBring a hat\n' > notice.md
$ echo "Buy onions" > todo.md
$ git status -s
 M notice.md
?? todo.md
```

The `-s` is for short. The answer comes before each name. `M` means modified. `??` marks a file that’s new to Git, which has politely put up two question marks. Leave off the `-s` and you get the same news in full sentences, with suggestions for what to type next. Early on, the long version is easier company.

### Diff: an envelope and a letter

So what changed in the notice?

```diff
$ git diff
diff --git a/notice.md b/notice.md
index 7e68b86..fa78ba2 100644
--- a/notice.md
+++ b/notice.md
@@ -1,3 +1,3 @@
 Sausage sizzle, Sunday
-10 am
+2 pm
 Bring a hat
```

It looks like something from the tax office. It’s really two things. The first five lines are the envelope and the last four are the letter.

On the envelope:

- **`a/` and `b/`** are the same file, before and after. You haven’t grown two folders.
- **The `index` line** holds numbers for Git’s own use. Skip it.
- **`@@ -1,3 +1,3 @@`** says where. Before, three lines starting at line 1. After, also three lines starting at line 1.

In the letter, read the first character of each line. A minus was there and has gone. A plus is new. A space is a neighbour that didn’t move, printed so you can tell where you are.

You only changed the time, and it’s down as one line out and one line in. Git compares line by line. Touch a single comma and the old line leaves and a new one turns up. Most terminals colour them red and green. The signs say the same thing without the colours.

### Three places for one small change

Saving a file doesn’t put it in the history. The change starts out in the file you’re working on. `git add` picks it out for the next commit. `git commit` records what’s been picked. That’s three places: being worked on, picked, committed.

The notice is ready to go. The onions can wait.

```text
$ git add notice.md
$ git status -s
M  notice.md
?? todo.md
```

The `M` has moved one column to the left. The right column is for changes still being worked on and the left is for what’s been picked. Nobody picked `todo.md`, so it’s still standing there with its question marks. In the long version these are two headings, `Changes not staged for commit` and `Changes to be committed`.

Ask for the diff now and you’ll get a small fright.

```diff
$ git diff
$ git diff --staged
diff --git a/notice.md b/notice.md
index 7e68b86..fa78ba2 100644
--- a/notice.md
+++ b/notice.md
@@ -1,3 +1,3 @@
 Sausage sizzle, Sunday
-10 am
+2 pm
 Bring a hat
```

Plain `git diff` printed nothing at all. Nothing’s lost. It compares what you’re working on with what you’ve picked, and at the moment they match. `git diff --staged` compares what you’ve picked with the last commit, and there are your two lines. No onions, because you didn’t pick them.

That makes `git diff --staged` the last thing to read before a commit. Whatever it prints is what goes in.

```text
$ git commit -m "Move the sizzle to the afternoon"
[main ddd92cb] Move the sizzle to the afternoon
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git status -s
?? todo.md
```

The notice has gone from the list because it’s in the history now. The onions stayed behind. That’s what the extra stop in the middle is for. You touched two files and handed in one.

### Opening somebody’s actual mail

Here’s one from a sign-up page. Read this one without typing it. After a click, the button was meant to change to “Enrolled”. You tried it, it worked, and you had one look before committing.

```diff
$ git diff
diff --git a/signup.js b/signup.js
index f490bf4..d935e0c 100644
--- a/signup.js
+++ b/signup.js
@@ -1,6 +1,7 @@
 const button = document.querySelector('#signup');

 button.addEventListener('click', () => {
-  button.textContent = 'Enrol';
+  console.log('got here');
+  button.textContent = 'Enrolled';
   save();
 });
```

The `@@` line gives it away early. Six lines before, seven after. Further down, `Enrol` goes out and `Enrolled` comes in, which is what you wanted. The other plus belongs to `console.log('got here')`. You typed that around three o’clock while you were hunting for something. It makes no noise and the page works fine. Only the diff remembers.

Delete it and look again. One minus, one plus. That’s the change you thought you’d made.

### False alarms

| On the screen | What’s going on |
|---|---|
| `git diff` is empty after `add` | It’s been picked. Try `git diff --staged`. |
| A new file isn’t in `git diff` | Git has no old version to compare. It’s the `??` in `status`. After `add` it shows up in `--staged`. |
| The screen stops at `:` or `(END)` and ignores your typing | The text was long, so Git opened a pager. Space goes down, `q` gets you out. |
| You changed one line and the whole file went out and came back in | Most likely the invisible marks at the ends of the lines. Windows and Mac have different habits. The words may be the same. |
| `fatal: not a git repository` | Wrong folder. Use `cd` to get into the project and ask again. |

A pull request on GitHub, that whole page of red and green, is a diff with somebody doing the layout. So is the thing your editor holds out for a nod when AI has changed your code. You may not have typed those lines. The commit still has your name on it.

## Topic · Reading status and diff

### Before we start

How many commits have you made yourself? Do you look at what's changed before you commit?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-look &&
cd git-look &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Places: 10" > README.md &&
git add README.md &&
git commit -m "Record capacity"
```

### Quick checks

1. (Step 1) You've changed a file, but there's nothing under Changes to be committed. You type git commit. What happens?
2. (Step 2) You change a line, add it, then write another line in the same file. Which line does git diff print, and which does git diff --staged print?
3. (Step 2) A diff has two lines with a -, none with a +, and a space in front of all the others. What did somebody do?

### Goals

- Tell from git status which stage a file has reached.
- Check my changes with a diff before I commit.

### Leave out

Searching the history, which is the next topic, and graphical tools.

### References

<https://git-scm.com/docs/git-status>
<https://git-scm.com/docs/git-diff>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Change the places to 20 and read status, then again after add, and again after the commit | Paste all three outputs and name the stage the file is in each time |
| 2 | Change a line and read git diff, then after add read git diff and git diff --staged | Paste all three outputs and point to where the changed line is each time |
| 3 | Change two lines of your own, check them and commit | You read git status and git diff --staged first and can say what's in the commit |

### Tutor notes and answer key (for the AI only)

**Step 1**

A change moves from left to right: being worked on, picked for the next commit, committed. git status says how far it's got. Have me run it after every action and find Changes not staged and Changes to be committed. If neither appears, the working tree is clean.

Ask before moving on: Can one file be in two places at once?

Listen for: Yes. If I edit it again after add, the newer part hasn't been picked.

**Step 2**

A diff compares two places. By default it compares what I'm working on with what I've picked, so an added change only shows in `git diff --staged`. Don't let me commit yet. An empty second git diff doesn't mean the change is lost. A new file that hasn't been added doesn't show in git diff either.

Ask before moving on: Without committing, add another line at the end of the same file and don't stage it. If you committed now, which line would go in and which wouldn't? Show the output that proves it.

Listen for: Go by the pasted output. What goes in is in git diff --staged. The later line is only in git diff. git status -s shows MM before the name. Keep that line for step 3.

**Step 3**

Give me the task without the commands. These commands only look, so I can't break anything with them. Check for missing or extra files first, then the picked contents, and only then commit.

Ask before moving on: Go through the git diff --staged you read before the commit. Why did each line change?

Listen for: A reason for every plus and minus. A line I can't explain means something unrelated came along.

### Quick check answers (for the AI only)

1. No commit's made. Nothing's been picked, and Git tells you so. git add comes first.
2. git diff prints the line you added later, because it hasn't been picked. git diff --staged prints the first one, which has been picked and not committed.
3. They took out two lines and put nothing in. The others are neighbours that haven't changed.

### Explain it back

Which two things do you look at before a commit, and what is each one for?

For the AI only: git status shows missing or extra files. git diff --staged shows whether the contents are right.

### Next

Looking back: log and show
