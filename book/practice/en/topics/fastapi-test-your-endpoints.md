---
name: Test your endpoints
line: You changed one line, then went back to the page and pressed all eleven buttons again.
need: A FastAPI endpoint with dependencies, and answers of 404 and 409
time: 50 min
out: One command that goes over the whole signup site for you in a few seconds
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

You’ve locked up and got as far as the car when you can’t remember whether you turned the oven off. Back up the stairs you go. It’s off. Down again. What about the window?

People who change code are up and down those stairs all day. You only touched one line, but it bothers you. So you open `/docs` and hire a boat to see, then hire the rest until there aren’t any and try again. By the eleventh press somebody’s calling you for dinner. You come back and carry on, and you’ve forgotten where you were. Tomorrow you change another line, and it’s eleven more.

You’re right to be bothered. It’s just very hard on the legs.

### Write the trip upstairs as code

Write it once, and from then on have the computer go and look. That’s a test. Here’s a little boat hire place on the lake in the park, with two boats in all. Save it as `boats.py`:

```python
from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.exceptions import HTTPException

app = FastAPI()
dock = {"left": 2}


def today():
    return date.today()


@app.post("/boats", status_code=201)
def rent(day: Annotated[date, Depends(today)]):
    if day.weekday() == 0:
        raise HTTPException(status_code=409, detail="Closed on Mondays for repairs")
    if dock["left"] == 0:
        raise HTTPException(status_code=409, detail="They're all out on the water")
    dock["left"] -= 1
    return dock
```

FastAPI comes with a `TestClient`. It’s like a customer who lives inside the computer, who can send requests and read the answers. You don’t have to start a server and it doesn’t use a port. It hands the request straight to `app`. Then there’s pytest, which finds every function whose name starts with `test_` and runs them one after another.

`test_boats.py` goes in the same folder:

```python
from datetime import date

import pytest
from fastapi.testclient import TestClient

import boats


@pytest.fixture
def client():
    boats.dock["left"] = 2
    boats.app.dependency_overrides[boats.today] = lambda: date(2027, 3, 2)
    yield TestClient(boats.app)
    boats.app.dependency_overrides.clear()


def test_rent_one(client):
    answer = client.post("/boats")
    assert answer.status_code == 201
    assert answer.json() == {"left": 1}


def test_none_left(client):
    client.post("/boats")
    client.post("/boats")
    answer = client.post("/boats")
    assert answer.status_code == 409
    assert answer.json()["detail"] == "They're all out on the water"


def test_closed_on_monday(client):
    boats.app.dependency_overrides[boats.today] = lambda: date(2027, 3, 1)
    assert client.post("/boats").status_code == 409
    assert boats.dock["left"] == 2
```

In a project with FastAPI installed, run `uv add --dev pytest` once and then `uv run pytest test_boats.py`. The last line says `3 passed`, and it took less than a second.

`assert` means “I say this should be true”. If it is, not a peep. If it isn’t, it stops and shows you what was on each side.

### Look at the bad news too

Only one of the three tests looks at hiring a boat that can be hired. The other two look at not being able to.

You walk the path where it works every day yourself, so if that breaks you’ll know at once. All the boats being out, or somebody turning up on a Monday of all days, won’t occur to you to try. If it breaks nobody says a word. Those are the ones most worth having somebody watch.

`test_closed_on_monday` takes one more look. After they’ve been turned away there are still two boats. The status code isn’t enough by itself. The sign can say closed while somebody has already untied the rope, and you won’t see that kind of thing from a 409.

Pick what to look at. Look at what you’ve promised other people: the status code, the content, how many are gone. Leave alone what a function’s called inside and how it loops, or the day you write it differently half the tests go red when nothing’s broken.

### The boats are always there when you arrive

The `@pytest.fixture` above `client` looks after what’s done before opening. Put `client` in a test’s parameters and pytest runs that first, gives the test what’s been `yield`ed, and comes back to clear up when the test’s over. It’s the same `yield` as in a dependency.

It gets two things ready here, and the first is putting the number of boats back to 2.

What if you didn’t? The first test hires one, so the next arrives to find only one there, and it won’t count right. The really annoying part is that it’s green by itself and red with the others, and green again in a different order. Tests can’t leave things lying about for one another. It has to come out the same whoever goes first.

Keep away from the real things as well. Tests run dozens of times a day. If each run adds a line to the real list, or sends a real email, somebody will be along to see you before long.

