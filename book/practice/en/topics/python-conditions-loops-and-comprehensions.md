---
name: Conditions, loops and comprehensions
line: Throw them out as you go along and you’ll always miss one.
need: Python lists and dictionaries, and having written for and filter in JavaScript
time: 35 min
out: A few loops that pick, count and don’t leave anyone out
where: python-practice
checked: 2026-12-30
---
## Explanation

You’ve bought a punnet of strawberries. You tip them onto a plate and go through them one by one. The bad ones go in the compost and the good ones stay. The really big one you eat on the spot.

That’s all a loop does. Pick one up, look at it, decide what to do.

### What you pick up is the strawberry

```python
grams = [22, 9, 31, 18]
for gram in grams:
    if gram >= 30:
        print(gram, "eat it now")
    elif gram >= 15:
        print(gram, "keep it")
    else:
        print(gram, "too small")
```

It prints:

```text
22 keep it
9 too small
31 eat it now
18 keep it
```

In JavaScript `for … in` hands you a position. In Python it hands you the strawberry itself, so it’s closer to `for … of`. `else if` has shrunk to one word, `elif`. The condition doesn’t need brackets, but it does need a colon after it.

You can also string them together. `15 <= gram < 30` reads just as it would in a maths book.

### When you need to know which one it is

You don’t have to keep an `i` of your own and add one to it. `enumerate` hands you two things at a time, the number and the fruit:

```python
fruits = ["strawberries", "blueberries", "mulberries"]
for number, fruit in enumerate(fruits, start=1):
    print(number, fruit)
for week in range(1, 4):
    print("Week", week)
```

It prints:

```text
1 strawberries
2 blueberries
3 mulberries
Week 1
Week 2
Week 3
```

`range(1, 4)` is 1, 2, 3. It stops when it gets to 4, and 4 doesn’t count. Use it when there’s nothing to pick up and you just want to do something a few times.

To go through a dictionary, use `prices.items()`. That gives you two at a time as well, the name and the value.

### Don’t throw them out as you go

```python
grams = [22, 9, 8, 31]
for gram in grams:
    if gram < 15:
        grams.remove(gram)
print(grams)
```

It prints:

```text
[22, 8, 31]
```

The one that weighs 8 got away. When you threw out the second, everything behind it moved up a place, and your hand still went to the third. Nobody looked at the one that had just moved into the gap.

There’s no error. There’s one more bad strawberry on the plate than there should be, that’s all. The way round it is not to throw things off the plate you’re working from. Get another plate and move the good ones across.

### Another plate, in one line

```python
grams = [22, 9, 8, 31]
good = [gram for gram in grams if gram >= 15]
labels = [f"{gram} g" for gram in good]
print(good, labels)
```

It prints:

```text
[22, 31] ['22 g', '31 g']
```

This is called a comprehension. It’s `filter` and `map` rolled into one, and you read it in three parts. What you want, where you’re picking them up from, and which ones will do.

With curly brackets you can build dictionaries and sets the same way: `{name: len(name) for name in fruits}`.

If you find you’ve got two `for`s and three conditions in one line, go back to an ordinary loop. It saves you two lines to write and costs somebody two minutes to read. That’s a poor trade.

And if you only want a total, or to know whether there’s one at all, you don’t have to go round yourself. `sum(grams)` adds them up. `any(gram > 30 for gram in grams)` asks whether there’s one over 30.

The plate came up nice and clean. The big one was a bit sour, to be honest.

## Topic · Conditions, loops and comprehensions

### Before we start

1. In JavaScript, what do `for … in` and `for … of` each hand you?
2. Are you on Mac or Windows?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make a new file, `roster.py`. If you already have one with that name, choose another:

```python
signups = [
    {"name": "Lin", "course": "Coding", "paid": True},
    {"name": "May", "course": "English", "paid": False},
    {"name": "Joe", "course": "English", "paid": False},
    {"name": "Priya", "course": "Coding", "paid": True},
]

for signup in signups:
    if not signup["paid"]:
        signups.remove(signup)

print("Paid:")
for signup in signups:
    print(signup["name"])
```

Run it with `python3 roster.py` on a Mac and `python roster.py` on Windows.

### Quick checks

1. (Step 1) What happens if you loop over a list and delete from it at the same time?
2. (Step 2) In `[x * 2 for x in nums if x > 0]`, which part happens first?
3. (Step 3) How many numbers are there in `range(1, 5)`?

### Goals

- Go through a list with `for`, `if` and `elif`.
- Pick out a new list with a comprehension and leave the old one alone.
- Know when to go back to an ordinary loop.

### Leave out

The finer points of `while`, `match`, generators and `itertools`.

### References

<https://docs.python.org/3/tutorial/controlflow.html>
<https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess who it prints, then run it and find the one who shouldn't be there. Change it so nobody slips through | Joe is there before the change. Afterwards it's only Lin and Priya, and `signups` still has four people |
| 2 | Make two things with comprehensions: a list of the names of people who haven't paid, and a dictionary of which course each person is in | It prints `['May', 'Joe']` and a dictionary with four people |
| 3 | Group them by course and print “1. Coding: Lin, Priya” and “2. English: May, Joe” | Both lines match to the letter, and you didn't type the numbers in by hand |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write down the names I expect. It's better if I'm wrong. The essential point: with May removed, Joe moves up a place, and the loop looks at Priya next. Have me draw four boxes on paper and walk through it. Hints in order: leave `signups` alone. Start an empty list and `append` the ones who've paid. Or go straight to a comprehension.

Ask before moving on: If May and Joe weren't next to each other, would you still see this mistake?

Listen for: No, the result would happen to be right. That's why this kind can take months to turn up.

**Step 2**

Give the request only. If I've never written one, show me the strawberries in the explanation. Hints in order: what you want goes first. `[signup["name"] for signup in … if …]`. The dictionary is `{name: course for …}`. If quote marks inside an f-string or square brackets look like a mess, two lines will do.

Ask before moving on: If somebody's signed up for two courses, how many entries do they get in this dictionary?

Listen for: One. The later one replaces the earlier one. A name appears only once in a dictionary.

**Step 3**

Any way of writing it is fine. Let me try first. Hints in order: start with `groups = {}`. For each person, `groups.setdefault(course, [])` and then `append` to it. Print with `enumerate(groups.items(), start=1)` and join the names with `", ".join(names)`. `enumerate(….items())` gives you a number and a pair, so it's `for number, (course, names) in …`, and the brackets in the middle have to be there.

Ask before moving on: Could you force this step into a one-line comprehension? Should you?

Listen for: You could manage it, but whoever reads it would be there a while. When you're collecting things as you go, like grouping, an ordinary loop is much clearer.

### Quick check answers (for the AI only)

1. It misses the one right after, with no error.
2. It takes `x`, checks `x > 0`, and works out `x * 2` last.
3. Four. 5 doesn't count.

### Common mistakes (for the AI only)

- `for i in 5`. You can't loop over a number, so write `range(5)`.
- Writing `else if`. Here it's `elif`.
- Indenting a `print` into the loop, so what should have printed once prints four times.
- Using a comprehension only to print, as in `[print(x) for x in …]`. Use an ordinary loop for that.

### Explain it back

A colleague's clean-up script has to be run two or three times before everything's gone. Where's the trouble likely to be? What is a list comprehension?

For the AI only: It loops over a list and deletes from the same one, so the next one along gets skipped. Pick what you're keeping into a new list instead. A comprehension builds a new list from an old one in a line: what you want, where each item comes from and an optional condition. It's like map and filter together, and the original stays as it was.

### Next

Functions and the default argument trap: giving a name to a few lines you know by heart.
