---
name: Dependency injection with Depends
line: Check the pass at every door and there’s always one door that forgets.
need: FastAPI endpoints that answer 404 and 409, and having used `Annotated`
time: 45 min
out: A few shared jobs written once, called in by whichever endpoint needs them
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

When the gym first opened it had no front desk. The person at the pool door checked your card. The person at the yoga room checked it again, and there was one more at the sauna. All three were very thorough, and all three did it a little differently.

Then they added a table tennis room. Nobody mentioned cards to the person looking after it. It was a very popular room for about a month.

### Put in a front desk

It goes the same way once you have a few endpoints. The first lines of each are much alike: see who it is, look for the thing, turn them away if it isn’t there. Copying that once is no trouble. Copy it ten times and the trouble comes later, when it has to change, or when a new endpoint goes in and somebody forgets to copy.

FastAPI’s way is to put in a front desk. Write the shared job as a function, and any room that needs it says so in its parameters.

```python
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

cards = {"A17": {"name": "Omar", "visits": 3}, "B02": {"name": "Tess", "visits": 0}}


def current_member(card: Annotated[str | None, Header()] = None):
    print("Front desk: checking a card")
    if card not in cards:
        raise HTTPException(status_code=401, detail="Please get a card at the front desk first")
    return cards[card]


Member = Annotated[dict, Depends(current_member)]


@app.get("/pool")
def pool(member: Member):
    return f"{member['name']}, the water's 27 degrees"


@app.get("/yoga")
def yoga(member: Member):
    return f"{member['name']}, you've been {member['visits']} times this month"
```

`current_member` is the front desk. `Depends(current_member)` says that before anyone goes into this room, run that first, and put whatever it hands back into `member`.

Like an endpoint, it takes things from the request by itself. `Header()` here means from the request headers, under the name `card`:

`curl -H 'card: A17' http://127.0.0.1:8000/pool`

You get “Omar, the water’s 27 degrees”. Without a card you get a 401 and “Please get a card at the front desk first”, and not a line of `pool` has run. If the front desk says no, nobody gets into the room.

`Member` is a short name for that long string. Write it once and use it everywhere. When you open a new room, put `member: Member` in its parameters and the card check comes with it.

There’s a rather grand name for this, dependency injection. Take it apart and it only means this. I don’t go and fetch what I need. I write down what I want, and somebody puts it in my hand.

### You give the name, it makes the call

What goes after `Depends` is the function’s name, without brackets.

Write `Depends(current_member())` and you’ve called it yourself, before opening time, and given it whatever came of that one call. The shop isn’t open yet. Who’d have a card? If you’re lucky you get an error on the spot, saying this isn’t something that can be called.

It’ll look familiar if you’ve written React. `onClick={save}` and `onClick={save()}` differ by the same pair of brackets.

There’s something easy to miss at the other end too. Write only `member: dict`, leave out the `Depends` half, and FastAPI takes it for a request body that the other side should have sent. It answers 422 and says it’s missing. They wanted a look at the pool, so why would they send a body? The front desk was never called at any point, and nobody will tell you so.

### What’s lent has to come back

Some jobs come in two halves. You hand over a towel on the way in and take it back on the way out. The front desk has no say in what goes on in the room, but the towel has to come back.

This goes after the piece above:

```python
def lend_towel(member: Member):
    print("Front desk: a towel for " + member["name"])
    try:
        yield "a white towel"
    finally:
        print("Front desk: towel's back")


@app.get("/sauna")
def sauna(member: Member, towel: Annotated[str, Depends(lend_towel)]):
    print("Sauna: door open")
    return f"{member['name']}, here's {towel}"
```

Go once with card A17 and this is what the terminal prints:

```text
Front desk: checking a card
Front desk: a towel for Omar
Sauna: door open
Front desk: towel's back
```

`yield` hands the towel over and the function stops there and waits. When whatever’s going on in the room is over, it carries on from where it stopped. Because it’s in `finally`, the towel’s collected even if something goes wrong in there.

In a real project the towel is a file, or a connection to a database. Borrow without giving back and nothing shows for the first few days. Then comes the day they’re all out on loan, and nobody at all can get in.

Normally it’s collected after the answer has been sent. If it really has to be collected before that, write `Depends(lend_towel, scope="function")`.

### One look at the card for each visitor

Go back and count what was printed just now. `sauna` wants a `member`, and `lend_towel` wants a `member`, yet “checking a card” is there only once.

A dependency can have dependencies of its own, layer upon layer. Within one request, once a function has been called its result is kept, and the next one to ask gets the same thing. When another visitor comes in, it starts again.

So don’t be afraid of splitting things up small. Ten places can all want to know who it is, and it’s still only looked up once.

