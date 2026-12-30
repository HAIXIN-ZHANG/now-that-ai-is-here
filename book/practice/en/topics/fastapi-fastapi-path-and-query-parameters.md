---
name: FastAPI: path and query parameters
line: Course 1 is right there in the list. Ask for it and you get null.
need: One endpoint written with FastAPI, plus loops and `if`
time: 35 min
out: A course API you can ask by id, by day, or for only the ones with places
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

Behind the counter at the pool there’s a row of keys on the wall. You pass over a slip of paper with “7” on it. The new attendant takes it and holds it up to the keys, one after another. When they’ve been along the whole row they look up. Nothing here looks like this piece of paper.

Key number seven is swinging beside their hand. They weren’t being lazy. They were comparing a slip of paper with a key, and those two will never match.

### A web address only holds slips of paper

In `/lockers/7`, the 7 looks like a number. It’s really a character. An address is text from one end to the other, so what the server receives is a slip of paper. The list in the code has `7` without quotes, which is a number. Ask Python whether the text and the number are the same and it says no, without any error.

In Express you had to remember to write `Number(…)` yourself. FastAPI puts it somewhere else. You say, on the function’s parameter, that you want a whole number.

```python
from fastapi import FastAPI

app = FastAPI()

lockers = [
    {"number": 7, "size": "big", "free": True},
    {"number": 8, "size": "small", "free": False},
    {"number": 9, "size": "small", "free": True},
]


@app.get("/lockers")
def list_lockers(size: str | None = None, free_only: bool = False):
    found = lockers
    if size is not None:
        found = [locker for locker in found if locker["size"] == size]
    if free_only:
        found = [locker for locker in found if locker["free"]]
    return found


@app.get("/lockers/{number}")
def get_locker(number: int):
    for locker in lockers:
        if locker["number"] == number:
            return locker
```

The curly brackets in `{number}` make a blank in the address. The function’s parameter is called `number` too, and the two are matched by name. Because `: int` comes after it, FastAPI turns the slip into a number before it calls your function. What you get inside is already the whole number 7, ready to compare.

Those few letters also mind the door. If somebody asks for `/lockers/abc`, it can’t be turned into a number, so your function never gets called. FastAPI sends back a 422 by itself, saying where the problem was, which item, what it wanted and what it got:

```text
{"detail":[{"type":"int_parsing","loc":["path","number"],"msg":"Input should be a valid integer, unable to parse string as an integer","input":"abc"}]}
```

`loc` is the useful one. First it says whether it was in the address or somewhere else, and then which name.

Python itself doesn’t check these annotations. FastAPI reads them and actually does something about it.

### After the question mark is how to pick

The other one, `/lockers`, has two parameters in its function and no curly brackets in its address. Anything without a blank in the address, FastAPI looks for after the question mark.

Ask for `/lockers?size=small&free_only=true` and only number nine is left. It’s small, and it’s free.

To decide which side something belongs on, take it away and see whether the question still makes sense. Without the 7, `/lockers/7` doesn’t say which one you want, so that goes in the path. Big or small, free or not, you can leave out and still get an answer, just a longer one. Those go after the question mark.

Whether it can be left out is written on the parameter as well. With an equals sign, you may leave it out and it uses what’s after the sign. Without one it’s required, and if it’s missing you get a 422 saying `Field required`. Read `size: str | None = None` as: you can give some text, and if you don’t, there isn’t any.

### The false that wasn’t

`free_only: bool` saves you another job. In Express, `?free_only=false` gives you the letters `'false'`. They aren’t empty, so an `if` counts them as true, which is exactly backwards. Marked as `bool` here, `true`, `1`, `yes` and `on` all become `True`, and `false`, `0`, `no` and `off` become `False`. Write `maybe` and it won’t guess. It sends it back.

There’s one thing it lets go: a name spelt wrong. With `?szie=small`, nobody here is called `szie`, so it acts as if it hadn’t seen it and gives you every locker. If you’ve picked carefully and still got the lot, check the names first. Capitals count.

### A blank takes anything

Add `/lockers/count`, to tell people how many lockers there are. Write it below `/lockers/{number}`, ask for it, and you get a 422. It wants a whole number, and it was given `count`.

