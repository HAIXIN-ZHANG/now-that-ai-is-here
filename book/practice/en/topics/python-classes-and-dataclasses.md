---
name: Classes and dataclasses
line: Everyone gets their own loyalty card. Mind whose you stamp.
need: Python functions, and the default argument trap
time: 40 min
out: A course that turns people away once it’s full
where: python-practice
checked: 2026-12-30
---
## Explanation

All the loyalty cards at the café come off the same printing plate. Ten little circles and a line of small type. But once they’re printed, they go their separate ways. Yours has seven stamps and mine has two, and neither gets in the other’s way.

The plate is a class. The card in your pocket is an object.

### self is the card in your hand

```python
class Card:
    def __init__(self, owner):
        self.owner = owner
        self.stamps = 0

    def buy(self, cups=1):
        self.stamps += cups
        return self.stamps >= 10


mine = Card("Nadia")
mine.buy()
print(mine.owner, mine.stamps)
print(mine.buy(9))
```

It prints:

```text
Nadia 1
True
```

`__init__` is what happens at the moment a card is printed. It’s JavaScript’s `constructor`. You don’t write `new` to make one. It’s just `Card("Nadia")`.

`self` is `this`, the card in your hand. The difference is that you have to write it out. It’s the first parameter of every method. You don’t pass it when you call. In `mine.buy()`, the `mine` turns into `self` by itself.

Forget to write it and you’ll meet a very odd sentence: `takes 0 positional arguments but 1 was given`. But you didn’t give it anything. That’s the one it means.

It has its good side. JavaScript’s `this` wanders off sometimes. `self` is an ordinary parameter and stays where you put it.

### You’ve stamped the plate

```python
class Card:
    gifts = []

    def win(self, gift):
        self.gifts.append(gift)


a, b = Card(), Card()
a.win("keep cup")
print(b.gifts)
```

It prints:

```text
['keep cup']
```

Whatever you write outside `__init__` is on the plate, and everybody shares it. That’s a fine place for the name of the café. What belongs to one card goes inside `__init__`, so there’s one for each.

### If it only holds things, let it write itself

Plenty of classes have no great talents. They keep a few things together. Writing out an `__init__` for that, and then how to print it, hardly seems fair. Stick `@dataclass` on top:

```python
from dataclasses import dataclass, field


@dataclass
class Order:
    drink: str
    cups: int = 1
    notes: list[str] = field(default_factory=list)


first = Order("latte")
second = Order("latte")
first.notes.append("extra hot")
print(first)
print(second)
print(Order("long black") == Order("long black"))
```

It prints:

```text
Order(drink='latte', cups=1, notes=['extra hot'])
Order(drink='latte', cups=1, notes=[])
True
```

You say what boxes there are and it writes the `__init__`. Print one and you can read it, and two with the same contents count as equal. An ordinary class doesn’t do either of those last two.

For a list you write `field(default_factory=list)`, which means make a fresh one each time. Write `= []` and it refuses there and then and tells you to change it. Here somebody’s standing next to the default argument trap to keep you out.

There’s one thing it doesn’t look after. It says `int` after the colon, you give it text, and it takes it. For checking at the door you want Pydantic. It looks much the same, and you’ll meet it when you write an API.

### When you don’t need one

If there’s only one function, write a function. If you’re putting two or three things together for a moment, use a dictionary.

But sometimes a thing and its rule keep turning up together. “Ten stamps and the next one’s free” has to be written out every time, and every so often somebody gets it wrong. Put it in a class and there’s only one copy of the rule.

I’ve got four loyalty cards in my wallet and none of them is anywhere near full. I think I may be doing it wrong.

## Topic · Classes and dataclasses

### Before we start

1. Have you written a `class` in JavaScript? Has `this` ever given you a headache?
2. Are you on Mac or Windows?

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

Open that folder in VS Code and make a new file, `course.py`. If you already have one with that name, choose another:

