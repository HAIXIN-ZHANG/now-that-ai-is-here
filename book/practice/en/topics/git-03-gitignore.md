---
name: .gitignore, and what never to commit
line: Some things shouldn’t go in even once.
need: Make a commit of your own
time: 25 min
out: A .gitignore that keeps out secrets and dependency folders
checked: 2026-12-24
---
## Explanation

“Lovely place. Does the Wi-Fi password come with it?”

You’re subletting the flat, and a friend came round to take the photos. The living room looks huge. The curtains are straight. The first message arrived the evening the ad went up.

You zoom in. There it is, stuck to the fridge.

### You said everything

Set up the same flat inside `practice`.

```text
$ mkdir flat && cd flat
$ pwd
/Users/lin/practice/flat
```

Check for `flat` at the end before you move anything in. If the name’s taken, use another. The password below is made up. Make yours up too and leave the one from your real fridge out of this.

```text
$ git init -q -b main
$ git config user.name "Flat"
$ git config user.email "flat@example.org"
$ echo "Two bedrooms, near the station" > listing.txt
$ echo "not-a-real-password" > wifi.txt
$ mkdir thumbs
$ touch thumbs/room.jpg thumbs/bath.jpg
$ git status -s
?? listing.txt
?? thumbs/
?? wifi.txt
```

`touch` makes empty files. We’re pretending they’re thumbnails that some program made from the photos. Delete them and it can make them again.

At this point plenty of people save time with `git add .`, where the dot means everything here. That’s how your friend took the photos. The password and the thumbnails would go in with the rest.

### A list for the photographer

Hold off on the `add`. Write a list first and save it as `.gitignore`, with a dot at the front and one item on each line.

```text
$ printf 'wifi.txt\nthumbs/\n' > .gitignore
$ git status -s
?? .gitignore
?? listing.txt
```

Two things have dropped off and the list itself has turned up. The password and the thumbnails are still in the flat, as `ls` will tell you. Git walks past and pretends not to notice.

To find out what it’s pretending not to notice, add `--ignored`.

```text
$ git status -s --ignored
?? .gitignore
?? listing.txt
!! thumbs/
!! wifi.txt
```

Two exclamation marks means the list is keeping it out. Once you’ve looked, the dot is safe to use.

```text
$ git add .
$ git status -s
A  .gitignore
A  listing.txt
$ git commit -qm "Put up the ad"
```

The list went in too. Someone else may take the next lot of photos. Without the list, one dot from them and the password’s back in the picture.

### What you can write on it

| Write | Keeps out |
|---|---|
| `wifi.txt` | Anything by that name, in any folder. |
| `/wifi.txt` | Only the one at the top level. |
| `thumbs/` | A folder by that name and everything in it. |
| `*.log` | Names ending in `.log`. |
| `!keep.log` | Nothing. It lets this one back in after an earlier line kept it out, unless its whole folder is being ignored. |
| `# on the fridge` | Nothing. A line that starts with a hash is a note for people. |

### Should it go on the list?

Mostly it’s two kinds of thing.

The first kind does harm if a stranger sees it. Passwords and keys. Programmers often keep them in a file called `.env`. Those don’t go in even once. Delete the file in a later commit and the earlier version is still in the history, for anyone who cares to look.

The second kind you wouldn’t miss, because you can make it again from what you’ve got. The thumbnails, for instance. Committing them isn’t dangerous. They’re big, and they change every time you turn around. Before long you’ll meet a folder called `node_modules`. You can decide which kind it is when you’ve been introduced.

One day a file will be on your list and still turn up in `status`. First see whether the list got saved as `.gitignore.txt`. Windows likes to tack a little something on the end and may not mention it. If the name’s right, the file has probably been committed before. The list only covers photos you haven’t taken yet. For one that’s already been printed you’ll need something else.

## Topic · .gitignore, and what never to commit

### Before we start

Have you heard of .env or node_modules? Which files do you think other people shouldn't see?

### Starting code

If you have no practice repository, run this in a new location.

```bash
mkdir git-ignore &&
cd git-ignore &&
git init -b main &&
git config user.name "Practice" &&
git config user.email "practice@example.com" &&
echo "Course enrolment" > README.md &&
git add README.md &&
git commit -m "Start the project"
```

### Quick checks

1. (Step 1) A password has been committed and pushed. What comes first, deleting the file or changing the password?
2. (Step 2) Why not commit node_modules?
3. (Step 2) Your list has forty lines, and a file you need is being ignored. How do you find the line that does it?

### Goals

- Write a .gitignore before the first commit.
- Tell what belongs in a commit from what doesn't.

### Leave out

Files that are already committed, which is the next topic, global ignore files and complex patterns.

### References

<https://git-scm.com/docs/gitignore>
<https://docs.github.com/en/get-started/git-basics/ignoring-files>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Create .env containing SECRET=fake, then write a .gitignore that keeps it out | git status shows .gitignore and no .env |
| 2 | Create a node_modules folder with one file in it, then ignore the whole folder | git status doesn't show it, and git check-ignore -v names the line responsible |
| 3 | Sort six things: .env, package-lock.json, node_modules/, README.md, .env.example and dist/ | Say for each whether it gets committed and why |

### Tutor notes and answer key (for the AI only)

**Step 1**

.gitignore is a list of what not to record, one item per line. .env often holds passwords and keys. Only fake secrets in this exercise, never a real one. The filename starts with a dot and has no extension. It needs one line, `.env`. If the file still shows, check the names with `ls -a`. Common slips are .gitignore.txt on Windows and env without its dot.

Ask before moving on: Why commit .gitignore itself?

Listen for: Then everyone who gets the project keeps the same files out.

**Step 2**

Leave out what others can install or generate for themselves. Lock files do get committed. Put a / after a folder name. Git doesn't show empty folders, which is why there has to be a file inside. Check with `git check-ignore -v node_modules/filename`.

Ask before moving on: Should package-lock.json be ignored?

Listen for: No. It gets everyone the same versions.

**Step 3**

No commands here, just judgement. dist/ is a folder that a build produces. .env.example lists the names of the settings with no real values, so it can be committed. Three hints: does it hold a secret, can it be installed or generated again, and would the project still run for someone who didn't have it?

Ask before moving on: How does someone who gets the project know which secrets to prepare?

Listen for: They read the names in .env.example and fill in their own.

### Quick check answers (for the AI only)

1. Changing the password. Somebody may have it already, and the old version stays in the history.
2. It's big, and anyone can make it again from package.json and the lock file.
3. git check-ignore -v with the file's name. It prints the line and its number.

### Explain it back

Which three kinds of thing shouldn't be committed?

For the AI only: Secrets, things that can be installed or generated again, and things that only belong on my own computer.

### Next

Stop tracking a file you’ve already committed
