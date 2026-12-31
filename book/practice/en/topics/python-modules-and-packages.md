---
name: Modules and packages
line: A second Sam joined the company, and the mail started going astray.
need: Python functions, and having used import in JavaScript
time: 35 min
out: A small program split over a few files that you can borrow from anywhere
where: python-practice
checked: 2026-12-30
---
## Explanation

There used to be one Sam at the company, in accounts. Then sales got a Sam as well. Ever since, invoices have been turning up on the sales desk, and a box of chocolates from a very happy customer went to accounts.

Nobody used the wrong name. It’s just that when you call out “Sam”, the one who’s closer looks up first.

That’s how Python finds files, too.

### Borrowing something

The standard library comes with Python. There’s nothing more to install, so help yourself:

```python
import math
from datetime import date

print(math.ceil(7 / 2))
print(date(2030, 1, 31).year)
```

It prints:

```text
4
2030
```

`import math` brings over the whole cupboard, and when you use something you say which cupboard it’s from: `math.ceil`. `from datetime import date` takes out one thing and you call it by its own name.

You borrow from your own files in the same way. If there’s a `prices.py` next to yours with a function called `with_gst` in it, write `from prices import with_gst`. No `./` and no `.py`. The other side doesn’t need `export` either. Any name at the outer level of the file can be borrowed.

### When you borrow it, it runs from the top

At the bottom of `prices.py` you’ve left a `print` from when you were trying it out. The first time another file borrows from it, out comes that line.

That’s because `import` runs the file from its first line to its last, and only then hands you the names. Borrow from it a second time and it doesn’t run again. You get what it made the first time.

If there’s something you only want done when someone runs this file directly, fence it off with this line:

```python
def with_gst(price):
    return round(price * 1.1, 2)


if __name__ == "__main__":
    print("Trying it out:", with_gst(100))
```

It prints:

```text
Trying it out: 110.0
```

`__name__` is a name badge Python writes for every file. The one you run directly has `__main__` on its badge. One that’s been borrowed has its own filename. It’s a peculiar-looking line and it’s in Python files all over the world. It’s enough to know it when you see it.

### Two Sams

You’re trying out random numbers, so naturally you call the file `random.py`. In it you write:

`import random`

`print(random.randint(1, 6))`

You run it, and it says there’s no `randint` in `random`.

You were calling the one in the standard library. The one who looked up was you. Python looks in the folder in front of it first, then in the standard library, then among the packages you’ve installed. Your file’s closer, so yours is the one it uses.

The worst of it is that it may not go wrong that day. There’s an `email.py` lying about in the folder, or a `calendar.py`. One day you install a package, the package calls for the standard one, and it’s you who comes. The error turns up in somebody else’s file.

All you have to do is pick a name the standard library isn’t using. `dice.py`, `my_random.py`. When you know something’s there and it says it isn’t, see first whether you’ve got a file with the same name.

### A folder is a package

When there are a lot of files, put them in a folder and it’s called a package. An empty `__init__.py` inside says that these all belong together. When you borrow, a dot stands in for the slash: `from shop.prices import with_gst`.

Where does it start looking for `shop`? From wherever the file you ran is. So run things from outside `shop`, and don’t climb in and run one of the files on its own. If you really do want to run one, stay outside and type `python3 -m shop.prices`. `-m` finds it by its name in the package.

The two of them have sorted it out since. One’s Sam and the other’s Samuel. The people doing the calling are the same ones as before.

## Topic · Modules and packages

### Before we start

1. In JavaScript, which two lines do you need to use a function from another file?
2. Are you on Mac or Windows?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code, make a folder called `school` and make two files inside it.

`school/fees.py`:

```python
def fee(courses, price=120):
    return courses * price


print("Trying it out:", fee(3))
```

`school/random.py`:

```python
import random

print("And the winner is:", random.choice(["Lin", "May", "Joe"]))
```

To run them, go inside first with `cd school`, then type `python3 random.py` (`python random.py` on Windows).

