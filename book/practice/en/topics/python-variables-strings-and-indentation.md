---
name: Variables, strings and indentation
line: Four spaces short, and it means something else.
need: Run a Python file, and have written a little JavaScript
time: 30 min
out: A small program that counts people and puts a sentence together
where: python-practice
checked: 2026-12-30
---
## Explanation

There’s a sticker on the cup at the juice bar. Kit, no ice, extra ginger. The sticker isn’t the juice. Peel it off, put it on the next cup along, and that one’s Kit’s.

A variable in Python is the sticker.

### Just stick it on

```python
name = "Kit"
cups = 2
cups = cups + 1
print(name, cups)
```

It prints:

```text
Kit 3
```

There’s no `let` and no `const`. The first time you write `cups = 2`, the name exists. Write it again and the sticker goes somewhere else.

If you’d rather nobody changed it, the custom is to use capitals: `MAX_CUPS = 20`. That’s only a polite request. If somebody does change it, Python won’t stop them. When a name has two words you join them with an underscore. It’s `cup_size`, not `cupSize`.

### Words and numbers won’t get together by themselves

Write `"still owe " + 3` and JavaScript will join them up for you. Python won’t. It stops and reports a `TypeError`. There are words on one side and a number on the other, so what exactly did you have in mind?

To put a sentence together, write an `f` in front of the quote marks and put the variables in curly brackets. That’s Python’s version of a template literal. There are no backticks and no dollar signs:

```python
name = "Kit"
price = 8.5
print(f"{name}, two cups come to {price * 2} dollars")
print(f"{name}, two cups come to {price * 2:.2f} dollars")
```

It prints:

```text
Kit, two cups come to 17.0 dollars
Kit, two cups come to 17.00 dollars
```

What comes after the colon is how to show it. `.2f` means two decimal places.

It works the other way round as well. What arrives from outside is usually text. Ask somebody how many cups they’d like and `input()` hands you `"2"`, not `2`. Multiply that by 3 and you get `222`. Turn it into a number with `int("2")` before you do any sums.

### You can’t change a string, only swap it for another

```python
order = "  no ice  "
order.strip()
print(f"[{order}]")
order = order.strip()
print(f"[{order}]")
```

It prints:

```text
[  no ice  ]
[no ice]
```

`strip` takes the spaces off both ends. But it doesn’t touch the one you had. It copies out a new one and gives you that. If nobody takes it, it goes in the bin.

The ones you’ll use most look a bit like JavaScript and then aren’t quite. `len(order)` is how many characters there are. `order.replace("no", "less")` swaps words. `"ice" in order` asks whether it’s there, and `order.split(",")` cuts at the commas.

### The indentation is real

JavaScript puts curly brackets round a block, and the indentation is for people to look at. Python did away with the brackets, so the indentation is the block.

```python
cups = 1
if cups >= 2:
    print("Second one's half price")
    print("Hand over another straw")
print("Please wait over there")
```

It prints:

```text
Please wait over there
```

It starts at the colon, and everything four spaces in belongs to the `if`. Go back to the left edge and it doesn’t any more.

Now slide the line about the straw four spaces to the left. There’s no error. Everybody gets another straw.

An indent you left out isn’t untidy. It means something different. When you paste in somebody else’s code, the first thing to look at is whether the lines are standing where they should. In VS Code one press of Tab gives you four spaces. Don’t mix the two kinds.

Kit went off with the wrong cup that day. The sticker was on properly. It’s just that the cup it was stuck to belonged to someone else.

## Topic · Variables, strings and indentation

### Before we start

1. In JavaScript, what's `"3" * 2`? What about `"3" + 2`?
2. Are you on Mac or Windows? Have you run a `.py` file before?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make a new file, `notice.py`. If you already have one with that name, choose another:

```python
course = " Coding "
price = "120"
people = 2
left = 1

print("Course: " + course)
print("Total:", price * people)
if left < people:
    print("Not enough places")
    print("You're on the waiting list for now")
print("We'll be in touch")
```

Run it with `python3 notice.py` on a Mac and `python notice.py` on Windows.

### Quick checks

1. (Step 1) What's `"120" * 2` in Python?
2. (Step 2) You write the line `course.strip()`. Has `course` changed?
3. (Step 3) How can you tell where an `if` stops?

### Goals

- Tell a number from text that looks like one, and convert it with `int`.
- Put a sentence together with an f-string and keep two decimal places.
- Use indentation to say which lines belong to an `if`.

### Leave out

Regular expressions, text over several lines, encodings and `match`.

### References

<https://docs.python.org/3/tutorial/introduction.html>
<https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals>
<https://peps.python.org/pep-0008/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess what the “Total” line prints, then run it. Get the money right | `120120` before the change and `240` after |
| 2 | Take the spaces off both ends of the course and turn the first two lines into one sentence: `Coding, 2 people, 240.00 dollars in total` | It matches to the letter and it's an f-string |
| 3 | Change `left` to 5 and see what prints. Then move the waiting list line four spaces to the left on purpose, run it, say what changed and put it back | With enough places it's only “We'll be in touch”. You can say who'd wrongly end up on the waiting list after the move |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write down my guess before I run it. The essential point: 120 in quote marks is three characters, not a number. Multiply text by 2 and you get it twice. JavaScript quietly turns it into a number and Python doesn't. Hints in order: which one ought to be a number? `int(price)`.

Ask before moving on: The price comes from a web page and somebody typed "a hundred and twenty". What does `int` do?

Listen for: It reports a `ValueError` and stops on that line. How to catch it is in “Exceptions and with”.

**Step 2**

`strip()` hands back a new string and you have to take it: `course = course.strip()`. Hints in order: put an `f` in front of the quote marks. You can do sums inside the curly brackets. `:.2f` goes inside them, after the sum. Forget the `f` and it prints the brackets themselves, with no error.

Ask before moving on: Where do an f-string and JavaScript's `` `${x}` `` differ?

Listen for: There's an `f` in front, ordinary quote marks and no dollar sign before the curly bracket.

**Step 3**

Have me guess before I change anything. The essential point: the block starts at the colon and the indentation marks how far it goes. Move one line and it goes from “only when there aren't enough places” to “every time”, with no error. Hints in order: lines that belong to the `if` line up on the left. If it says `IndentationError`, see whether some lines use Tab and some use spaces.

Ask before moving on: Why is this kind of mistake more trouble than an error?

Listen for: The program runs, everyone goes on the waiting list, and you only find out when somebody asks.

### Quick check answers (for the AI only)

1. `"120120"`.
2. No. It hands back a new one, and if nobody takes it it's gone.
3. By the indentation. The first line back as far left as the `if` isn't part of it.

### Common mistakes (for the AI only)

- Forgetting the colon after an `if`, which gives `expected ':'`.
- Using `&&`, `||` and `!`. Here it's `and`, `or` and `not`.
- `cups++` is a `SyntaxError`. Write `cups += 1`.
- Dividing whole numbers with `/` gives a decimal point. `8 / 2` is `4.0`.

### Explain it back

A colleague pastes in some Python. It runs without an error and the result is wrong. What do you look at first? Why does indentation matter in Python?

For the AI only: The indentation. A line may have slipped to the left in the pasting. Python has no curly brackets, so where a line stands decides whether it belongs to the `if` or the loop. Move it left and it still runs, but it's outside the block.

### Next

Lists, dictionaries, tuples and sets: one name for a whole lot of things.
