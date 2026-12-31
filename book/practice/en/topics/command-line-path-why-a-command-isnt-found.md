---
name: PATH: why a command isn’t found
line: It’s installed. So why won’t it come when you call?
need: Tell an absolute path from a relative one
time: 25 min
out: A command of your own that runs by name
checked: 2026-12-25
---
## Explanation

A hotel guest would like an iron. The person on the desk has a list of cupboards where there might be one, and tries them in order. First iron they find, up it goes. They don’t look any further.

Last month the hotel bought three new ones and put them in the basement. Nobody added “basement” to the list. So there are new irons in the building, and every guest gets the one from the second floor that leaks.

### A command is a file in a folder somewhere

Most of the things you type, `git`, `node`, `ls`, are files that somebody put somewhere. You can make a couple yourself. First build an empty hotel, go in and check the sign on the door.

```text
$ cd ~
$ mkdir hotel && cd hotel
$ pwd
/Users/lin/hotel
```

You’re inside when that last line ends in `hotel`. If it says `File exists`, there’s already one by that name and you’re still out on the street. Stop, pick another name and do these lines again. From here on, read `hotel` as whatever you called yours.

Now for the irons.

```text
$ mkdir floor2 basement
$ printf '#!/bin/sh\necho "old iron, floor 2"\n' > floor2/iron
$ printf '#!/bin/sh\necho "new iron, basement"\n' > basement/iron
```

Each `iron` has two lines in it. The first says which program should read the file. The second prints a sentence. Call it by name.

```text
$ iron
zsh: command not found: iron
```

In Git Bash it’s `bash: iron: command not found`. Same thing. There are two on this computer and it’s never heard of one.

### It only checks the list

The list is called PATH. It’s a string of folders with colons in between, and `echo "$PATH" | tr ':' '\n'` shows it one to a line. When you type a name, the shell starts with the first folder and stops as soon as it finds a match. Only when it’s been through the lot does it say `command not found`. It won’t look anywhere else.

Neither `floor2` nor `basement` is on there.

If you already know where the thing is, you can leave the list out of it. One slash anywhere in the name and the shell treats it as directions and goes straight there.

```text
$ floor2/iron
zsh: permission denied: floor2/iron
```

It found the iron, and now it’s stuck again. By default you can read a new file but not run it as a program. You have to allow that first, which is what `chmod +x` is for. Git Bash doesn’t have this hurdle, so yours has probably run already.

```text
$ chmod +x floor2/iron basement/iron
$ floor2/iron
old iron, floor 2
```

### Add two cupboards and see who’s first

Put both folders at the end of the list and use just the name.

```text
$ export PATH="$PATH:$(pwd)/floor2:$(pwd)/basement"
$ iron
old iron, floor 2
$ type -a iron
iron is /Users/lin/hotel/floor2/iron
iron is /Users/lin/hotel/basement/iron
```

`$PATH` is the list you had and `$(pwd)` is where you’re standing. Put together it says keep the old list and add two more at the end. Now `iron` works from any folder you like.

`type -a` reports every match on the list in the order it would come across them. Both are there. You get the one from floor two because it’s earlier. Move the basement to the front.

```text
$ PATH="$(pwd)/basement:$PATH"
$ iron
new iron, basement
```

The new one was there all along. It was just further back in the queue. When you’ve installed a new version and still get the old one, try `type -a` first. You may well have two.

### Every window has its own copy

Open another terminal window and type `iron`. Back to `command not found`.

A window takes its copy of the list as it opens, and from then on each one scribbles on its own. You’ve only changed the sheet in your hand. Close the window and that goes with it. Nothing else on the computer has changed. It makes for very relaxed experiments. If you ruin it, close the window and open another.

To have it every time, it needs to go in the file your shell reads on starting up. That’s `~/.zshrc` on a Mac and `~/.bashrc` in Git Bash. When you install software, the installer has often taken care of it for you.

### Which complaint was it?

