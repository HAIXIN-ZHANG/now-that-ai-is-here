---
name: Absolute and relative paths
line: The file’s right there. The terminal says it isn’t.
need: pwd, ls and cd
time: 25 min
out: A path you can write correctly wherever you’re standing
checked: 2026-12-25
---
## Explanation

“The key’s under the second pot on the right.”

You lift the pot. Soil, one slightly put-out snail, no key. You ring your friend, who has a think. “Are you at the front door or the back?”

It was a perfectly clear note. It just forgot to mention where to start counting. One kind of path in the terminal is written the same way, and it happens to be the kind you’ll use most.

### One from the very top, one from halfway

Mark out an empty yard first, step inside and see where you’re standing.

```text
$ cd ~
$ mkdir shed && cd shed
$ pwd
/Users/lin/shed
```

If that last line ends in `shed`, you’re in. If you get `File exists`, there was already a `shed`, with who knows what inside, and you’re still standing outside it. Stop there. Choose another name and do these lines again. Use your name wherever you see `shed` from here on.

Once you’re in the right place, put some things in it.

```text
$ mkdir garden kitchen
$ echo "back door, second pot" > garden/key.txt
```

`echo` normally prints a sentence on the screen. Add `>` and it goes into the file that follows. Your note’s in place. Open it with `cat`. There are two ways to write this and both work.

```text
$ cat garden/key.txt
back door, second pot
$ cat /Users/lin/shed/garden/key.txt
back door, second pot
```

The second starts from the `/` at the very top and works its way down, floor by floor. That’s an absolute path. The first starts partway along and is a relative path. To tell them apart, look at the first character. Is it a `/`? Length has nothing to do with it. If your user name isn’t lin, go by your own `pwd`. In Git Bash it starts with `/c/Users/`, and that counts as the full address too.

A path that starts with `~` is also complete. The shell swaps it for your home folder before it goes looking. Put it in quotes and the swap doesn’t happen. `cat "~/shed/garden/key.txt"` looks for a folder whose actual name is `~`.

### The note hasn’t moved. You have

Go into the kitchen and type the same two commands again.

```text
$ cd kitchen
$ cat garden/key.txt
cat: garden/key.txt: No such file or directory
$ cat /Users/lin/shed/garden/key.txt
back door, second pot
```

With a relative path the computer does exactly one thing. It takes the place you’re standing, adds what you wrote and tries that door. This is the one it just tried.

```text
/Users/lin/shed/kitchen/garden/key.txt
```

There’s no garden in the kitchen, so it says so. It won’t peek next door and it certainly won’t search the whole computer. `No such file or directory` means that when it followed your directions, there was nothing there. The file itself is most likely fine. Don’t rush off and make another one.

### Two dots, one step back

To get from the kitchen to the garden, you have to go back out to the yard. Two dots take you up one level.

```text
$ cat ../garden/key.txt
back door, second pot
```

Read it aloud. Back to `shed`, into `garden`, pick up `key.txt`. For two levels, write `../../`. A single dot means right here, so `./key.txt` and `key.txt` find the same file.

It’s easy to get lost on a long path, so walk it in stretches. Try `ls ..` first. You can see `garden` in there, so try `ls ../garden`. The stretch where it starts complaining is the one you got wrong.

### Whose feet are we counting from?

In the terminal it’s wherever you’re standing. In other places, somebody else is doing the standing.

| Where it’s written | Where it starts |
|---|---|
| A command in the terminal | The folder you’re in now |
| `src` and `href` in a page | The folder that page is in |
| `import './tools.js'` in JavaScript | The file with that line in it |
| A program reading a file | The folder you were in when you ran it |

That last row catches everyone. Put a `find.mjs` in `kitchen`. It has two lines and one job, to read the note.

```js not-run
import { readFileSync } from 'node:fs';
console.log(readFileSync('../garden/key.txt', 'utf8'));
```

Stand in `kitchen`, type `node find.mjs` and it reads the note. Go up a level, type `node kitchen/find.mjs` and you’ll find this line in the error.

```text
Error: ENOENT: no such file or directory, open '../garden/key.txt'
```

Not a letter of the program has changed. `ENOENT` is the same complaint as before in a different accent. Join the two parts as we did earlier. You’re standing in `shed`, you go back one level and then into `garden`. You’ve walked clean out of the yard.

