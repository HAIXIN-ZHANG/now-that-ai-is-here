---
name: Install Python and run your first file
line: You’ve bought a new pot. Boil some water in it first.
need: Open a terminal, and make a new file in VS Code
time: 25 min
out: A Python that runs, and an error message you’ve read and understood
where: python-practice
checked: 2026-12-30
---
## Explanation

Nobody buys a new pot and starts with the bouillabaisse. You boil some water. Does it leak? Does it sit flat on the stove? How hot does the handle get?

A new language is the same. It doesn’t matter what’s in the first file. What you want to know is that you wrote it and it really ran.

### A program that reads a file

If you know JavaScript, you’ve seen this before. `node hello.js` asks Node to read the file from the first line to the last. Python does it too. It’s just somebody else reading:

```python
pot = "new pot"
print("Boiling water in the", pot)
print("No leaks")
```

Save that as `water.py` and type `python3 water.py` in the terminal. It prints:

```text
Boiling water in the new pot
No leaks
```

`print` is `console.log`. Put a comma between two things and it leaves a space between them for you. There’s no `const` or `let` in front of the variable and no semicolon at the end of the line.

### You may already have one

Type `python3` on a Mac and there’s a good chance something answers. Apple put that one there for its own developer tools. It’s usually on the old side, and it’s not all there. Don’t delete it and don’t install things into it. Get one of your own from [the official site](https://www.python.org/downloads/).

The name’s a bit of a muddle too. On a Mac you type `python3`. On Windows it’s `python`. If you’re following something you found online and it says `command not found`, try the other name first.

For the version, the first two numbers are the ones that count. If it says `3.15.2`, read `3.15`. The little number at the end is repairs. At the moment everything from 3.11 up is still being looked after. If you’re installing it fresh, take the newest.

### Down the three arrows

Type `python3` and forget to add the filename, and this is what you’re looking at:

```text
>>>
```

It’s the other way to use Python. You say a line and it answers a line, like the Console in a browser. It’s handy for trying something small.

The trouble is that people who are new to it often don’t notice they’ve walked in. They carry on and type `python3 water.py` in there, and back comes a `SyntaxError`. Nothing’s wrong with the command. It was said in the wrong room. That one’s for the terminal, not for Python. Type `quit()` to get out, then type it again.

### Read an error from the last line up

Leave a letter out of `pot`:

```python
pot = "new pot"
print("Boiling water in the", pt)
```

The last line it gives you is:

```text
NameError: name 'pt' is not defined. Did you mean: 'pot'?
```

The first part is what kind of error it is, and the rest is what happened. This time it’s even done the guessing for you. Look up a little and you’ll find which file and which line.

When you’re faced with a great slab of red, read the last line first, then look for your own filename. Most of the rest will be somebody else’s files.

You don’t usually drink the first lot of water. Tip it out, dry the pot, and it’s yours.

## Topic · Install Python and run your first file

### Before we start

1. Are you on Mac or Windows? Is the computer yours or your employer's?
2. Have you written any JavaScript? Have you ever run `node filename` in a terminal?

### Starting code

Don't install anything yet. See whether it's there. On a Mac type `python3 --version`, on Windows `python --version`. If it says 3.11 or above, skip the installing. If there's nothing, or it's too old, have me install it myself from the official site. On a work computer I should ask whether I'm allowed to first.

- Mac: open [the official downloads page](https://www.python.org/downloads/), get the latest stable release and double-click it to install.
- Windows: from the same page get the Python install manager, or install it from the Microsoft Store. They're the same thing. Then type `py install 3.15`.

Close the terminal afterwards, open it again and check the version once more.

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make a new file, `hello.py`:

```python
seats = 8
print("Coding on Saturday morning,", seats, "places left")
```

To run it, use `python3 hello.py` on a Mac and `python hello.py` on Windows. It's the same from here on, so use the one for your computer.

### Quick checks

1. (Step 2) You're looking at `>>>` and you type `python3 hello.py`. What happens?
2. (Step 3) There's a long error on the screen. Which line do you read first?

### Goals

- Install Python and say which version you're using.
- Write a file, run it, change it and run it again.
- Find the line and the kind of error in an error message.

### Leave out

Installing other people's packages and virtual environments, which are the next topic. The run button and breakpoints in VS Code.

### References

<https://docs.python.org/3/using/windows.html>
<https://docs.python.org/3/using/mac.html>
<https://docs.python.org/3/tutorial/interpreter.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Check the version and run `hello.py`. Change the 8 to a 3 and add a line that prints something you'd like to sign up for | The version is 3.11 or above. Run it again and both lines are the new ones |
| 2 | Type only `python3` (`python` on Windows), get into `>>>`, work out `12 * 8` and get out again | You can tell whether you're in the terminal or in `>>>`. Once you're out, `hello.py` still runs |
| 3 | Break it on purpose three times: a letter missing from a name, a missing quote mark, a missing bracket. Read the last line first each time, then fix it | All three times you can say which line and which kind. The misspelt name is a `NameError` and the other two are `SyntaxError` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess first whether there'll be a space between the things in `print`. The essentials: it only counts once it's saved, and the terminal has to be standing in `python-practice`. If it says `can't open file` or `No such file or directory`, the terminal isn't in that folder or the filename is wrong. Take a look with `ls`.

Ask before moving on: What do `node hello.js` and `python3 hello.py` have in common?

Listen for: Both ask a program to read a file, and it does it line by line from the top.

**Step 2**

The terminal listens for commands and `>>>` listens for Python. The same words said in the wrong place mean nothing. Hints in order: in `>>>` you can leave out `print` and it still shows you the result. To get out, type `quit()`.

Ask before moving on: If you write something in `>>>` and close it, is it still there?

Listen for: No. Anything you want to keep goes in a file.

**Step 3**

Break one thing at a time. Read it, fix it, run it, then break the next. The essential point: with a `SyntaxError` the whole file couldn't be read, so not one line runs. A `NameError` is only found when it gets to that line, and the lines above have already run. Hints in order: in the last line, the kind is in front of the colon. Look up for the number after `line`. With the bracket missing it says `was never closed` and points at the one that's still open.

Ask before moving on: You misspelt the name on line 2. Did line 1 run?

Listen for: Yes. It's with the missing quote mark that nothing ran at all.

### Quick check answers (for the AI only)

1. A `SyntaxError`. That's a command for the terminal, so get out with `quit()` first.
2. The last one. Then look up for your own file and the line number.

### Common mistakes (for the AI only)

- Typing `python` on a Mac and being told there's no such thing. Use `python3`.
- Installing it and still seeing the old version. The terminal hasn't been reopened.
- Pasting curly quotes from a document, which gives `invalid character`. Type straight ones.
- The file got saved as `hello.py.txt`. Look at the full name in VS Code.

### Explain it back

A friend says, “I installed Python, typed the filename and it says SyntaxError.” What do you ask them to look at first? How do you read a Python error message?

For the AI only: See whether they're looking at `>>>`. If so, get out with `quit()` and type it in the terminal. If not, read the last line. It says what kind of error it is. Then look up for your own filename and the line number.

### Next

Virtual environments, and installing packages with uv. If you'd rather write a bit more first, do “Variables, strings and indentation” and come back.