### Only a check, nothing to hand over

Some checks are over once they’ve passed, and there’s nothing to take away. On a day when the water’s off, say, none of the wet rooms open. A thing like that doesn’t need a parameter. Write it in the decorator: `@app.get("/pool", dependencies=[Depends(water_is_on)])`. Nobody wants what it hands back, and any error it raises counts as usual.

Whichever kind you use, don’t cram too much in. If the front desk even decides what music’s on at the pool, the people in the rooms have to keep running out to ask. Something only one endpoint uses should stay in that endpoint, where it’s easiest to find.

### Ways the front desk gets muddled

| You see | Most likely |
|---|---|
| `is not a callable object` as soon as it starts | There’s an extra pair of brackets inside `Depends`. |
| 422, saying something’s missing that you never meant anyone to send | You forgot `Depends` and wrote only the type. |
| None of the endpoint’s code ran, yet the file was opened once | That’s right. If what they sent isn’t good enough, the dependencies have still run, and the clearing up runs too. |
| You call `pool()` yourself and it says an argument’s missing | It’s FastAPI that puts things in your hand. Go round it and you have to do that yourself. |

When you connect a database, and each request borrows a connection, that’s the `yield` kind. When people sign in and you need to know who’s here now, that’s the front desk checking a card. And it turns out to be handy for writing tests. You can have somebody else fill in at the front desk for a while, and the people in the rooms never know.

## Topic · Dependency injection with Depends

### Before we start

1. In the endpoints you've written, are there any lines you copy into every one?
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

Open the folder in VS Code. If you've been following along, `main.py` should already have what's below. Compare them. The list has to be the same, and extra rules and routes can stay. If you haven't, save this as `main.py`. If there's already a file with that name and it doesn't match, rename the old one `main-old.py` first:

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="Course signup")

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


@app.get("/courses/{course_id}")
def get_course(course_id: int):
    return find_course(course_id)


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1
    note: Annotated[str | None, Field(max_length=100)] = None


signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    course = find_course(signup.course_id)
    if signup.people > course["left"]:
        raise HTTPException(status_code=409, detail=f"Not enough places, {course['left']} left")
    course["left"] -= signup.people
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    return saved


@app.delete("/signups/{signup_id}", status_code=204)
def cancel_signup(signup_id: int):
    for signup in signups:
        if signup["id"] == signup_id:
            signups.remove(signup)
            find_course(signup["course_id"])["left"] += signup["people"]
            return
    raise HTTPException(status_code=404, detail="No such signup")
```

Run `uv run fastapi dev`, leave it running and try things at `http://127.0.0.1:8000/docs`. Each time you save, the places and the list go back to the start, so do the tries within one step one after another and don't change the code in between. Use this to sign up, and change the course id as the steps say:

```json
{ "name": "Lin", "course_id": 3, "people": 1 }
```

### Quick checks

1. (Step 1) Why is it `Depends(find_course)` and not `Depends(find_course())`?
2. (Step 3) During one signup, two places need `today`. How many times does it run?
3. (Step 4) A dependency uses `yield`, and the endpoint answers 409. Does what comes after the `yield` still run?

### Goals

- Write a job that several endpoints share as one dependency, give it a short name with `Annotated` and use it everywhere.
- Hang something that only checks, and hands nothing over, on the decorator.
- Use `yield` to make sure what's borrowed comes back.

### Leave out

Signing in and the current user, database connections (each has a topic later on), dependencies written as classes, and one dependency for the whole app.

### References

<https://fastapi.tiangolo.com/tutorial/dependencies/>
<https://fastapi.tiangolo.com/tutorial/dependencies/sub-dependencies/>
<https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/>
<https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add `/courses/{course_id}/signups`, which returns the people signed up for that course. Write it the old way first. Then turn “find the course by id” into a dependency and use it in both | `/courses/9` and `/courses/9/signups` are both 404. Neither function has `course_id` in its brackets any more, and `/docs` still asks for it in both |
| 2 | Set a last day, `LAST_DAY`, 31 January 2030. Write `today` and `check_open`. After that day, signing up and cancelling are both 409. Try it with the date changed to 2020, then change it back | After the last day: signing up and cancelling are both 409 and say when it closed. The list is still a 200. Not a line was added inside `create_signup` or `cancel_signup` |
| 3 | Record the day on each signup, using `today` as well. Print “looked at the calendar” inside `today` and sign up once | What comes back has `on`, with today's date. “looked at the calendar” is in the terminal only once. You can say which two places asked for it |
| 4 | For each signup that goes through, add a line to `signups.txt`. A dependency with `yield` opens and closes the book, and prints a line for each. Sign 1 person up for Coding, then 1 more | First a 201, then a 409. Both times the terminal shows it opening and closing. `signups.txt` has only one line, and you can read the name in it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write the new one the old way first and see which line I copied. The essential point: a dependency is an ordinary function. FastAPI calls it for you and puts what it hands back into the parameter. The `course_id` it needs is taken from the address by FastAPI too. If I've never written one, show me another first:

```python
from typing import Annotated

from fastapi import Depends


def page_size(size: int = 20):
    return min(size, 100)


@app.get("/books")
def list_books(size: Annotated[int, Depends(page_size)]):
    return {"size": size}
```

Hints in order: not a character of `find_course` has to change. Give it a short name, `Course = Annotated[dict, Depends(find_course)]`, below the function. Write the parameter as `course: Course` and use it straight away inside. Leave `find_course(signup.course_id)` in `create_signup`, because that id is in the request body and not in the address. The same function can be called by you or by FastAPI, whichever suits.

Ask before moving on: Suppose the new one forgot to find the course and went straight to picking from the list. What would `/courses/9/signups` give?

Listen for: A 200 and an empty list. It looks like “nobody's signed up yet”, when there's no such course at all.

**Step 2**

Start with `today`. It's one line and hands back `date.today()`. A function of its own looks like too much now, but “Test your endpoints” will make use of it. The essential point: `check_open` has a dependency too, because it needs `today`. When a check only has to pass and there's nothing to take, it goes in the decorator: `dependencies=[Depends(check_open)]`. Hints in order: `from datetime import date`, and `LAST_DAY = date(2030, 1, 31)`. `Today = Annotated[date, Depends(today)]`, and `check_open` takes `day: Today`. Two dates can be compared directly. If it's no good, raise a 409.

Ask before moving on: It's past the last day and somebody sends an empty `{}`. Do they get a 422 or a 409?

Listen for: A 409. The dependency runs first, and once it raises, nobody gets round to saying what's wrong with the form.

**Step 3**

Give the request only, not how to write it. The essential point: within one request the same dependency runs only once, and later ones get the same result. The next request runs it again. Hints in order: give `create_signup` one more parameter, `day: Today`. Put it in `saved` under the name `on`. Count how many times the line shows in the terminal. The server looks up `day` for itself and nobody sends it. Have me look at `/docs` and see that it isn't among the things to fill in.

Ask before moving on: Why not have the front end send the date?

Listen for: Their clock may be wrong, and they can write whatever they like. If it's for the server to say, don't ask somebody else.

**Step 4**

Start with this: a file that's been opened has to be closed. Close it on the endpoint's last line and any error on the way means it never gets that far. The essential point: before the `yield` it opens, the `yield` hands over the book, and the closing is in `finally`. It opens once and closes once for each request. Hints in order: `open("signups.txt", "a", encoding="utf-8")`, where `"a"` carries on at the end. Write the parameter as `book: Annotated[TextIO, Depends(notebook)]`, with `TextIO` from `typing`. Put `book.write(…)` after the places are taken and the list has the name, with `\n` at the end. Writing to `signups.txt` won't restart the server, which only watches `.py` files. Use made-up names in it.

Ask before moving on: Take out `try` and `finally` and write the closing straight after the `yield`. Normally that closes it too. So what's the difference?

Listen for: When the endpoint raises an error, it comes out at the `yield`, and the lines after it don't run. `finally` runs whatever happens.

### Quick check answers (for the AI only)

1. Without brackets you give FastAPI the function, and it calls it for each request. With brackets you call it yourself, once, while starting up.
2. Once.
3. If it's in `finally`, yes.

### Common mistakes (for the AI only)

- `is not a callable object` at the start: there are extra brackets inside `Depends`.
- Writing `dependencies=[check_open]` in the decorator. That gives an error at the start too. It has to be `Depends(check_open)`.
- Writing only `day: date` for the parameter. FastAPI thinks the other side should send it, and answers 422 with `query` and `day` in `loc`.
- Putting `Course = …` above `find_course`, which gives a `NameError`. The short name goes after the function.
- Splitting off two or three lines used in one place only, just to use a dependency. Readers have to jump about to find them, and it isn't worth it.

### Explain it back

Ten endpoints all have to find the course first. How would you write that? If the rule for finding one changes some day, how many places do you change? What does Depends do in FastAPI?

For the AI only: write it as one dependency and use it once in the parameters of each. If the rule changes, only that function changes, and a new endpoint gets it by naming the parameter, without copying anything. Depends tells FastAPI to run a function before the endpoint and pass in the result. It suits things many endpoints share, like loading a record or opening a file, and with yield it also cleans up afterwards.

### Next

Test your endpoints: somebody else can fill in at the front desk for a while.
