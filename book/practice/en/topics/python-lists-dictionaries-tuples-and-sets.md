---
name: Lists, dictionaries, tuples and sets
line: One trip to the supermarket and you’ve used all four.
need: Python variables and f-strings, and having seen arrays and objects in JavaScript
time: 35 min
out: A list of sign-ups you can look things up in, change, and keep free of repeats
where: python-practice
checked: 2026-12-30
---
## Explanation

Before you go to the supermarket you put a list in your phone. Eggs, milk, paper towel. There’s an order to it, you can add to it and you can cross things off. In the shop you’re looking at something else, the little tickets along the shelf. One thing, one price.

A string of things, and things matched up in pairs. Those are the two you’ll use most in Python.

### Lists and dictionaries

```python
shopping = ["eggs", "milk"]
shopping.append("paper towel")
prices = {"eggs": 7.5, "milk": 3.2}
print(shopping[0], len(shopping))
print(prices["milk"])
```

It prints:

```text
eggs 3
3.2
```

A list is an array, and here `push` is called `append`. A dictionary, or dict, is like a JavaScript object, except that the names need quote marks and you always use square brackets to get things out. There’s no such thing as `prices.milk`.

If you’re not sure it’s there, ask first: `"paper towel" in prices`. Or use `prices.get("paper towel")`, which gives you `None` if it isn’t. Reach straight for something that isn’t there and it stops with a `KeyError`.

You can also cut a piece out of a list:

```python
shopping = ["eggs", "milk", "paper towel", "rice"]
print(shopping[1:3])
print(shopping[:2], shopping[-1])
```

It prints:

```text
['milk', 'paper towel']
['eggs', 'milk'] rice
```

Start at 1 and go up to 3, and 3 doesn’t count. It’s got the same temperament as `slice(1, 3)`.

### If it’s settled and won’t change, use a tuple

The milk’s in aisle 7 on shelf 2. The two numbers go together, and nobody has any business adding a third. Write them in round brackets and it’s called a tuple:

```python
milk_at = (7, 2)
aisle, shelf = milk_at
print(f"Aisle {aisle}, shelf {shelf}")
```

It prints:

```text
Aisle 7, shelf 2
```

The middle line takes it apart, one name for each. It’s JavaScript’s destructuring without the square brackets. You can’t change a tuple. Write `milk_at[0] = 8` and you get an error. And because it can’t change, it can be a name in a dictionary. A list can’t.

### If you only want to know whether it’s there, use a set

Somebody at home is allergic to peanuts and prawns. You don’t care which comes first or how often it’s written down. You want to know one thing. Is it in there? That’s a set:

```python
avoid = {"peanuts", "prawns", "peanuts"}
snack = {"flour", "sugar", "peanuts"}
print(len(avoid))
print(avoid & snack)
```

It prints:

```text
2
{'peanuts'}
```

The repeat has gone all by itself. `&` is what’s in both, `|` is the two put together, and `-` is what this one has and that one doesn’t.

Watch out for one thing. Empty curly brackets, `{}`, are a dictionary and not a set. An empty set is `set()`.

### Two people, one list

```python
mine = ["eggs", "milk"]
yours = mine
yours.append("chips")
print(mine)
```

It prints:

```text
['eggs', 'milk', 'chips']
```

`yours = mine` didn’t copy anything. It gave the same list a second name. This is exactly how JavaScript does it, and you can fall in the same hole. If you’re each doing your own shopping, write `yours = mine.copy()`.

You don’t have to learn by heart which one to pick. If there’s an order, use a list. If you look things up by name, use a dictionary. A few things that always go together make a tuple. If all you ask is whether it’s there, use a set.

They bought the chips in the end. They were on the list. It would’ve been rude not to.

## Topic · Lists, dictionaries, tuples and sets

### Before we start

1. In JavaScript you write `const b = a` and then change `b`. Does `a` change? What if `a` is an array?
2. Are you on Mac or Windows?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make a new file, `signups.py`. If you already have one with that name, choose another:

```python
english = ["Lin", "May", "Lin", "Priya"]
coding = ["May", "Joe"]
seats = {"English": 10, "Coding": 5}
backup = english

print("English has", len(english), "sign-ups")
print("Places left in English:", seats["English"] - len(english))
print("Places in Maths:", seats["Maths"])
```

Run it with `python3 signups.py` on a Mac and `python signups.py` on Windows.

### Quick checks

1. (Step 1) There's no “Maths” in the dictionary. What happens if you reach for it with square brackets? What about `.get`?
2. (Step 2) You want to know who's on both lists. Which of the four saves you the most work?
3. (Step 3) Is `backup = english` a backup?

### Goals

- Store, fetch, add to and slice with lists and dictionaries.
- Use a set to drop repeats and find what two groups share.
- Say when two names point at the same thing, and how to make a real copy.

### Leave out

Copying things nested deep inside each other (`deepcopy`), sorting, what's in `collections`, and which is faster.

### References

<https://docs.python.org/3/tutorial/datastructures.html>
<https://docs.python.org/3/tutorial/datastructures.html#sets>
<https://docs.python.org/3/library/copy.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it and make sense of the error. For a course that isn't there, print “Maths: not open yet” | Before, `KeyError: 'Maths'`. After, all three lines are there and the program gets to the end |
| 2 | Lin signed up twice. Use a set to count how many people there really are. Then print who's in both courses, and who's only in English | English has 3 people. May is in both. Lin and Priya are only in English, in either order |
| 3 | Add “Omar” to `english` and look at `backup`. Make `backup` a real backup and try again. Last, keep the room in a tuple, `(1, 204)`, take it apart into level and room number, and print them | Before, Omar is on both. After, only on `english`. It prints “Level 1, room 204” |

### Tutor notes and answer key (for the AI only)

**Step 1**

When a JavaScript object doesn't have it, you get `undefined`. Have me guess what Python does. The essential point: use square brackets for what ought to be there. For what might not be, ask with `in` first or use `.get`. Hints in order: `if "Maths" in seats:`. Or `seats.get("Maths")`, where `None` means it isn't there.

Ask before moving on: Wouldn't it be less bother to make them all `.get("Maths", 0)`?

Listen for: Then you couldn't tell “this course isn't open” from “it's open and full”. 0 is a real answer.

**Step 2**

Give the request and not the syntax. Hints in order: `set(english)` turns the list into a set. `&` is for both, `-` is for here and not there. The essential point: a set has no order and may print differently each time, which isn't a mistake. If you want a fixed order, use `sorted(…)`.

Ask before moving on: The waiting list goes by who signed up first. Could you still turn it into a set?

Listen for: No. The order's lost once it's a set.

**Step 3**

Have me guess whether Omar's in `backup`. The essential point: the equals sign gives the same thing one more name. Make a copy with `english.copy()`, and do it before adding anyone. Hints in order: take the tuple apart with `floor, room = (1, 204)`. There have to be as many names as things. One too many or too few is an error.

Ask before moving on: You hand the list to a function and it does an `append` inside. Does the one outside change?

Listen for: Yes. What you handed over is the same list.

### Quick check answers (for the AI only)

1. A `KeyError`. `.get` gives `None`.
2. A set, with `&`.
3. No. It's two names for one list.

### Common mistakes (for the AI only)

- Using `{}` as an empty set, so `.add` gives `'dict' object has no attribute 'add'`.
- `list.length`. Here it's `len(list)`.
- Leaving the comma out of a tuple with one thing in it. `(204)` is a number and `(204,)` is a tuple.
- Using a list as a name in a dictionary. The error has `unhashable type: 'list'` in it.

### Explain it back

Somebody says, “I kept a backup of the list. How come changing one changed both?” How do you explain it? When would you use a set instead of a list?

For the AI only: `b = a` only adds a name for the same list. For a real copy use `.copy()`. Use a set when order doesn't matter and the question is only whether something's in there. It drops repeats by itself and can say what two groups have in common.

### Next

Conditions, loops and comprehensions: going through the list one at a time.
