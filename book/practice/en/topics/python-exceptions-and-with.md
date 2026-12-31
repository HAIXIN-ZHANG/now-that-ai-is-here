---
name: Exceptions and with
line: The smoke alarm was noisy, so somebody took the battery out.
need: Python functions and loops, and having seen a few errors
time: 35 min
out: A program that reads a file, carries on past a bad line and says where it was
where: python-practice
checked: 2026-12-30
---
## Explanation

You’re frying a steak. There’s a bit of smoke and the alarm goes off. You flap a tea towel at it. Still going. You open the window. Still going. In the end you get up on a chair and take the battery out.

Peace. The steak’s very good. The alarm’s still up there on the ceiling, looking just as it did before.

People do this in programs too.

### Catch the kind you know

`int("three")` gives a `ValueError` and the program stops there. If you know that what’s coming in may not be a number, have your hands ready:

```python
def minutes(text):
    try:
        return int(text)
    except ValueError:
        print(f'No idea what "{text}" means. Call it 5 minutes')
        return 5


print(minutes("8"))
print(minutes("a while"))
```

It prints:

```text
8
No idea what "a while" means. Call it 5 minutes
5
```

What might go wrong goes in the `try`. After `except` you say which kind you’re catching. It’s JavaScript’s `try` and `catch` with “which kind” added. Over there you catch everything and sort it out inside. Here it’s sorted at the door.

If it isn’t the kind you know, it doesn’t get caught and carries on up. That’s a good thing.

### Taking the battery out

```python
def cook(plan):
    try:
        return plan["minuts"] * 60
    except:
        return 0


print(cook({"minutes": 8}))
```

It prints:

```text
0
```

One steak, fried for nought seconds.

It’s because `minutes` is spelt wrong. That would have been a `KeyError`, and you’d have seen it at a glance. But there’s nothing written after `except:`, so it catches every kind of error, and catches it without a sound.

When you see `except: pass`, think of an alarm with no battery in it. Either say which kind you’re catching or don’t catch it. If you really do have to catch everything, write `except Exception as error`, and at the very least write the `error` down somewhere.

### You can set it off yourself

```python
def set_timer(minutes):
    if minutes <= 0:
        raise ValueError(f"the time has to be more than 0, and this is {minutes}")
    return f"All set for {minutes} minutes"


try:
    print(set_timer(-3))
except ValueError as error:
    print("Timer not set:", error)
```

It prints:

```text
Timer not set: the time has to be more than 0, and this is -3
```

`raise` is `throw`. Be specific, and put in what you were given as well. The person reading it tomorrow is most likely you.

### Leave turning off the gas to with

Once the gas is on it has to go off again, however the steak turns out. It’s the same with files. If you’ve opened one it has to be closed, even if something went wrong in between.

```python
from pathlib import Path

with open("menu.txt", "w", encoding="utf-8") as menu:
    menu.write("steak\ncrème brûlée\n")

print(menu.closed)
print(Path("menu.txt").read_text(encoding="utf-8").splitlines())
```

It prints:

```text
True
['steak', 'crème brûlée']
```

Whether the indented part under `with` gets to the end or blows up halfway, the file is closed on the way out. You don’t have to remember, so you can’t forget. Later on, with databases and network requests, you’ll often see the same shape.

Put `encoding="utf-8"` in while you’re at it. Some Windows computers use a different encoding unless you say otherwise, and then the crème brûlée comes back with some very odd letters in it.

When the alarm goes off it often really is only the steak. Put the battery back all the same. It can’t tell a steak from anything else.

## Topic · Exceptions and with

### Before we start

1. Have you written `try … catch` in JavaScript? What do you usually put in the `catch`?
2. Are you on Mac or Windows?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code. Make a new file, `signups.csv`. Line 3 is broken on purpose. Don't leave an empty line at the end:

```text
Lin,English,2
May,Coding,1
Joe,English,two
Priya,Maths,3
```

Then make `count.py`. If you already have one with that name, choose another:

```python
file = open("signups.csv", encoding="utf-8")
total = 0
for line in file:
    name, course, people = line.strip().split(",")
    total += int(people)
file.close()

print(total, "people in all")
```