### Don’t wait for Monday

How do you try “closed on Mondays”? Sitting there until Monday isn’t sensible, and neither is putting the computer’s clock back.

This is where it pays off that `today` was written as a dependency. `dependency_overrides` is the relief roster. When somebody asks for `today`, don’t call the usual one, call this one, who always says it’s 1 March 2027, a Monday. `rent` has no idea that anybody was swapped.

On the left goes the original function itself, without brackets, the same one that’s in `Depends`. The roster hangs on `app` and doesn’t take itself down. So you write it up while getting ready, and `clear()` it when clearing up.

Databases, models, sending emails, anything that’s slow, costs money or gives a different answer each time can be swapped for a relief like this.

### Green doesn’t mean anybody’s looking

You finish writing and it’s all green. Don’t celebrate yet. Go and break the code. Delete the `dock["left"] -= 1` line and run it again. This time it’s `2 failed, 1 passed`, and it points at the line and says:

```text
>       assert answer.json() == {"left": 1}
E       AssertionError: assert {'left': 2} == {'left': 1}
```

It went red when it should, so this test’s awake. Put it back and it’s green again.

If you broke something and it’s still all green, don’t be cross. You’ve just found a spot that nobody’s watching. It’s especially useful when AI writes your tests. It writes them fast and it writes a lot, a whole row of green, and a few of them may not be looking at anything.

### What it can’t see

| You see | Most likely |
|---|---|
| It says there’s no module called `boats` | The test file isn’t in the same folder. |
| `collected 0 items` | The file’s name, or the function’s, doesn’t start with `test_`. |
| You were waiting for a 500 and the test itself blew up with a `KeyError` | `TestClient` normally throws errors from your code straight at you, so you can see which line it was. |
| You put somebody on the roster and the usual one still answers | You’ve got the wrong name on the left, or wrote `today()`. |

Some things are out of its reach. It only ever sends one customer at a time, so it can’t see two people going for the last boat. It lives inside the computer, so it can’t see anything wrong with a real network, a real database or a real model. Find other ways to try those, few and real.

From now on you change your code, type one line, wait three seconds and go downstairs. It can’t help you with the oven. You’ll still have to go up and look.

## Topic · Test your endpoints

### Before we start

1. After changing an endpoint, how do you know nothing else broke?
2. Have you used Vitest or another tool for tests?
3. Do you still have the `fastapi-signup` folder? Are you on Mac or Windows?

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

Open the folder in VS Code. If you've been following along, `main.py` should already have what's below. Compare them. Extra routes can stay, but the names and the list have to be the same. If you haven't, save this as `main.py`. If there's already a file with that name and it doesn't match, rename the old one `main-old.py` first:

```python
from datetime import date
from typing import Annotated, TextIO

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="Course signup")

LAST_DAY = date(2030, 1, 31)

courses = [
    {"id": 1, "name": "English", "day": "sat", "left": 3},
    {"id": 2, "name": "Maths", "day": "sun", "left": 0},
    {"id": 3, "name": "Coding", "day": "sat", "left": 1},
]


def find_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course
    raise HTTPException(status_code=404, detail="No such course")


def today():
    print("looked at the calendar")
    return date.today()


Course = Annotated[dict, Depends(find_course)]
Today = Annotated[date, Depends(today)]


def check_open(day: Today):
    if day > LAST_DAY:
        raise HTTPException(status_code=409, detail=f"Signing up closed on {LAST_DAY}")


def notebook():
    print("book open")
    book = open("signups.txt", "a", encoding="utf-8")
    try:
        yield book
    finally:
        book.close()
        print("book closed")


@app.get("/courses/{course_id}")
def get_course(course: Course):
    return course


@app.get("/courses/{course_id}/signups")
def list_course_signups(course: Course):
    return [signup for signup in signups if signup["course_id"] == course["id"]]


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1
    note: Annotated[str | None, Field(max_length=100)] = None


signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201, dependencies=[Depends(check_open)])
def create_signup(signup: SignupIn, day: Today, book: Annotated[TextIO, Depends(notebook)]):
    course = find_course(signup.course_id)
    if signup.people > course["left"]:
        raise HTTPException(status_code=409, detail=f"Not enough places, {course['left']} left")
    course["left"] -= signup.people
    saved = {"id": len(signups) + 1, "on": day, **signup.model_dump()}
    signups.append(saved)
    book.write(f"{day} {signup.name} signed up for {course['name']}, places: {signup.people}\n")
    return saved


@app.delete("/signups/{signup_id}", status_code=204, dependencies=[Depends(check_open)])
def cancel_signup(signup_id: int):
    for signup in signups:
        if signup["id"] == signup_id:
            signups.remove(signup)
            find_course(signup["course_id"])["left"] += signup["people"]
            return
    raise HTTPException(status_code=404, detail="No such signup")
```

