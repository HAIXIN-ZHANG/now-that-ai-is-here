---
name: Type hints
line: The label says it wants a number. Hand it some text and it does the sum anyway.
need: Python functions, and having used lists, dictionaries and uv
time: 40 min
out: A few functions that say what they take and what they give, and a checker that finds the mistakes for you
where: python-practice
checked: 2026-12-30
---
## Explanation

On moving day every box has something on it in thick marker. KITCHEN, FRAGILE. BOOKS, HEAVY.

It’s a great comfort to whoever did the writing. The box itself can’t read. Sit down on FRAGILE and it won’t say ouch. You could have a box of dumbbells that says PILLOWS. Whether the words do any good depends on whether the person carrying it reads them.

Type hints in Python are the words on the outside of the box.

### Does it behave once you’ve written it down?

Here’s a function that works out how much a load weighs. How many boxes and how many kilos in each, both marked as whole numbers:

```python
def total_weight(boxes: int, kg: int) -> int:
    return boxes * kg


print(total_weight(12, 3))
print(total_weight("12", 3))
```

It prints:

```text
36
121212
```

The `int` after the colon says this parameter wants a whole number. What’s after the arrow, `->`, says a whole number comes back. The second time we handed it some text. It didn’t stop us and it didn’t say a word. In Python, text times 3 is the same text three times over, so the van’s now carrying a hundred and twenty-one tonnes.

It goes against the grain, but this is the thing to remember first. When Python runs, it doesn’t check anybody against the hints. It puts the words away exactly as you wrote them and that’s the end of it.

If you’ve written TypeScript this will ring a bell. Over there the types are gone too by the time it runs. The difference is what comes before. A TypeScript project usually has a check standing in front of the running. Python has no such step of its own. You have to ask somebody to come and read.

### Who reads the words

There are three kinds of reader.

The first is your editor. Type a dot and it knows what can come next. Rest the mouse on a function and you see what it wants and what it gives.

The second is a checking tool. A common one’s called mypy. It doesn’t run your code. It only compares all the words. This one says it wants a whole number, and over there somebody’s handing it text, so it reports that line. Our hundred and twenty-one tonnes wouldn’t get past it. If you have uv, `uvx mypy weight.py` gets it to come and look once, without installing it in your project.

The third matters most, and it’s other libraries. The hints don’t stop anyone, but they stay attached to the function and other code can look them up. Take the same function and change the last two lines:

```python
def total_weight(boxes: int, kg: int) -> int:
    return boxes * kg


print(total_weight.__annotations__)
```

It prints:

```text
{'boxes': <class 'int'>, 'kg': <class 'int'>, 'return': <class 'int'>}
```

That’s how FastAPI works. It reads what you wrote on the function, and when something from outside doesn’t fit, it turns it back at the door for you. The same few words become a rule once they’re in its hands. It’s FastAPI that stops people, not Python.

### There are boxes inside the box

“A list” isn’t enough. You need to say what’s in it:

- `list[int]`: a list of whole numbers.
- `dict[str, int]`: a dictionary where the names are text and the values are whole numbers.
- `str | None`: it may be text, or there may be nothing at all.

The last one’s worth the most. Give it the number of a box and ask which room it goes in:

```python
def room_of(labels: dict[str, str], box: str) -> str | None:
    return labels.get(box)


labels = {"A1": "kitchen", "A2": "study"}
print(room_of(labels, "A1"))
print(room_of(labels, "B7"))
```

It prints:

```text
kitchen
None
```

Nobody ever wrote down B7. Putting `str | None` for what comes back is like writing on the outside: may be empty, look before you lift. If somebody takes it and straight away counts the letters in it, mypy stops them there and makes them deal with `None` first. If you’d only put `str`, then it’s the person with the marker who’s wrong, and mypy tells you that you might well be handing out a `None`.

When there are only a few values to choose from, use `Literal`. `Literal["light", "heavy"]` takes those two words and nothing else. Write “very heavy” and it won’t have it.