### Fine on your machine, lost on the next

An absolute path often has your user name in it. Put one in a project, send it to a colleague, and there’s nobody called lin on their computer. When files in a project refer to each other, use relative paths. Then you can move the whole folder anywhere and they’ll still find one another.

Here’s one that’s harder to spot. Write `Key` instead of `key` on purpose. On a Mac:

```text
$ cat garden/Key.txt
back door, second pot
```

The same folder on Linux:

```text
$ cat garden/Key.txt
cat: garden/Key.txt: No such file or directory
```

Macs and Windows don’t normally care about capitals. Linux does, and most web servers run Linux. Stick to lower case for file names and you’ll never have to think about it again.

## Topic · Absolute and relative paths

### Before we start

Have you ever met “No such file or directory”? How did you sort it out?

### Starting code

Run this somewhere new.

```bash
mkdir course-paths &&
cd course-paths &&
mkdir site notes &&
echo "Three courses: English, Maths and Coding" > notes/list.txt &&
echo "Course enrolment" > site/index.txt &&
pwd
```

### Quick checks

1. (Step 1) Which is absolute, /Users/lin/course-paths or course-paths?
2. (Step 2) You're in /Users/lin/shop/images. Which file does cat ../prices.txt open?
3. (Step 3) pages/about.html needs a picture that's in images, the folder next to pages. What goes in src?

### Goals

- Tell an absolute path from a relative one at a glance.
- Write a relative path from any folder to another file.
- When a file isn't found, check where I'm standing first.

### Leave out

Symbolic links, backslash paths on Windows and file permissions.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Dealing_with_files>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read list.txt once with each kind of path | Both print the three courses. Say which would still work from another folder |
| 2 | Go into site and read list.txt in notes from there | One command shows the three courses without leaving site |
| 3 | Predict whether four paths will be found, then try them one by one | All four results are compared with the written predictions, and any miss is explained |

### Tutor notes and answer key (for the AI only)

**Step 1**

A path is an address. An absolute one is written from the very top, like a city, street and number. A relative one starts where you stand, like “left out of the door”. On a Mac and in Git Bash, absolute paths start with `/`. Anything else counts from the folder pwd prints. If it's new, `cat file` prints what's in a file. Hints in order: from course-paths the relative path is notes/list.txt. The absolute one is what pwd printed followed by /notes/list.txt. Use double quotes if there's a space in it. A path copied from Windows as C:\Users\... becomes /c/Users/... in Git Bash.

Ask before moving on: Go back to your home folder. What will each command do there? Predict, then try.

Listen for: The absolute path still works. The relative one is not found, because it starts from the current folder.

**Step 2**

One dot is here, two dots are one level up. To get from site to notes, go up, then in. Hints in order: cd site and check with pwd. Is notes one level up? Look with `ls ..`. Join .. to the rest with a slash. If the file isn't found, have me check pwd and ls instead of making a second copy.

Ask before moving on: If site had an images folder and you were reading from in there, how many .. would you need?

Listen for: Two, ../../notes/list.txt.

**Step 3**

From inside site, write down a prediction for each before running any. The four are `cat index.txt`, `cat site/index.txt`, `cat ./index.txt` and `cat ../site/index.txt`. Hints in order: start each one from site and go piece by piece. Is there another site inside site? Does ./ change anything? The first, third and fourth are found. The second isn't. Check capitals too. They may not matter on this computer but can give a 404 online.

Ask before moving on: Pages use the same notation. How would site/about/index.html refer to site/style.css?

Listen for: ../style.css. In a page, a relative path starts from where the page is, not where the terminal is.

### Quick check answers (for the AI only)

1. /Users/lin/course-paths. It starts with a slash, so it gives the whole way from the top.
2. /Users/lin/shop/prices.txt. The two dots go up one level first.
3. ../images/cat.jpg, if that's its name. The browser starts from the folder the page is in, which is pages.

### Explain it back

Why do files in a project nearly always refer to each other with relative paths? What's the difference between an absolute and a relative path?

For the AI only: On someone else's computer the project lives elsewhere, so an absolute path breaks. A relative one travels with the project. Absolute starts at the root and works from anywhere. Relative starts from the current folder.

### Next

PATH: why a command isn't found