`today` says what day it is. `notebook` looks after the book, `signups.txt`, which gets one more line for each signup. Both are dependencies, and later on you'll swap them for stand-ins.

Now install pytest: `uv add --dev pytest`. The `--dev` says only people writing the code need it, and it doesn't go along when you put this online. You don't need to start the server for this topic.

### Quick checks

1. (Step 2) A course is full. Besides the status code being 409, what else should you look at?
2. (Step 3) Two tests are green by themselves, and one goes red when they run together. What's the most likely reason?
3. (Step 5) How do you know a green test is really looking at something?

### Goals

- Use `TestClient` and pytest to write a few tests each for what works and what doesn't.
- Have every test start from the same place, without touching the real file.
- Swap the date with `dependency_overrides`, and try “past the last day” today.

### Leave out

Tests for web pages, tests against a real database, running them automatically on GitHub, and what percentage to cover.

### References

<https://fastapi.tiangolo.com/tutorial/testing/>
<https://fastapi.tiangolo.com/advanced/testing-dependencies/>
<https://docs.pytest.org/en/stable/how-to/fixtures.html>
<https://docs.astral.sh/uv/concepts/projects/dependencies/#development-dependencies>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `test_main.py` and write the first test. Ask for `/courses/1`. It's a 200 and the name is “English”. Run it. Change “English” in `main.py` to “French”, run it again, look, and change it back | First `1 passed`. After the change `1 failed`, and in the report you can point to what was on each side |
| 2 | Write three more. There's no course 9. Sign 1 person up for Coding and it has 0 left. Sign 2 people up for Coding and it's a 409 with 1 still left. Write them in this order and run them together | The last one is red, and by itself it's green. Open `signups.txt` and there's the “Lin” your tests wrote. You can say how both of these came about |
| 3 | Write a `client` fixture. Before each test, the courses and the list go back to how they were, and the book is swapped for a fake | All four are green. Change the order of a few and they still are. Run twice more, and `signups.txt` hasn't gained a line |
| 4 | Without changing `main.py` or touching the computer's clock, try two days. On 31 January 2030 you can still sign up, and on 1 February it's a 409 | All six are green. You can say why you try the last day itself and not only a day after it |
| 5 | Have the AI name three changes. Break `main.py` one change at a time. Each time guess which test will go red, run it, then put it back. One of them leaves everything green. Add a test for it | For the first two, a test goes red. For the third, with your new test, broken is red and mended is green. It ends with `7 passed` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with `TestClient(main.app)`, a customer who doesn't need a network. You use it like `fetch`, except that these are ordinary functions and there's no `await`. The file's name and the functions' names both have to start with `test_`. If I've never written one, show me another first:

```python
from fastapi.testclient import TestClient

import shop

client = TestClient(shop.app)


def test_opening_hours():
    answer = client.get("/hours")
    assert answer.status_code == 200
    assert answer.json()["open"] == "09:00"
```

The essential point: break it once on purpose and see whether it goes red. A test that has never been red may not be looking at anything. Hints in order: `uv run pytest`, in the folder with `main.py`. In the report, `>` is the line where it stopped and `E` shows the two sides. With `==` and no `assert`, it's green forever.

Ask before moving on: Why compare only the name, and not the whole answer?

Listen for: You can do either. Compare the whole thing and it goes red when somebody adds a box, which is sometimes just what you want. Decide what you've promised people, then decide what to compare.

**Step 2**

Have me write all three in this order, and don't solve the red one yet. The essential point: the tests share one `main`. The one before signed up for the last place, so when the next arrives there isn't 1 any more. To run one alone, `uv run pytest -k full`, where what follows `-k` is part of a name. Have me use these names, which makes things easier to talk about later: `test_no_such_course`, `test_signup_takes_a_seat` and `test_full_course_changes_nothing`. Hints in order: signing up is `client.post("/signups", json={…})`. Make it a small function, `signup(course_id, people=1)`, and use it in all three places. After the 409, ask for `/courses/3` once more. Which two numbers is the red line talking about? The status code is still 409 and nothing's wrong with that. The red one is the line after it: 0 places, not 1.