In older code you’ll see `Optional[str]` and `List[int]`. They mean the same and that’s how it used to be written. For anything new, use the ones above.

### A little note next to the word

Sometimes “a whole number” isn’t quite enough. You’d like to say “a whole number, 25 at most”. That’s what `Annotated` is for. The type goes first, and after it you can attach whatever you like:

```python
from typing import Annotated


def lift(kg: Annotated[int, "25 at most for one person"]) -> None:
    print("Lifting", kg)


lift(40)
```

It prints:

```text
Lifting 40
```

Up went the 40 as well, because Python still isn’t reading. mypy only looks at the `int`. The note’s there for other libraries. In FastAPI you’ll put something there that it understands, and then “25 at most” really will keep out anything over. For now just get to know what it looks like. You’ll be seeing a lot of it.

And `-> None`, by the way, says this function does a job and hands nothing back.

### Written down, and no use at all

| What you see | What’s going on |
|---|---|
| It says `int`, you pass text and it runs | That’s normal. Nothing’s checked while it runs. Ask mypy or the editor to read it. |
| mypy says it’s fine and it falls over when you run it | See whether that function has any hints. If it hasn’t, mypy skips it by default, and doesn’t mention it. |
| mypy reports `dict[str]` | A dictionary needs two: what the names are and what the values are. |
| `Any` everywhere, and at last the errors have gone | `Any` means anything will do. You’ve painted over the words. |

You don’t have to label every variable either. Anyone can see that `rooms = 3` is a whole number. Start with what functions take and what they give. That’s the only side of the box other people can see.

When AI writes Python, the hints are usually all there, and very convincing they look. It wrote the words. Somebody still has to check them against what’s in the box.

## Topic · Type hints

### Before we start

1. Have you written TypeScript? Who told you when you got a type wrong there?
2. Are you on Mac or Windows? What does `uv --version` say? If it isn't there, do “Virtual environments, and installing packages with uv” first, or install uv the way that topic shows.

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make two new files. If you already have any with those names, choose others.

`hints.py`:

```python
def total_seats(seats, sessions):
    return seats * sessions


print(total_seats(10, 2))
print(total_seats("10", 2))
```

`teacher.py`:

```python
def find_teacher(teachers, course):
    return teachers.get(course)


teachers = {"English": "Ms Wong", "Maths": "Mr Doyle"}
teacher = find_teacher(teachers, "Coding")
print("Characters in the name:", len(teacher))
```

Use `uv run hints.py` to run it and `uvx mypy hints.py` to check it. `uvx` borrows a tool for the moment. The first time it downloads mypy, so give it a little while. It doesn't get installed in your project.

### Quick checks

1. (Step 1) A parameter says `int`. You pass text when it runs. Do you get an error?
2. (Step 3) A function may not find what it's looking for. How do you mark what it returns?
3. (Step 4) Only the words “Saturday” and “Sunday” will do. How do you mark that?

### Goals

- Mark what a function takes and gives, including lists, dictionaries and things that may not be there.
- Say whether hints stop anyone at runtime, and who reads them.
- Use mypy to find a place where the wrong thing was passed.

### Leave out

Writing your own generics, `Protocol`, putting mypy into automatic checks, and Pydantic, which the FastAPI list covers.

### References

<https://docs.python.org/3/library/typing.html>
<https://mypy.readthedocs.io/en/stable/getting_started.html>
<https://mypy.readthedocs.io/en/stable/kinds_of_types.html#optional-types-and-the-none-type>
<https://fastapi.tiangolo.com/python-types/>
<https://docs.astral.sh/uv/guides/tools/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess what the two lines in `hints.py` print, then run it. Mark what `total_seats` takes and gives and run it again | `20` and `1010` both before and after. You can say why the hints changed nothing |
| 2 | Check it with `uvx mypy hints.py`. Fix the place where the wrong thing was passed and check again | First one error that points at line 6 and ends in `[arg-type]`. Then `Success` |
| 3 | Run `teacher.py` and look at the error. Check it with mypy before adding hints. Add them, check again and make the change it asks for | With no hints mypy says nothing. With hints it points at `len(teacher)`. In the end it prints “No teacher yet” and mypy says `Success` |
| 4 | Write a `day.py` of your own. The function takes only “Saturday” or “Sunday” and gives back a sentence like “Open on Saturday”. Pass “Sat” on purpose and catch it with mypy | It runs without an error and mypy reports one. Fix it and both are happy |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write down both guesses before I run it. The essential point: after the colon is what it wants and after `->` is what it gives. Python doesn't check hints while it runs, and `"10" * 2` is the text twice. If I've never written one, show another example first: `def greet(name: str) -> str:`. Hints in order: what type should `seats` be? And what comes back? `def total_seats(seats: …, sessions: …) -> …:`.

