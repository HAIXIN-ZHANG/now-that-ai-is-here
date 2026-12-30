---
name: What JavaScript developers get wrong first
line: No error, and not right either. You were writing in the other language.
need: JavaScript, and a little practice with Python lists, dictionaries and functions
time: 40 min
out: Three bits of Python put right, and a function you’ve translated yourself
where: python-practice
checked: 2026-12-30
---
## Explanation

You’re having dinner with your partner’s family in Seville. You’ve knocked over the gazpacho. You’ve been learning Spanish for a year, so you tell the whole table how embarrassed you are. You say you’re *embarazada*.

There’s a short silence. Then somebody’s grandmother moves your wine out of reach.

It means pregnant.

People who know JavaScript end up at this table when they write Python. The two languages have a lot of words that look alike. There’s `if`, there are lists, there are functions, and you can bring things across, change a bit here and there, and they run. You can go wrong in two ways. Either nobody’s ever heard the word, and they stop you and ask. Or it’s a perfectly good word that means something else, and the whole table nods. We’ll start with the nodding.

### Empty counts for nothing in Python

A holiday flat has a sheet for every checkout, with anything broken written in a list. This lot have been careful and the list’s empty:

```python
damage = []
if damage:
    print("Something's broken")
else:
    print("Nothing broken")
```

It prints:

```text
Nothing broken
```

With the same `if (damage)`, JavaScript would take the upper branch, because an empty array is truthy. Python’s rule is that an empty list, an empty dictionary, empty text, `0` and `None` all count as false in an `if`.

It’s a comfortable rule until you need to tell “nothing” from “nought”:

```python
for gas in [40, 0, None]:
    print(gas, "not filled in" if not gas else "filled in")
```

It prints:

```text
40 filled in
0 not filled in
None not filled in
```

Whoever wrote the middle one did fill it in. They filled in 0, because the gas bottle’s empty. According to the sheet they didn’t bother. If your question is whether there’s a value there at all, ask that: `if gas is None`. `None` is more or less `null` and `undefined` rolled into one.

While you’re here, have a look at `A if condition else B`. It’s `condition ? A : B` with the condition sandwiched in the middle.

### There’s nothing there, and it won’t give you undefined

Read a property that doesn’t exist and JavaScript hands you an `undefined`. You walk on with it and trip over a long way down the road. Python stops where it is.

Say a flat is `flat = {"door": "3B"}`. Ask for `flat["wifi"]` and you get `KeyError: 'wifi'`. `flat.wifi` won’t do either. You get things out of a dictionary with square brackets, not with a dot.

If it really may not be there, use `flat.get("wifi")`, which gives `None` when it isn’t. `flat.get("wifi", "ask downstairs")` gives you the second thing instead. If it ought to be there, stick to the square brackets and let it stop. When a sheet has no door number on it, you want to know sooner and not later.

Lists are the same. Go past the end and it’s an `IndexError`. There’s one exception, and it’s another word that means something else here:

```python
stops = ["airport", "hotel", "beach"]
print(stops[-1])
```

It prints:

```text
beach
```

Negative numbers count from the back, and `-1` is the last one. In JavaScript that would be `undefined`. So if you get a position wrong and it comes out as -1, Python doesn’t report an error. It hands you the last one, very politely.

### The same, but which kind of same?

Two packing lists. They say exactly the same thing, on two pieces of paper:

```python
mine = ["towel", "sunscreen"]
yours = ["towel", "sunscreen"]
print(mine == yours)
print(mine is yours)
```

It prints:

```text
True
False
```

Python’s `==` compares what’s on them. `is` asks whether they’re the same piece of paper. When JavaScript puts `===` between two arrays, it’s asking the second one. There’s no `===` in Python. `is` looks like the stricter of the two, so people take it on as a replacement, and that’s how they come to say it at dinner. Use `==` for everything and keep `is` for `None`.

### Some jobs get done and nothing’s handed back

Put a few trips in order, shortest first:

```python
trips = [900, 15000, 82]
result = trips.sort()
print(result)
print(trips)
```

It prints:

```text
None
[82, 900, 15000]
```

The work’s been done. `trips` is in order. But `sort()` didn’t hand anything back. JavaScript’s `sort` passes you the array again, so people get used to writing `x = x.sort()`. In Python that line swaps your whole list for `None`. If you want a new one, use `sorted(trips)`. It hands back a sorted list and leaves the old one as it was.