FastAPI looks from top to bottom, and the first match answers. The blank in `{number}` accepts any text at all, so when `count` came along it was taken there, and it wouldn’t turn into a number. Move the fixed address above the one with the blank and it works. Express goes in the same order.

Over there, though, it’d be treated as a locker number that can’t be found, and you’d be guessing for a while. Here the error says `"input":"count"`, so you can see at a glance who got in first.

### And the one that isn’t there?

`/lockers/99` is a perfectly good whole number. It gets past the door and into the function, which looks along the row, doesn’t find it, reaches the end and gives back `None`. So the other side receives `null` with 200, as if everything were fine.

A type can only tell you whether something looks like a locker number. It can’t tell you whether that locker exists. You have to say that part yourself, with a 404, and that’s for “Status codes and HTTPException” later on. For now, just remember that it’s telling a fib.

## Topic · FastAPI: path and query parameters

### Before we start

1. What do you think `/courses/1` and `/courses?day=sat` are each asking?
2. Do you still have the `fastapi-signup` folder? Are you on Mac or Windows?

### Starting code

Everything in the FastAPI list shares one folder, `fastapi-signup`, and the `main.py` in it grows step by step. Type `uv --version` first. If you don't have uv, install it from the [official page](https://docs.astral.sh/uv/getting-started/installation/), then close the terminal and open it again.

If you already have `fastapi-signup`, go into it and run `uv add "fastapi[standard]"`. It does no harm if it's installed already. If you don't have the folder, go to wherever you keep your practice work, not inside another project, and run this:

```bash
mkdir fastapi-signup &&
cd fastapi-signup &&
uv init --bare --python ">=3.12" &&
uv add "fastapi[standard]"
```

If your computer doesn't have Python 3.12 or later, uv downloads one itself. If the terminal says `File exists`, there's already a `fastapi-signup` here. The commands after that didn't run and nothing inside was touched. Look at what's in it with `ls fastapi-signup`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change `fastapi-signup` in both places above.

Open the folder in VS Code. If you've done the last topic, `main.py` should already have what's below. Compare them. The list has to be the same, and extra routes can stay. If you haven't, save this as `main.py`. If there's already a file with that name and it doesn't match, rename the old one `main-old.py` first:

```python
from fastapi import FastAPI

app = FastAPI(title="Course signup")

courses = [
    {"id": 1, "name": "English", "day": "sat", "left": 3},
    {"id": 2, "name": "Maths", "day": "sun", "left": 0},
    {"id": 3, "name": "Coding", "day": "sat", "left": 1},
]


@app.get("/courses")
def list_courses():
    """All the courses, and how many places each has left."""
    return courses
```

Then add this at the very bottom. There's something wrong with it, on purpose:

```python
@app.get("/courses/{course_id}")
def get_course(course_id):
    for course in courses:
        if course["id"] == course_id:
            return course
```

Run `uv run fastapi dev` and leave it running. It restarts each time you save. All the addresses below go after `http://127.0.0.1:8000`, and a browser will do. To see the status code, try it in `/docs`, or look at the number at the end of the line in the terminal.

### Quick checks

1. (Step 1) With no type on the parameter, is what you get from the address a number or text?
2. (Step 2) How do you let a query parameter be left out?
3. (Step 4) `/courses/count` is written below `/courses/{course_id}`. What happens?

### Goals

- Take an id and conditions out of an address, and let FastAPI turn them into numbers and true or false.
- Say what goes in the path, what goes after the question mark, and what can be left out.
- Read a 422 and say which item was wrong.

### Leave out

Rules such as a smallest and largest value (“Validation rules and error messages” covers them), answering 404 (“Status codes and HTTPException” does), paging and sorting.

### References