```python
class Course:
    students = []

    def __init__(self, name, seats):
        self.name = name
        self.seats = seats

    def join(student):
        self.students.append(student)


english = Course("English", 2)
coding = Course("Coding", 1)

english.join("Lin")
coding.join("May")
print(english.name, english.students)
print(coding.name, coding.students)
```

Run it with `python3 course.py` on a Mac and `python course.py` on Windows.

### Quick checks

1. (Step 1) It says `takes 1 positional argument but 2 were given`. What have you probably forgotten?
2. (Step 1) `students = []` is outside `__init__`. Do two courses have one list between them or two?
3. (Step 3) Your `@dataclass` says `seats: int`. Does it stop you giving it text?

### Goals

- Write a class and say who `self` is.
- Tell apart what each object has for itself and what they all share.
- Use `@dataclass` for something that only holds things, with the default for a list done right.

### Leave out

Inheritance, `@property`, class methods and static methods, abstract classes and Pydantic.

### References

<https://docs.python.org/3/tutorial/classes.html>
<https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables>
<https://docs.python.org/3/library/dataclasses.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it, make sense of the error and get it going. Then see whether the two lists are right, and change it until each course has its own | First a `TypeError`. Once it runs, both courses have two people. In the end English only has Lin and Coding only has May |
| 2 | Put “no more once it's full” into `join`. Hand back `False` if it's full and `True` if they got in. Then write `left()`, which says how many places are left | Coding takes May, the second person gets `False` and `coding.left()` is 0. There's still one person on the list |
| 3 | Write `Signup` with `@dataclass`: a name, a course and a list of notes. Make two the same and compare them. Add a note to one and compare again | You can read what it prints. First `True`, then `False`. The other one's notes are still empty |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me read the last line of the error and count how many I gave it. The essential point: with `english.join("Lin")`, Python really hands over two things, `english` and `"Lin"`. The first parameter of a method is kept for `self`. Hints in order: `def join(self, student):`. Once it runs, the two lists are the same, so look at where `students = []` is. Move it into `__init__` as `self.students = []`.

Ask before moving on: What does belong outside `__init__`?

Listen for: Something every course shares and nobody changes, such as the name of the school.

**Step 2**

Give the request and not the syntax. The essential point: with the rule inside `join`, nobody can sign up without going past it. Hints in order: places left are `self.seats - len(self.students)`. At the start of `join`, ask `self.left()` and `return False` if it's 0. Calling one of your own methods from inside another needs `self.` in front too.

Ask before moving on: Somebody outside writes `coding.students.append("Joe")`. Can you stop them?

Listen for: No. Python goes by custom. An underscore in front, `_students`, says please don't touch this from outside.

**Step 3**

If I've never written one, show me the coffee order in the explanation. The essential point: `@dataclass` takes the boxes you list and writes `__init__`, how it prints and what counts as equal. Hints in order: three boxes, `name: str`, `course: str` and `notes: list[str] = …`. Try `= []` for the notes once and read what it says, then change it to `field(default_factory=list)`. Boxes with a default go after the ones without.

Ask before moving on: Should `Course` be a `@dataclass` too?

Listen for: It could be. A dataclass can have methods. But the point of `Course` is its rule and not what it holds, so either is fine.

### Quick check answers (for the AI only)

1. `self`.
2. One.
3. No.

### Common mistakes (for the AI only)

- Writing `__init__` with single underscores, or spelling it `__int__`. When you make one it says `takes no arguments`.
- Writing `students` in a method without `self.`, which is a `NameError`.
- `print(english)` gives `<__main__.Course object at …>`. Ordinary classes are like that. For something nicer use `@dataclass` or write your own `__repr__`.
- Writing `new` when making an object.

### Explain it back

You made two objects separately, you change one, and the other changes too. Where do you look first? What does `@dataclass` do for you?

For the AI only: See where the list is written. Outside `__init__`, the whole class shares one. Move it in and start it with `self.`. With a dataclass you list the fields and it writes the constructor, a readable printout and equality. It doesn't check the types at runtime.

### Next

Modules and packages: when there's a lot of it, spread it over a few files.
