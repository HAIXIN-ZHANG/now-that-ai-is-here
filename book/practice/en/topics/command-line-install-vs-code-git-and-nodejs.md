---
name: Install VS Code, Git and Node.js
line: You’ve just installed it. The terminal has never heard of it.
need: Move between folders in a terminal
time: 30 min, plus downloads
out: An editor, version control and a working JavaScript runtime
where: course-signup
checked: 2026-12-24
---
## Explanation

The film club has changed its opening time. You can see seven on the screen. The program is quite adamant the doors open at six.

That’s encouraging. At least the program runs.

### Take attendance

Get VS Code from the [official site](https://code.visualstudio.com/download), install it and open it. Choose File → Open Folder and pick a practice folder you made. Its files appear on the left. Choose [Terminal → New Terminal](https://code.visualstudio.com/docs/terminal/basics). It may ask whether you trust the folder. Everything in there is yours, so say yes. The terminal won’t open otherwise. On Windows you can pick Git Bash from the terminal dropdown to keep using the same shell. Check the location with `pwd`.

Make a file on the left, type a few words, save it, close it and open it again. If the words are there, the editor has done its part. Call the other two by name.

```text
$ git --version
git version 2.56.1
$ node -v
v24.14.1
```

Those are the two replies from a run in December 2026. Your numbers can differ. [Git](https://git-scm.com/install/) will keep the versions of your files you choose to record. [Node.js](https://nodejs.org/en/download) runs JavaScript outside the browser.

Install whichever you’re missing, always from the official site, and accept the default options. On a Mac without Git, your first `git --version` brings up a window offering to install the command line developer tools. Git comes with them. Click Install and give it time. On Windows, if you can open Git Bash you already have Git. For Node.js, pick the long-term support release marked LTS.

If the shell says `command not found`, it hasn’t even found the program. It looks for programs in a list of places called `PATH`. An installer can update that list while an editor that’s been open all day still has the old one. Even a new terminal inside that editor can inherit the old list. Save your work, quit VS Code completely and try again after opening it.

### Who said six?

Pick an unused name on the left, say `doors.js`. Type this line into the file and save it.

```js
console.log('Doors open at six.');
```

It prints:

```text
Doors open at six.
```

How do you get it to print? Type `node doors.js` in that terminal. The first word names the program. The second tells it which file to read. If you get `Cannot find module` followed by the path to that very file, read the whole path. Look out for a little extra `.txt` at the end. By the time you get this message, Node has turned up.

Change `six` to `seven`. Check Auto Save in the File menu. If it’s off, leave the change on screen for a moment. In the terminal press the up arrow to bring back the last command and press Enter. Now save the file and run it again.

```text
$ node doors.js
Doors open at six.
$ node doors.js
Doors open at seven.
```

The commands match down to the last space. What changed was the file Node opened each time. With Auto Save on, you might get seven on the first try.

## Topic · Install VS Code, Git and Node.js

### Before we start

Which system are you using? Can you install software there? Which of these three tools do you already have?

### Starting code

Reuse my own course-signup folder. I'll run this only if I don't have one.

```bash
cd ~ &&
mkdir course-signup &&
cd course-signup
```

### Quick checks

1. (Step 1) Where does a terminal opened in VS Code normally start?
2. (Step 3) You've just installed Node.js. A new terminal finds node and the old one doesn't. Do you install it again?
3. (Step 4) What would you check first if node couldn't find check.js?

### Goals

- Open a folder and its terminal in VS Code.
- Check that all three tools are installed.
- Run a JavaScript file with Node.js.

### Leave out

Extensions, Git commands beyond checking the version and JavaScript syntax.

### References

<https://code.visualstudio.com/docs/terminal/basics>
<https://git-scm.com/install/>
<https://nodejs.org/en/download>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open course-signup in VS Code and start a terminal | The path printed by `pwd` ends in course-signup |
| 2 | Check for Git and install only if missing | Show the version number |
| 3 | Install the LTS release of Node.js from the official site | Show `node -v` |
| 4 | Run a tiny file and remove only that test file | Show the message, then verify the test file is gone |

### Tutor notes and answer key (for the AI only)

**Step 1**

Use the official download if needed. File → Open Folder, then Terminal → New Terminal. If VS Code asks about trust, a folder I made myself is safe to trust. The terminal stays blocked otherwise. On Windows choose Git Bash as the default profile and open a fresh terminal.

Ask before moving on: Should Explorer and ls show the same files?

Listen for: Usually the same folder, but check the path and hidden files.

**Step 2**

Try `git --version`. Git Bash includes Git. A Mac might offer Command Line Tools. Explain the installation and wait for permission.

Ask before moving on: Is Git the same thing as GitHub?

Listen for: Git keeps history on your machine. GitHub can host a copy.

**Step 3**

Use the installer defaults. Open a fresh terminal. If necessary restart VS Code and ask for the full error.

Ask before moving on: Why might yesterday's terminal not find node?

Listen for: An existing process can still have the old search path.

**Step 4**

Choose a new name if check.js exists. Save `console.log('Ready');` in check.js and run `node check.js` from its folder. Check the exact name before removing only the file just created.

Ask before moving on: With Auto Save off, edit the message without saving. Which one runs?

Listen for: The last saved one. Check Auto Save before trying.

### Quick check answers (for the AI only)

1. In the folder that's open in VS Code.
2. No. The old window still has the old list of places to look. Close it, and if it's inside VS Code, quit VS Code and open it again.
3. Which folder you're in, with pwd. Then whether the file's there, with ls, and whether the name's exactly right.

### Explain it back

What does each tool do? How does Node.js differ from an editor?

For the AI only: VS Code edits files, Git tracks changes and Node runs JavaScript outside the browser.

### Next

The bones of a page, and tags that mean something
