---
name: Functions and the default argument trap
line: You thought the hotel toothbrush was new.
need: Have written a loop in Python, and used lists
time: 30 min
out: Two functions with their defaults done right
where: python-practice
checked: 2026-12-30
---
## Explanation

You check into a hotel. There’s a toothbrush by the basin. It isn’t in a wrapper and there’s no note. You use it.

The next day you mention it at the front desk. Oh, that one, they say. We always keep that there. All our guests use it.

Python leaves something out for you in just that way. We’ll go through functions first and come back to the toothbrush.

### A name, what goes in, what comes back

```python
def room_price(nights, breakfast=False):
    total = nights * 180
    if breakfast:
        total += nights * 25
    return total


print(room_price(2))
print(room_price(2, breakfast=True))
```

It prints:

```text
360
410
```

`def` does the job of `function`, and the colon and the indentation mark out the body. `breakfast=False` means that if nobody mentions it, they don’t want it. You write it just like a default in JavaScript.

When you call it you can say the name out loud: `breakfast=True`. In JavaScript you’d go the long way round and pass an object. Here you just write it. `room_price(2, True)` works too, but in six months nobody will remember what that `True` was about.

Leave out the `return` and what comes back is `None`. There’s no error. It only stops later, when you try to do sums with it.

Pass one too few, or one too many, and it refuses on the spot. JavaScript would throw away the extra and call the missing one `undefined`.

### About that toothbrush

A guest asks for something and the desk writes it down. If they haven’t brought a slip, use a new one:

```python
def ask_for(thing, notes=[]):
    notes.append(thing)
    return notes


print(ask_for("towel"))
print(ask_for("slippers"))
```

It prints:

```text
['towel']
['towel', 'slippers']
```

The second guest only wanted slippers. There’s somebody else’s towel on the slip.

`notes=[]` doesn’t mean “a new one each time”. When Python reads the `def` line it takes out a slip and puts it there, and that’s the only one there is. From then on everybody who comes without a slip gets that one. JavaScript fetches a new one each time you call, so nearly everyone who comes over from there ends up with somebody else’s toothbrush at this point.

The way to put it right is to leave a marker that says “none given”, and fetch a new one once you’re inside:

```python
def ask_for(thing, notes=None):
    if notes is None:
        notes = []
    notes.append(thing)
    return notes


print(ask_for("towel"))
print(ask_for("slippers"))
```

It prints:

```text
['towel']
['slippers']
```

Which ones do you have to watch? The ones that can be changed: lists, dictionaries and sets. Numbers, strings and `None` can’t be changed, so there’s no harm in leaving them out.

There’s another kind that doesn’t look much like it: `def check_in(day=date.today())`. Leave the program running, and next week it still thinks it’s the day you opened. It’s the same reason. The day was fetched when Python read the `def`.

### You changed it in here. Do they know out there?

Hand a list to a function, let it add something, and the one outside has one more as well. They’re the same list. But write `notes = []` inside and you’ve swapped it for another. The one outside is none the wiser.

For a quieter life, don’t change what people hand you. Make a new one and `return` it, where the caller can see it.

The hotel has since put a little card next to the toothbrush. “Please do not use.” It’s in quite small print.

## Topic · Functions and the default argument trap

### Before we start

1. In JavaScript you write `function f(list = [])` and call it twice. Do you get the same array both times?
2. Are you on Mac or Windows?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make a new file, `cart.py`. If you already have one with that name, choose another:

```python
def add_course(course, cart=[]):
    cart.append(course)
    return cart


def total(cart, price=120, discount=0):
    money = len(cart) * price * (1 - discount)


lin = add_course("English")
may = add_course("Coding")

print("Lin has:", lin)
print("May has:", may)
print("May owes:", total(may))
```

Run it with `python3 cart.py` on a Mac and `python cart.py` on Windows.

### Quick checks

1. (Step 1) You forgot the `return` in a function. What comes back?
2. (Step 2) You call `def f(items=[])` twice. Does it use one list or two?
3. (Step 2) Does a default of `count=0` have the same trouble?

### Goals

- Write a function with defaults, and pass arguments by name.
- See `=[]` or `={}` as a default and know what goes wrong and how to fix it.
- Say whether a function changes what it was given or hands back a new one.

### Leave out

`*args` and `**kwargs`, decorators, `lambda` and closures.

### References

<https://docs.python.org/3/tutorial/controlflow.html#defining-functions>
<https://docs.python.org/3/tutorial/controlflow.html#default-argument-values>
<https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess what the three lines print, then run it. Make `total` really hand back the money, then give May 10% off, writing out the argument's name | The last line is `None` before the change. You can see `discount=0.1` where it's called |
| 2 | Keep the two carts apart. Then try someone who brings their own cart: `add_course("Maths", may)` | Lin only has English and May only has Coding. With Maths added, May has two |
| 3 | Write `without(cart, course)`. It hands back a new cart with one course gone and leaves the old one alone | The old cart still has everything and the new one has one fewer. If the course isn't in the cart, there's no error |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write down all three lines before I run it. The first two come out exactly the same. Make a note of that, because the next step explains it. The essential point: without a `return`, what comes back is `None`. Hints in order: add `return money` as the last line. `total(may, discount=0.1)`, and you needn't mention `price` in between. May has two courses in the cart at this point, so 10% off is `216.0`. Don't worry yet about whether that's right.

Ask before moving on: What would `total(may, 0.1)` do?

Listen for: 0.1 becomes the price. There's no error, only a course for ten cents. So write the name for anything with a default.

**Step 2**

Have me say why the two lines are the same. If I can't, have me put `print(id(cart))` in the function. It's the same number both times. The essential point: the default is made once, when the `def` is read, and every call after that uses it. Hints in order: change the default to `None`. Write `if cart is None:` and fetch a new one inside. Don't write `if not cart`, because someone who brings an empty cart would have it swapped too. Once they're apart, May has one course and 10% off is `108.0`.

Ask before moving on: Why doesn't `price=120` need changing?

Listen for: A number can't be changed. `price = 100` in the function only moves the sticker. The default is still 120.

**Step 3**

Give the request and not the syntax. Hints in order: don't use `cart.remove`. It changes the old one, and reports an error if the course isn't there. Use a comprehension to pick out the ones that aren't this course.

Ask before moving on: How does the caller tell whether it changed the old one or handed back a new one?

Listen for: Looking for a `return` won't tell you. `add_course` in this topic changes the cart you brought and hands it back, so it does both. What matters is whether the old one changed. Print it after the call, or read the function for something like `append` on what it was given.

When I'm writing my own, I should pick one and stick to it. Either change the old one and don't `return`, or hand back a new one and leave the old one alone.

### Quick check answers (for the AI only)

1. `None`.
2. One.
3. No. A number can't be changed.

### Common mistakes (for the AI only)

- Putting a parameter with a default before one without, which is a `SyntaxError`.
- Leaving off the brackets when calling a function. It prints `<function …>`.
- Giving an outside variable a new value inside a function. The outside one doesn't change, or you get an `UnboundLocalError`. Pass in what you need and `return` the result.

### Explain it back

You see `def save(rows, errors=[]):` in a code review. What do you write? What's wrong with a list as a default argument?

For the AI only: There's only one default list, made when the function is defined, so every call shares it and errors from last time get into the next. Use `errors=None` and make a new list inside.

### Next

Classes and dataclasses: keeping things together with the functions that look after them.
