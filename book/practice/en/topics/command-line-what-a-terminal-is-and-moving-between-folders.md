---
name: The terminal, and finding your way around folders
line: No folder icons. Where are you?
need: No experience needed
time: 20 min
out: A course-signup folder for your enrolment page
where: course-signup
checked: 2026-12-24
---
## Explanation

You have two folders called Photos. One lives on the desktop, the other on a portable drive. If someone asked you to put tonight’s pictures in Photos, you’d probably ask which one.

The terminal has very little curiosity about these things. Ask to go into `photos` and it’ll look right where you are. If there happens to be a folder by that name here too, in you go. No questions asked.

### Who typed the dollar sign?

On a Mac, press Command and Space and look for Terminal. On Windows with [Git for Windows](https://git-scm.com/install/windows) installed, look for Git Bash in Start. The commands below work in either. On a managed machine, ask your administrator about any missing software.

The window is a terminal. A program inside it, the shell, reads what you type. It writes a little invitation called a prompt, often ending in `%` or `$`, and waits. Here a dollar sign marks your turn. **Type what comes after it**, then press Enter. The other lines are the computer talking back.

Some prompts tell you which folder you’re in. Others give you just the tail end of its address. Ask for the whole thing with `pwd`. That address is called a path. A slash separates each folder from the next.

### Somewhere to keep the tickets

Our film club needs a place to keep its tickets. Go back to your own home folder first. Make a folder called `practice` there and step inside. From now on, this is where you can try things out.

```text
$ cd ~
$ mkdir practice
$ cd practice
```

Give `mkdir` the name you want to make and `cd` the place you want to go. A space separates the command from the name. The `~` is short for your home folder. Three lines and not a word in reply. That means it worked. The terminal speaks up when it has a complaint.

If it does, read the last few words. `File exists` means the name is taken, so try `ls practice` to see what’s in there. `No such file or directory` means there’s nothing by that name right here. Check your spelling, then check where you’re standing.

Now make a folder for the club, go in and make one for the tickets.

```text
$ mkdir "Film Club"
$ cd "Film Club"
$ mkdir tickets
$ ls
tickets
```

The club rather inconveniently has a space in its own name. The straight quotes keep those two words together so the shell doesn’t make two folders. The quotes stay off the sign.

The last line is the listing from `ls`. You can see `tickets`. With a mouse, this is the point where you’d double-click it. Carry on in the same window.

```text
$ cd tickets
$ pwd
/Users/lin/practice/Film Club/tickets
$ cd ..
$ ls
tickets
```

The first part says whose computer this is. Yours will have your own user name, and in Git Bash it starts with `/c/Users/`. Read the end. The folder that was sitting in front of you a moment ago is now the place you’re standing in. Go up a level and there’s the ticket folder in front of you again.

### Each window takes its own walk

Leave that window open and start another. Try `pwd` in both. Even if the lines match at first, you can change folders in one window and leave the other exactly where it was.

Tomorrow you might find yourself staring at a file in your editor while a terminal insists it doesn’t exist. Before you make another copy, look at the folder in the editor and the path in the window that complained. One of them may still be at the club. The other has gone home.

## Topic · The terminal, and finding your way around folders

### Before we start

Mac or Windows? Is it your own machine or managed by work or school? Have you typed commands before?

### Starting code

Nothing to prepare. We'll start with an empty terminal.

### Quick checks

1. (Step 1) ls shows none of the files you expected. How do you find out whether you're in the right folder?
2. (Step 2) You're in practice/Film Club/tickets and you want to be in practice. What do you type?
3. (Step 3) You type mkdir photos and then mkdir june. Is june inside photos?

### Goals

- Open a terminal and identify the current folder.
- Move in and out of a folder without a mouse.
- Make a folder.

### Leave out

Installing other tools, path theory, scripts and deleting files.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line>
<https://git-scm.com/install/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open a terminal and find your bearings | Show the end of the path printed by `pwd` and explain it |
| 2 | Visit a folder and come back | Compare the two paths, inside and back outside |
| 3 | Make course-signup in your home folder and enter it | The path ends in course-signup |

### Tutor notes and answer key (for the AI only)

**Step 1**

The terminal is the window. The shell inside takes your commands. On a Mac, Command–Space and Terminal. On Windows, Git Bash. Try `pwd` (print working directory). Leave out the $ or % prompt. Hide personal parts of paths.

Ask before moving on: Where will a fresh terminal start? Predict, then try.

Listen for: Often home, but settings and how you open it matter. Check with `pwd`.

**Step 2**

Use `ls` to choose a folder, `cd name` to enter and Tab to complete a name with spaces. Check spelling, case and the space after cd. Respect access prompts. Lost? Try `cd ~`.

Ask before moving on: What do the dots in `cd ..` mean?

Listen for: The parent folder.

**Step 3**

Start with `cd ~` and check. Try `mkdir course-signup`. If it exists inspect it first, never delete it. Making a folder doesn't move you into it.

Ask before moving on: How will you get back tomorrow?

Listen for: `cd ~/course-signup`, then `pwd`.

### Quick check answers (for the AI only)

1. Type pwd. It gives the whole address of the folder you're in.
2. cd .. twice, or cd ../.. once.
3. No, they're side by side. mkdir doesn't take you in. You need cd photos in between.

### Explain it back

Why does the same ls show different things? What does cd do?

For the AI only: ls lists the current folder. cd changes which one that is.

### Next

Install VS Code, Git and Node.js