There’s something to be said for it, mind you. Left to itself JavaScript sorts numbers as text, and 15000 goes in front of 82. Python goes by size without being told how to compare.

Division has a little surprise as well:

```python
print(9 / 2, 8 / 2, 9 // 2)
```

It prints:

```text
4.5 4.0 4
```

What comes out of `/` always has a decimal point, even when it divides exactly. For a whole number use two slashes. It rounds down.

### The ones where somebody stops you

| What your hands type | What it says | Use this |
|---|---|---|
| `"Left: " + 3` | `TypeError`, text and numbers don’t add up | `f"Left: {3}"` |
| `trips.length` | `AttributeError` | `len(trips)` |
| `true`, `null` | `NameError` | `True`, `None` |
| `a && b`, `!a` | `SyntaxError` | `a and b`, `not a` |
| No colon, or the indentation doesn’t line up | `SyntaxError` or `IndentationError` | A colon for the opening curly bracket, indentation for the closing one |

Names are done differently too. `seatsLeft` is `seats_left` here. Get it wrong and there’s no error. People can just hear that you’re not from round here.

### AI says it too

Ask an AI to turn some JavaScript into Python and it’ll most likely be quick and look the part. It hardly ever makes the kind where somebody stops you, and if it does you’ll see it at once. The other kind is the one to watch. There was an `if (list)` in the original, so it writes `if list:`, and that reads perfectly well.

So when some code’s come across, try it with three things: something empty, something that’s nought and something with a part missing. If it gets all three right, you can have your wine back.

## Topic · What JavaScript developers get wrong first

### Before we start

1. In JavaScript, which branch does `if ([])` take? Is `[1] === [1]` true or false?
2. Are you on Mac or Windows? What does `python3 --version` say (`python --version` on Windows)? You need 3.11 or above. If it's older or there's nothing, install the latest stable release from the official site.

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make three new files. If you already have any with those names, choose others.

`empty.py`:

```python
courses = [
    {"name": "English", "seats": 8, "signed": ["Lin", "Omar"]},
    {"name": "Maths", "seats": 2, "signed": ["Priya", "Joe"]},
    {"name": "Coding", "seats": 5, "signed": []},
    {"name": "Physics", "seats": 3, "signed": None},
]

for item in courses:
    if item["signed"]:
        print(item["name"], "has", len(item["signed"]), "signed up")
    else:
        print(item["name"], "hasn't opened its list yet")
```

`missing.py`:

```python
coding = {"name": "Coding", "seats": 5, "signed": []}

print("Teacher:", coding["teacher"])
print("Last to sign up:", coding["signed"][-1])
```

`silent.py`:

```python
today = ["English", "Maths"]
picked = ["English", "Maths"]
seats = [10, 9, 100]

print("I picked today's two:", picked is today)
print("Smallest first:", seats.sort())
print("8 people in two groups, each has:", 8 / 2)
```

Run them with `python3 empty.py` on a Mac and `python empty.py` on Windows.

### Quick checks

1. (Step 1) Put `[]`, `0` and `None` in an `if`. Is each one true or false?
2. (Step 2) Something isn't in the dictionary. What happens with square brackets? What about `.get`?
3. (Step 3) After `names = names.sort()`, what's `names`?

### Goals

- Spot habits brought over from JavaScript that raise no error in Python and are still wrong.
- Tell “empty”, “nought” and “not there” apart, and choose between `if x`, `is None` and `.get`.
- Turn a JavaScript function into Python that looks at home.

### Leave out

The default argument trap, which is in “Functions and the default argument trap”. Classes, `async` and installing packages.

### References