### Quick checks

1. (Step 1) Your own file is called `random.py` and says `import random`. Who do you get?
2. (Step 2) Another file borrows from `fees.py`. Does the `print` at the bottom run?
3. (Step 3) For `from school.fees import fee` to work, which folder do you run it from?

### Goals

- Borrow things from the standard library and from your own files.
- Use `if __name__ == "__main__"` to separate being run from being borrowed.
- When something can't be found, or the wrong one is, know to check the name and where you're standing.

### Leave out

Publishing your own package, relative imports (`from . import`), circular imports (in “Split an app into files” in the FastAPI list), and installing other people's packages (in “Virtual environments, and installing packages with uv”).

### References

<https://docs.python.org/3/tutorial/modules.html>
<https://docs.python.org/3/library/__main__.html>
<https://docs.python.org/3/library/sys_path_init.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `random.py` and make sense of the error. Give it another name so it can pick somebody | You can say why it told you there's no `choice`. With the new name it prints one of the three |
| 2 | In `school` make `bill.py`, borrow `fee` and work out what 5 courses cost. Stop “Trying it out” from coming along | `bill.py` prints one line, `600`. Run `fees.py` directly and “Trying it out” is still there |
| 3 | Go back to `python-practice`, make `front_desk.py` and borrow the same `fee`. Then, from outside, run the `fees.py` that's in `school` | `front_desk.py` prints `240`, for 2 courses. `fees` also runs from outside with `-m` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me read the last line first. It may give the reason itself. The essential point: it looks in the folder in front of it before the standard library. What it borrowed was itself, halfway through running, with no `choice` in it yet. Hints in order: the filename is the same as one in the standard library. Change it to `draw.py`. Rename it in VS Code, there's no need to delete anything.

Ask before moving on: A colleague's code says `module 'json' has no attribute 'loads'`. Where do you look first?

Listen for: Whether there's a `json.py` in their folder.

**Step 2**

The essential point: borrow from a file and it runs from the top. Hints in order: `from fees import fee`. Both files are in the same folder, so there's no folder name. Indent that `print` under `if __name__ == "__main__":`, with two underscores on each side.

Ask before moving on: Two files both borrow from `fees`. How many times does it run?

Listen for: Once. The second one gets what the first run made.

**Step 3**

Have me guess whether `from fees import fee` still works from outside. The essential point: it starts looking from where the file you ran is. From outside you write `from school.fees import fee`. Hints in order: put an empty `__init__.py` in `school`. To run one from outside, `python3 -m school.fees`, with a dot and no `.py`. It may run without `__init__.py` too. Putting it in tells people and tools that this is a package. `bill.py` says `from fees import fee`, so borrowing `bill` from outside won't find it. Have me say why. There's no need to change it.

Ask before moving on: `python3 school/fees.py` works as well. So what's different about `-m`?

Listen for: The first starts looking inside `school`, the second from where you're standing now. If the file inside says `from school.…`, the first won't find it.

### Quick check answers (for the AI only)

1. Yourself, not the standard one.
2. Yes, unless it's fenced off with `if __name__ == "__main__"`.
3. The one outside `school`.

### Common mistakes (for the AI only)

- `import fees.py`. With the `.py` on the end it says `'fees' is not a package`.
- A hyphen in the filename. You can't borrow from `my-fees.py`. Use an underscore.
- `from fees import *`. After that nobody can say where a name came from.
- Changing a file and doing `import` again in `>>>`. It's still the old one. Leave and open it again.

### Explain it back

Somebody new asks, “What's this `if __name__ == "__main__"` for? Can I delete it?” What do you say? Python says a standard module has no such function. What do you check first?

For the AI only: It's for things done only when this file is run directly, and not when another file borrows from it. Delete it and those lines run every time. For the second, check whether there's a file with the same name in your folder. Python looks there first, so your own random.py hides the real one.

### Next

Exceptions and with: something's gone wrong, so who catches it?
