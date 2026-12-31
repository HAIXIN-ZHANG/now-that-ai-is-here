---
name: Looking back: log and show
line: Why did we change it to 20 last month? The history knows.
need: Commit changes and read git diff
time: 20 min
out: One change found in the history, along with the reason for it
checked: 2026-12-24
---
## Explanation

The painter’s coming tomorrow.

There’s a row of pencil lines on the door frame, from about hip height to the middle of your chest. Each has a few words beside it. That’s Tilly from three to six. After tomorrow it’s a white door frame, so tonight somebody has to copy them out.

### One line, one commit

Make an empty folder inside `practice`, go in and check the number on the door.

```text
$ mkdir doorframe && cd doorframe
$ pwd
/Users/lin/practice/doorframe
```

Carry on once the path ends in `doorframe`. If you get `File exists`, there’s one by that name already. Choose another before you type anything else.

The measurement goes in the file. The words beside it go in the message. One line, one commit.

```text
$ git init -q -b main
$ git config user.name "Door Frame"
$ git config user.email "door@example.org"
$ echo "95 cm" > height.txt
$ git add height.txt
$ git commit -qm "Third birthday"
$ echo "104 cm" > height.txt
$ git commit -qam "Fourth birthday, measured with shoes on"
$ echo "108 cm" > height.txt
$ git commit -qam "Fifth birthday"
$ echo "Front left" > teeth.txt
$ git add teeth.txt
$ git commit -qm "Lost the first tooth"
$ echo "116 cm" > height.txt
$ git commit -qam "Sixth birthday"
```

The `-a` picks up changes in files Git already tracks and saves you an `add`. It doesn’t cover `teeth.txt` on its first appearance. Someone new has to be let in at the door.

### Newest at the top

Open `height.txt` and all it says is 116. The rest are here.

```text
$ git log --oneline
bb64a20 (HEAD -> main) Sixth birthday
d83c9bf Lost the first tooth
73d3cb5 Fifth birthday
fbc6aa9 Fourth birthday, measured with shoes on
8ba0089 Third birthday
```

One line per commit, newest at the top, same as the door frame. The jumble at the front is the commit’s ID, and yours will differ. The brackets show where you’re standing.

Without `--oneline` it has more to say. `-1` asks for the latest one only.

```text
$ git log -1
commit bb64a20691836666ef8d56ac7e9390e4eaf82822 (HEAD -> main)
Author: Door Frame <door@example.org>
Date:   Wed Dec 30 20:34:12 2026 +1100

    Sixth birthday
```

Go back through the others and every single date is tonight. Git writes down when you handed something in. It has no idea how old Tilly was. If you want “Sixth birthday” on the record, you have to put it there.

### Only four centimetres?

Grandad reads the list and takes off his glasses. Four centimetres between four and five? Was she eating?

`log` tells you which commits there are. `show` opens one of them. Copy the ID from the fifth birthday.

```text
$ git show --format=%s 73d3cb5
Fifth birthday

diff --git a/height.txt b/height.txt
index 442db18..7fb1cc2 100644
--- a/height.txt
+++ b/height.txt
@@ -1 +1 @@
-104 cm
+108 cm
```

`--format=%s` has it read out just the message. Leave that off and you’ll get the author and the date as well. A minus for what was there, a plus for what replaced it. From 104 to 108. Grandad’s arithmetic holds up.

Now look at the message on the one before. Four years old, **measured with shoes on**.

`show` can tell you exactly how a number changed. For why, you’re relying on someone having bothered with half a sentence at the time.

### Five lines, and you only want the tooth

With five commits you can find things by eye. Real projects run to thousands, and usually you’ve got a question about one file. When did it turn up? Who’s been at it since?

`git log` will stick to a single file if you give it the name. You’ll work out how for yourself in the exercise. Both `log` and `show` only look. Get it wrong and the worst you’ll hear is a complaint. The door frame won’t have a mark on it.

There are only a few complaints to know.

| On the screen | Most likely |
|---|---|
| `unknown revision or path` | A slip in the ID or the filename. Go back to `log` and copy it again. |
| `does not have any commits yet` | Nobody’s committed anything here, so there’s no past to look at. |
| It stops at a `:` and won’t take your typing | There’s a lot of it, so you’re getting a page at a time. Space for more, `q` to leave. |

The paint dried very white. Tilly went and stood up straight against it, looked for the lines, and drew one herself. In crayon.

## Topic · Looking back: log and show

### Before we start

Have you ever looked at a line and wondered why somebody wrote it that way?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-history &&
cd git-history &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Places: 10" > README.md &&
git add README.md &&
git commit -m "Record capacity" &&
echo "Places: 20" > README.md &&
git commit -am "Raise places to 20 after moving to a bigger room" &&
echo "Open up on Saturday" > notes.txt &&
git add notes.txt &&
git commit -m "Add a note for whoever is on duty"
```

### Quick checks

1. (Step 1) You want only the three newest commits, one line each. What do you type?
2. (Step 2) You type git show and leave out the ID. What do you get?
3. (Step 3) How do you see the history of one file only?

### Goals

- Find a commit in the history and see what it changed.
- Find the commit that added a file.

### Leave out

Complex filters, branch graphs and git blame.

### References

<https://git-scm.com/docs/git-log>
<https://git-scm.com/docs/git-show>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | List the history and find the commit that raised the places to 20 | Say how many commits there are, and give that one's ID and message |
| 2 | See exactly what that commit changed | Say which line changed, from what to what |
| 3 | Find the commit that added notes.txt | Name the commit, using a command you put together yourself |

### Tutor notes and answer key (for the AI only)

**Step 1**

Each commit has an ID, and the first few characters are enough. The newest is at the top. `git log` gives the author, time and message, and `git log --oneline` puts each commit on one line, starting with its ID. log and show only look, so I can't break anything. If I'm stuck in the pager, q gets me out.

Ask before moving on: From the message alone, do you know why the number changed?

Listen for: Yes, it mentions the bigger room. “Update” wouldn't have told me.

**Step 2**

log lists commits and show opens one. Put the ID after `git show`. Minus is what was there and plus is what replaced it. An unknown revision error usually means a copying slip.

Ask before moving on: Where is the reason written, and where is the change?

Listen for: The reason is in the message. The change is in the minus and plus lines below it.

**Step 3**

git log can take a filename and keep only the commits that touched it. Hint first: what could go after `git log --oneline`? Then mention that two dashes and a space before the name stop Git taking it for something else. The full command is `git log --oneline -- notes.txt`.

Ask before moving on: Would this still work if the file had since been deleted?

Listen for: Yes, it's still in the history. In that case the two dashes are required.

### Quick check answers (for the AI only)

1. git log --oneline -3.
2. The commit you're standing on, which is usually the latest one.
3. git log -- and the file's name.

### Explain it back

Three months from now, how would you find out why the places went from 10 to 20?

For the AI only: Find the commit with git log, then open it with git show and read the message and the change. If the message gives the reason, there's no need to guess.

### Next

.gitignore, and what never to commit