| On the screen | Most likely |
|---|---|
| `command not found: iron` | It went through the whole list and found nothing. Check your spelling, then find out which folder it’s installed in and whether that folder is on the list. |
| `no such file or directory: ./iron` | You gave directions and there’s no such file at the end of them. Nothing to do with the list. |
| `permission denied` | It found the file but hasn’t been allowed to run it as a program. |
| Even `ls` gives `command not found` | You left out `$PATH` when you changed it, so the only folders on the list are the ones you added. Close the window and open another. |

## Topic · PATH: why a command isn’t found

### Before we start

Have you met “command not found”? Which command was it? Does node -v print a version number for you now?

### Starting code

Run this somewhere new.

```bash
mkdir course-tools &&
cd course-tools &&
printf '#!/bin/sh\necho "Places left: 3"\n' > seats &&
chmod +x seats &&
ls
```

seats is a small program that prints one sentence. chmod +x allows it to run.

### Quick checks

1. (Step 1) You type nodee by mistake. Where has the computer looked before it says command not found?
2. (Step 2) A program called hello is in the folder you're in, and you're allowed to run it. Typing hello doesn't find it. What do you type?
3. (Step 3) You want a folder on the PATH every time you open a terminal. Is typing the export line once enough?

### Goals

- Explain the order in which a terminal looks for a command.
- When a command isn't found, know the first three things to check.

### Leave out

Shell scripting, changing PATH in system settings and version managers.

### References

<https://www.gnu.org/software/bash/manual/html_node/Command-Search-and-Execution.html>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask the terminal where node is, then print PATH and find that folder in it | Point to the entry in PATH that holds node |
| 2 | Run seats by its name alone, then with a path | The first isn't found. The second prints “Places left: 3” |
| 3 | Add course-tools to PATH and run seats by name, then try a new window | It works in this window and not in the new one, and I can say why |

### Tutor notes and answer key (for the AI only)

**Step 1**

Commands are files too. For node, the terminal goes through a list of folders called PATH and stops at the first match. Only after the whole list does it say command not found. If they're new, `which node` asks where it is and `echo "$PATH"` prints the list with colons between folders. Hints in order: run which node. The last part is the program and the rest is its folder. For one folder per line, use `echo "$PATH" | tr ':' '\n'`. Find the line that matches.

Ask before moving on: Two folders both hold a program with that name. Which one runs?

Listen for: The one earlier in the list. That's often why an old version keeps showing up after an install.

**Step 2**

Try the bare name first and read what it says. The current folder isn't on the list, so nobody looks here. A path says where it is and skips the search. Hints in order: which symbol means here? A dot, then a slash. `./seats`. If permission is denied, chmod +x seats didn't run. Keep “command not found” (no program) apart from “No such file or directory” (no file at that path).

Ask before moving on: Why doesn't the shell look in the current folder by default?

Listen for: It isn't safe. Someone could give you a folder with a fake ls in it and you'd run it without noticing.

**Step 3**

Add a folder to the list and its programs run by name. `export PATH="$PATH:$(pwd)"` keeps the old list and adds the current folder at the end. $PATH must be there. Without it, even ls disappears. Closing the window puts that right and nothing is broken. Hints in order: run that line from course-tools. Go to another folder and type seats. Open a new window and type it again. If I ask how to keep it, mention ~/.zshrc or ~/.bashrc, but don't change them here.

Ask before moving on: After installing Node.js, why do you often have to close the terminal and open it again?

Listen for: A window reads the list when it opens. The old window still has the one from before the install.

### Quick check answers (for the AI only)

1. In every folder on the PATH, one after another, and nowhere else.
2. ./hello. This folder isn't on the PATH. With a slash in it, the name counts as directions.
3. No, that only changes this window. Put the line in the file your shell reads when it starts, such as ~/.zshrc on a Mac.

### Explain it back

A colleague says “I've installed Node.js but node isn't found.” Which three things do you ask them to check? What is the PATH variable?

For the AI only: Has the terminal been reopened, does which node find anything, and is the install folder in PATH? PATH is a list of folders the shell looks through in order when you type a command.

### Next

What environment variables are