<https://fastapi.tiangolo.com/tutorial/path-params/>
<https://fastapi.tiangolo.com/tutorial/query-params/>
<https://pydantic.dev/docs/validation/latest/errors/validation_errors/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at `/courses/1`. Print `course_id` and `type(course_id)` in the function, find the reason and fix it. Then look at `/courses/abc` | Before, it's `null`. After, it's English. `abc` is a 422, and you can point to the part of the error that says where, and the part that says what it received |
| 2 | Let `/courses` take two conditions. `day` can be left out, and `open_only` is false if it is | `?day=sat` gives English and Coding. `?open_only=true` gives English and Coding. With neither, all three. `?day=sun&open_only=true` is an empty `[]` |
| 3 | Try three odd ones, `?open_only=maybe`, `?Day=sun` and `/courses/9`, and write a line on what each did | In order: a 422, all three courses, `null`. You can say why the second gave no error, and why the third shouldn't be a 200 |
| 4 | Add `/courses/count`, which returns `{"count": 3}`. Put it at the very bottom first and see, then fix it | You've seen the 422 where `input` is `count`. Once fixed it's 3, and `/courses/1` hasn't changed |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with the curly brackets being a blank. Whatever the visitor puts there goes to the parameter with the same name. The essential point: everything taken from an address is text. Mark the parameter `int`, and FastAPI turns it into a whole number before calling the function. If it can't, it answers 422 itself and the function is never called. Hints in order: what type did the terminal print? Is there a quote mark round the `id` in the list? Write the parameter as `course_id: int`.

Ask before moving on: When you looked at `/courses/abc`, did your print line show up? Why?

Listen for: No. It was turned back at the door and never got as far as the function.

**Step 2**

Start with this: if a parameter's name isn't in the curly brackets of the address, FastAPI looks for it after the question mark. The essential point: anything with a default can be left out. `day: str | None = None` means you needn't give it, and `open_only: bool = False` means that not giving it counts as false. If I've never seen a list comprehension, a loop is fine. If I can't read one, show me another first: `[n for n in numbers if n > 3]`. Hints in order: the parameters go in the brackets of `list_courses`. Begin with `found = courses` and narrow it down one condition at a time. To see whether it was given, use `if day is not None`.

Ask before moving on: Take away the `= None` after `day` and look at `/courses` again. What happens? Guess, try it, then put it back.

Listen for: 422, `Field required`. Now it has to be given.

**Step 3**

Have me guess what each of the three will do and write it down before trying. The essential point: marked as `bool`, the words it knows become true or false and the rest are sent back. A name nobody has asked for gets no attention and no warning, and `Day` and `day` are two names. Hints in order: for the first, read `loc` in the error. For the second, does the function have anything called `Day`? For the third, which line does the function end up at?

Ask before moving on: A slip of the finger gives `?day=sta`. What comes back now? Is there a way to make it say so?

Listen for: An empty `[]`, as if there were no courses that day. Make the type `Literal["sat", "sun"] | None`, and it answers 422 with the choices listed.

**Step 4**

Have me put it at the bottom first and see who answers. The essential point: it looks from top to bottom and the first match answers. Fixed addresses go above the ones with blanks. Hints in order: what's `input` in the error? Whose `course_id` was it taken for? Swap the two.

Ask before moving on: Say the ids were text, like `eng-01`, so `course_id` couldn't be an `int`. What would you see if you forgot to swap them?

Listen for: No error any more. It would go looking for a course called `count`, not find one and give back `null`. That's harder to spot, so get into the habit of ordering them.

### Quick check answers (for the AI only)

1. Text.
2. Give it a default, usually `= None`.
3. The one above takes it. `count` won't turn into a whole number, so it answers 422.

### Common mistakes (for the AI only)

- The address has `{course_id}` and the function's parameter is `id`, so the two don't match. FastAPI thinks `id` comes after the question mark, then says it's missing.
- Writing `/courses/:course_id` as in Express. The colon becomes part of the address. Use curly brackets.
- Trying an address with `&` in `curl` without quotes round it. The terminal takes the second half for another command.
- Putting a password or an email in the address. Addresses stay in the browser's history and in server logs.

### Explain it back

How would you write the address for “Saturday courses that still have places”, and for “course number 3”? Why are they different? What happens when someone calls `/courses/abc`?

For the AI only: `/courses?day=sat&open_only=true` and `/courses/3`. The first picks out several, and can still answer with fewer conditions. The second names one, and without the id nobody knows which is meant. For `/courses/abc`, the parameter is typed as an int, so FastAPI can't convert it and returns a 422 before the function runs. The error says which parameter was wrong.

### Next

Define a request body with Pydantic.