Ask before moving on: Swap the order of the two tests and it's all green. Isn't that enough?

Listen for: It looks green and the trouble's still there. Later somebody adds one in the middle, it goes red again, and it's hard to find.

**Step 3**

Start with this: a fixture is what's done before opening. A test puts its name in the parameters and gets what it prepared. The essential point: before the `yield` is getting ready, and after it is clearing up. In the roster `app.dependency_overrides`, the original function goes on the left and the stand-in on the right. Hints in order: at the top of the file keep a copy of how things were, `SEATS = copy.deepcopy(main.courses)`. While getting ready, `main.courses[:] = copy.deepcopy(SEATS)`, and for the list `main.signups.clear()`. A fake book: `main.app.dependency_overrides[main.notebook] = lambda: io.StringIO()`. It acts like a file and only lives in memory. To clear up, `main.app.dependency_overrides.clear()`. Delete the `client` that was written outside, put `client` in the parameters of every test, and let the small function `signup` take it as well.

If I ask whether `main.courses = …` would do, let me try. `find_course` looks for that very name in `main`, so here it works. If another file had already taken the old list, it wouldn't be reached. `[:]` changes what's inside, which is safer.

Ask before moving on: Would copying just `list(main.courses)` do?

Listen for: No. The outer list is new, and the dictionaries inside are the same ones as before, so the places still get changed. That's why it's `deepcopy`.

**Step 4**

Give the request only, not how to write it. The essential point: `today` is a dependency. Swap it, and both `check_open` and `create_signup` get the made-up day. The day at the edge is the easiest one to get wrong, as `>` and `>=` only differ on that day. Hints in order: while getting ready, set today to some ordinary day, such as 15 January 2030, and the tests don't depend on the real clock. In a single test, swap it once more over the top of that. `lambda: date(2030, 2, 1)`, with `main.today` on the left and no brackets.

Ask before moving on: If you don't fix the date and use the real today, it's green now as well. What's bad about that?

Listen for: When February 2030 comes, the tests go red by themselves without anybody touching the code.

**Step 5**

Give me these one at a time, not all three together, and don't say beforehand which one nobody's watching:

1. In `check_open`, change `>` to `>=`. The test for the last day itself should go red.
2. In `create_signup`, move the line that takes the places above the `if`. `test_full_course_changes_nothing` should go red, and others may as well.
3. In `cancel_signup`, change `+= signup["people"]` to `+= 1`. This should leave everything green, because nobody has tested cancelling yet.

The essential point: if it's broken and still all green, no test is watching that spot. The new test has to be red on the broken code first, and then green on the good code. Hints in order: to cancel you have to sign up first and get its `id`. Why doesn't it show with 1 person? Sign 2 people up and cancel. How many places should there be? If I've already written a test for cancelling, do the third one all the same, and see whether mine signs up 1 person or 2.

Ask before moving on: Does every line need a test watching it?

Listen for: No. Start with what you've promised people, and the places where nobody would notice if it broke.

### Quick check answers (for the AI only)

1. That neither the places nor the list have changed.
2. The one before changed something and didn't put it back.
3. Break the thing it's looking at, on purpose, and see whether it goes red.

### Common mistakes (for the AI only)

- Typing `pytest` and being told there's no such command, or no `fastapi`. Put `uv run` in front.
- Writing the tests as `async def` with `await client.get(…)`. With `TestClient` it's an ordinary `def`.
- It says `httpx2` or `httpx` is missing. `TestClient` needs it. It comes along with `fastapi[standard]`. If only `fastapi` was installed, run `uv add --dev httpx2`.
- `dependency_overrides[main.today()]`, with extra brackets, which swaps nobody.
- Changing the number in a test to make it green. Think first. Is the code wrong, or has the promise changed?
- Forgetting to put something back after breaking it. After each one, undo it at once, run again, and only go on when it's green.

### Explain it back

AI has written you twenty tests and they're all green. What two things do you do before merging? How do you test an endpoint that depends on today's date?

For the AI only: see whether any of them test the paths where it can't be done, and whether anything changed after a failure. Then break the code on purpose in a few places and see whether they go red. For the date, put it in a dependency, and in the test override it with dependency_overrides to return a fixed day. Then you can check the last day and the day after without touching the clock.

### Next

Connect a database with SQLModel.