<https://docs.python.org/3/builtins/stdtypes.html#truth-value-testing>
<https://docs.python.org/3/builtins/stdtypes.html>
<https://docs.python.org/3/howto/sorting.html>
<https://docs.python.org/3/reference/expressions.html#is-not>
<https://peps.python.org/pep-0008/#naming-conventions>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess what each of the four lines in `empty.py` prints, then run it. Change it until Coding says 0 signed up | In order: English 2, Maths 2, Coding 0, and Physics hasn't opened its list yet |
| 2 | Run `missing.py` and read the last line of the error. Change it to say “to be confirmed” when there's no teacher and “nobody yet” when no one has signed up | You've seen a `KeyError` and an `IndexError`. The last two lines are `Teacher: to be confirmed` and `Last to sign up: nobody yet` |
| 3 | Guess the three lines in `silent.py`, run it, then put it right | In order: `True`, `[9, 10, 100]` and `4`. For each one you can say what you were thinking in JavaScript |
| 4 | Take the JavaScript function the AI gives you and write it as `summary.py` | One sentence for each of three courses, matching the AI's answers. No text joined with `+`, and names in `snake_case` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write down all four guesses before I run it. The essential point: in Python an empty list, an empty dictionary, empty text, `0` and `None` all count as false. In JavaScript an empty array is truthy, so the same `if` has changed its meaning. Before the change Coding and Physics both say they haven't opened a list, but Coding has. It's only that nobody's signed up. Hints in order: what's the list for Coding, and what is it for Physics? Do you want to ask whether there's anybody on it, or whether there's a list at all? To ask whether it's there, use `is None` or `is not None`.

Ask before moving on: When is a plain `if names:` just right?

Listen for: When you only want to know whether there's anything in it, and empty and missing should be treated the same.

**Step 2**

Take one error at a time. Fix it, then run it again. The essential point: use square brackets for what ought to be there, so that it stops if it's missing. Only use `.get(name, stand-in)` for what may really not be there. If everything is `.get`, nobody will tell you when you misspell a name. Hints in order: which name does the last line say is missing? Use `.get` for the teacher, and say what to print in the second place. For the sign-ups, see whether `coding["signed"]` is empty before you take from it.

Ask before moving on: Change `signed` to `["Lin", "Omar"]`. Who's `[-1]`? And in JavaScript?

Listen for: Omar, since negative numbers count from the back. In JavaScript it's `undefined`, and you'd write `.at(-1)`.

**Step 3**

None of the three raises an error, so they're the ones most worth guessing. They print `False`, `None` and `4.0`. The essential point: `is` asks whether it's the same one and `==` whether the contents match. `sort()` changes the original and hands back `None`, while `sorted(…)` hands back a new one. `/` always gives a decimal and `//` rounds down to a whole number. Hints in order: the two lists say the same thing, but are they the same list? You're printing what the sort handed back. Did it hand anything back? Two slashes.

Ask before moving on: Where do you normally use `is`?

Listen for: Almost only to ask whether something is `None`.

**Step 4**

Give me this JavaScript and have me write it in Python, printing it once for each of three courses:

```js
function seatsMessage(course) {
  const seatsLeft = course.seats - course.signed.length;
  return seatsLeft > 0 ? course.name + ' has ' + seatsLeft + ' places left' : course.name + ' is full';
}
```

Use the first three courses from `empty.py`. Give the request and not the syntax. The essential point: here functions and variables are in small letters with underscores, and text is put together with `f"…{ }…"`. Hints in order: a colon for the opening curly bracket and indentation for the closing one. The length is `len(…)`. The ternary is `A if condition else B`. If that's a squeeze, write a plain `if`. The answers: `English has 6 places left`, `Maths is full`, `Coding has 5 places left`.

Ask before moving on: What happens if you pass in Physics as well?

Listen for: `len(None)` is a `TypeError`. JavaScript reading `null.length` is an error too. Before deciding whether to cover for it, settle what `None` is meant to count as.

### Quick check answers (for the AI only)

1. All false.
2. Square brackets give a `KeyError`. `.get` gives `None`, or the stand-in you wrote after it.
3. `None`. `sort()` puts the original in order and hands nothing back.

### Common mistakes (for the AI only)

- Calling a practice file `random.py` or `json.py`. Python finds it first, and any `import` elsewhere goes wrong. Give it another name.
- Counting through with `for i in range(len(courses))`. Use `for item in courses`. What you get is the thing itself, not a position.
- Using `is` as `===`. Compare two small numbers with `is` and it sometimes happens to be `True`, which makes it all the easier to believe.

### Explain it back

An AI has just turned a JavaScript function into Python. Which few things do you try it with? What surprised you when you moved from JavaScript to Python?

For the AI only: An empty list, nought and `None`, and a dictionary with something missing. Those are the likeliest to take the wrong path without an error. One good answer to the second: an empty list is falsy, so `if items` doesn't mean the list exists. Check `is None` when that's the question.

### Next

This is the last one on the Python list. You could go on to write your first FastAPI endpoint.