Ask before moving on: If they don't stop anyone, why write them?

Listen for: For the editor, checking tools and people reading the code. Libraries like FastAPI read them too, and then really do check.

**Step 2**

mypy doesn't run the code. It only compares the words. Read it as filename, line number, `error:`, an explanation, and the kind of error in square brackets at the end. The essential point: `has incompatible type "str"; expected "int"` means text was handed over where a whole number was wanted. Hints in order: which line does it point at? Is the function wrong, or the line that calls it? Take away that pair of quote marks. If there's no error at all, see whether the hints from step 1 were saved, or only half of them were written.

Ask before moving on: To keep it quiet, could you mark `seats` as `int | str`?

Listen for: No. Counting places should only take numbers. That change would be giving the wrong thing a proper invitation.

**Step 3**

Run it first and read the last line. A `NoneType` has no length. Then ask mypy, and it says there's no problem. The essential point: in a function without hints mypy treats everything as possible and doesn't check. Once you add hints it can help. `str | None` says it may not be there. Hints in order: `teachers` is a dictionary with text for both names and values, `dict[str, str]`. What does `.get` give when it finds nothing? Put that in the return type. Once mypy points at `len(teacher)`, start with `if teacher is None:` and say “No teacher yet”, then count in the `else`.

Ask before moving on: After `if teacher is None`, why is there no complaint about `len(teacher)` in the `else`?

Listen for: mypy follows the check. By the `else`, text is the only possibility left. TypeScript narrows in the same way.

**Step 4**

Give the request and not the syntax. If I've never seen `Literal`, show another example first: `from typing import Literal`, then `size: Literal["small", "large"]`. The essential point: when there are only a few choices, write them all down. Get one letter wrong and the checker knows at once. Hints in order: mark the parameter as `Literal[…]` and the return as `str`. Use `f"Open on {day}"`. Run it first, then `uvx mypy day.py`.

Ask before moving on: If that “Sat” had come in from a web page, could mypy have stopped it?

Listen for: No. mypy only sees what's written in the code. It doesn't know what arrives from outside while it runs. For that you need a library like Pydantic, which checks at runtime.

### Quick check answers (for the AI only)

1. Not because of the hint. Whether the sum can go ahead depends on what the function does.
2. Something like `str | None`, with the `None` written in.
3. `Literal["Saturday", "Sunday"]`.

### Common mistakes (for the AI only)

- Mixing up `=` and `:`. In `seats: int = 10` the type comes first and the default after it. `seats = int` makes `int` itself the default.
- Writing `seats: 10`, which marks a value. A hint has to be a type.
- The Python extension is there in VS Code but nothing's underlined. Its type checking may be off by default. Look for `python.analysis.typeCheckingMode` in the settings. This topic uses mypy, so you can leave the setting alone.

### Explain it back

What do types in TypeScript and Python have in common once the program's running? What's different day to day? Do type hints stop a wrong value at runtime?

For the AI only: Neither checks at runtime. A TypeScript project usually goes through a check first, while in Python you ask mypy or the editor yourself. Python's hints can still be read while it runs, which is what FastAPI relies on. So the hints alone stop nothing, but a library can use them to check real input.

### Next

If you're following the Python list, “async and await” is next. If you'd like to write an API first, do “Your first endpoint, and docs for free”.