Run it with `python3 count.py` on a Mac and `python count.py` on Windows.

### Quick checks

1. (Step 1) What's bad about an `except:` with nothing after it?
2. (Step 2) Something goes wrong inside `with open(…)`. Has the file been closed?
3. (Step 3) You've noticed yourself that something isn't right. Which word do you use to report it?

### Goals

- Catch only the errors you know, and let the rest come out.
- Open a file using `with` and not have to remember to close it.
- Use `raise` to say clearly what's wrong.

### Leave out

Defining a kind of exception of your own, the finer points of `finally` and `else`, writing your own `with`, and logging.

### References

<https://docs.python.org/3/tutorial/errors.html>
<https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files>
<https://docs.python.org/3/library/exceptions.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it and make sense of the error. Have it skip the broken line, say which line it was and what was on it, and count the rest as usual | It prints “Can't read line 3: Joe,English,two” and ends with 6 people |
| 2 | Change to `with`. Then get the filename wrong on purpose, and say something a person can understand, but only when there's no such file | With the wrong name it prints “Couldn't find the list” and no long red text. Put it right and it's 6 people again |
| 3 | Treat a `people` of 0 or less as broken too, and report it yourself with `raise`. Add a last line to the list to try it, `Omar,English,-1` | It gives the reason for line 5 as well, and still ends with 6 people. Misspell `total` in one place on purpose and you get an error. It isn't quietly swallowed |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me read the last line of the error. It has the word it couldn't make sense of. The essential point: put only the line or two that might go wrong in the `try`, and write `ValueError` after `except`. Hints in order: `for number, line in enumerate(file, start=1):`. Put the `try` inside the loop, so one bad line only affects itself. Print inside `except ValueError:`, and that's all it needs, since the loop goes on to the next line by itself. A line with a part missing is a `ValueError` too, when it's taken apart, so that gets caught as well.

Ask before moving on: What if you put the `try` outside the whole loop?

Listen for: At line 3 it's out. Priya never gets counted and you end up with 3 people.

**Step 2**

Give the request and not the syntax. The essential point: when the indented part under `with` ends the file is closed, error or not. Hints in order: `with open(…) as file:`, and indent everything that follows. A missing file reports `FileNotFoundError`. This `try` goes round the outside of the `with`.

Ask before moving on: Does the line that prints the final number go inside the `try` or outside? If the file wasn't found, should it print “0 people in all”?

Listen for: It shouldn't. Not finding the list and finding nobody on it are two different things. Put it inside, or finish early if there's no file.

**Step 3**

Hints in order: once it's a number, `if people < 1: raise ValueError("it has to be at least 1 person")`. It's in the same `try`, so the same `except` catches it. Use `except ValueError as error:` and print the `error` too. For the last part, change the `total` in `total += …` to `totl`, run it, see the `NameError` and change it back. If nothing happens at all, see whether I've written `except:` or `except Exception:`.

Ask before moving on: To be on the safe side, you change `except ValueError` to `except Exception`. Is it safer?

Listen for: No. A name you misspelt yourself would be skipped as “a broken line” too. You'd end up with 0 people and no idea why.

### Quick check answers (for the AI only)

1. It swallows every error, even your own spelling mistakes.
2. Yes.
3. `raise`.

### Common mistakes (for the AI only)

- Names with accents come out garbled, or there's a `UnicodeDecodeError`. Either `encoding="utf-8"` is missing or the file was saved in another encoding.
- Opening an existing file with `"w"`, which empties it at once. To add to the end use `"a"`. To read, leave it out.
- Writing `raise "that's wrong"`. You can't raise a string. It has to be an exception.
- Wrapping dozens of lines in one `try`. You catch it and still don't know which line it was.

### Explain it back

There's an `except: pass` in the code, and whoever wrote it says it makes things more stable. What do you say? Why use `with` to open a file?

For the AI only: It isn't more stable. It breaks without telling anyone. Catch only what you expect and know how to handle, and let the rest be reported, or at least write it down. `with` closes the file when the block ends, even if something goes wrong inside, so you don't have to remember.

### Next

Type hints: writing on the outside of the box what's in it.
