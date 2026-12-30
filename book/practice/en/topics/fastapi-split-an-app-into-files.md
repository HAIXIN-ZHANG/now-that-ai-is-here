---
name: Split an app into files
line: You want the sticky tape, and up come three contracts.
need: A few FastAPI endpoints of your own, and having used Depends
time: 45 min
out: A signup API taken apart into files, with not a word changed from the outside
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

There’s one in most kitchens, usually the third drawer down. Sticky tape, batteries, instruction booklets, the lease, two keys to nobody knows what. It’s all in there.

While there isn’t much in it, it’s the most useful drawer in the house. Later on you want the tape, and the first thing you find is the lease.

`main.py` grows up the same way. At a hundred lines you can see to the bottom, and that’s lovely. By eight hundred you go to change something in signups, your finger slips, it scrolls too far, and what you’ve changed is courses.

### One drawer for each thing

Taking it apart doesn’t mean cutting it into pieces by number of lines. It means putting together what gets changed together. Tools with tools, papers with papers.

FastAPI has something ready for each drawer, called `APIRouter`. It looks much like `app`, with `get` and `post` and the rest, only it can’t open for business by itself. It doesn’t count until it’s fitted to `app`.

Here’s a folder called `home`. First the things themselves, in `home/drawers.py`:

```python
tools = {"tape": "Tape, half a roll left", "scissors": "Scissors, one point's snapped off"}
```

The endpoints that look after tools, in `home/tools.py`:

```python
from fastapi import APIRouter, HTTPException

from home.drawers import tools

router = APIRouter(prefix="/tools", tags=["Tools"])


@router.get("")
def list_tools():
    return tools


@router.get("/{name}")
def find_tool(name: str):
    if name not in tools:
        raise HTTPException(status_code=404, detail="It's not in the drawer")
    return tools[name]
```

Last comes `home/main.py`, which is so short it’s a little embarrassed:

```python
from fastapi import FastAPI

from home import tools

app = FastAPI()
app.include_router(tools.router)
```

`prefix="/tools"` is the label on this drawer, and every address inside goes after it. That’s why inside you write `""` and `"/{name}"`, without repeating `/tools`.

`tags` is for `/docs`, where everything from the same drawer is listed together.

`include_router` fits the drawer into the cupboard. Forget that line and the code’s sitting there perfectly well while the address is a 404. There’s no error, and nobody mentions it.

Some drawers want a lock on the whole thing. For the endpoints that look after papers, you have to be signed in for all of them, so write it on the drawer: `APIRouter(prefix="/papers", dependencies=[Depends(who)])`. Every one inside gets checked, and new ones can’t slip past either. If only one or two need checking, write it on those. Otherwise nobody can open the drawer at all.

### Where does it start looking?

Read `from home.drawers import tools` as: from `drawers.py` in the `home` folder, take `tools`.

Where does it look for `home`? From wherever you typed the command. Stand outside `home` and run it, and it can see `home`. Go at it from the inside with `python home/main.py` and it starts looking within `home`. There’s no other `home` in there, so it says `No module named 'home'`.

An empty `__init__.py` in the folder means that this whole folder is a package. FastAPI’s command uses it to tell which level the package starts from.

### After you. No, after you

Halfway through, this is the one you’re most likely to meet:

`cannot import name 'app' from partially initialized module`

The first line of `main.py` says, I want `tools.py`. So the program goes to read `tools.py`. The first line of `tools.py` says, I want `app` from `main.py`. But only one line of `main.py` has been read so far, and there’s no `app` yet.

Two people in a doorway, each letting the other go first, and neither of them gets through.

Changing the order isn’t the answer. See what it is they both want, take it out, and put it in a file of its own. Everybody goes there to get it, and that file doesn’t go looking for anybody. `drawers.py` above is one of those.

The arrows only point one way. `main` looks for the drawers, the drawers look for what’s shared, and what’s shared never looks back.

### There can only be one of each thing

There’s another mistake, one that gives no error. Two files each have `signups = []`. They look the same, and they’re two different books. You write it down in this one and open that one, and it’s always empty.

Only when it’s been `import`ed is it the same one. Once you have it, you can add things and take things out. Writing `signups = [...]` won’t do. That sticks the name in your hand onto a new book, while everybody else is still holding the old one.

### When to split

You don’t need seven or eight folders laid out from the start. With only three endpoints, splitting them means that a reader has to open four more files to follow one thing.

These are the usual signs. You have to search to find anything. Two people keep changing the same file. In one file there are a few parts that never get changed together.

When you do split it, don’t add anything new. Afterwards it should look exactly the same from the outside. If you move house and renovate at the same time and something goes missing, you won’t know which of the two lost it.

The two keys to nobody knows what got kept in the end. They have a drawer to themselves, with a label: don’t know.

## Topic · Split an app into files

### Before we start

1. Roughly how many lines is the longest file you've written? To find something in it, do you scroll or search?
2. Do you still have the `fastapi-signup` folder? Which files are in it now?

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

Open the folder in VS Code. Save this as `whole.py`. It's how things were before the split. Keep it to compare with, and don't change it from start to finish:

```python
from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Course signup")

LAST_DAY = date(2030, 1, 31)

courses = [
    {"id": 1, "name": "English", "left": 3},
    {"id": 2, "name": "Maths", "left": 0},
    {"id": 3, "name": "Coding", "left": 1},
]
signups = []


class SignupIn(BaseModel):
    name: str
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1


def find_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course
    raise HTTPException(status_code=404, detail="No such course")


def check_open():
    if date.today() > LAST_DAY:
        raise HTTPException(status_code=409, detail=f"Signing up closed on {LAST_DAY}")


Course = Annotated[dict, Depends(find_course)]


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/courses")
def list_courses():
    return courses


@app.get("/courses/{course_id}")
def get_course(course: Course):
    return course


@app.get("/courses/{course_id}/signups")
def list_course_signups(course: Course):
    return [signup for signup in signups if signup["course_id"] == course["id"]]


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups", status_code=201, dependencies=[Depends(check_open)])
def create_signup(signup: SignupIn):
    course = find_course(signup.course_id)
    if signup.people > course["left"]:
        raise HTTPException(status_code=409, detail=f"Not enough places, {course['left']} left")
    course["left"] -= signup.people
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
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

Save a `compare.py` too. It checks the old and new addresses against each other one by one, and tells you what's missing and what's extra:

```python
from app.main import app as new
from whole import app as old


def routes(app):
    return {
        f"{method.upper()} {path} → {', '.join(work['responses'])}"
        for path, methods in app.openapi()["paths"].items()
        for method, work in methods.items()
    }


before, after = routes(old), routes(new)
for route in sorted(before - after):
    print("Missing", route)
for route in sorted(after - before):
    print("Extra", route)
print(f"There were {len(before)}, and {len(before & after)} match")
```

This is how it should be split. Everything new goes in the `app` folder, and the two `__init__.py` files are empty:

```text
fastapi-signup/
├── whole.py
├── compare.py
└── app/
    ├── __init__.py
    ├── main.py
    ├── data.py
    ├── dependencies.py
    └── routers/
        ├── __init__.py
        ├── courses.py
        └── signups.py
```

### Quick checks

1. (Step 1) In an `APIRouter(prefix="/courses")`, what path do you write for “all the courses”?
2. (Step 2) `main.py` wants `courses.py`, and `courses.py` wants `main.py`. What happens?
3. (Step 3) After `from app.data import signups`, you write `signups = []` to empty it. Do the other files notice?

### Goals

- Split files by subject with `APIRouter`, then fit them back into `app`.
- Read `No module named` and a circular import, and know what to move.
- Prove after the split that nothing has changed from the outside.

### Leave out

Layers for the whole app (service, repository and names like that), publishing a package, and version numbers for an API.

### References

<https://fastapi.tiangolo.com/tutorial/bigger-applications/>
<https://fastapi.tiangolo.com/fastapi-cli/>
<https://docs.python.org/3/tutorial/modules.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make the folders and split off the courses first. The three courses go in `data.py`, finding one goes in `dependencies.py`, and the three endpoints starting with `/courses` go in `routers/courses.py`. `main.py` fits those in and keeps `/health` | `uv run python compare.py` says “4 match”, and the three that are missing all belong to `/signups` |
| 2 | Put `from app.main import app` at the top of `courses.py` on purpose, read the error, and take it out. Then split off signups as well | You can say who's waiting for whom. `compare.py` says “7 match”, with none missing and none extra |
| 3 | Get `uv run fastapi dev` to find the right one without a file name, then really sign somebody up | The terminal says `app.main:app`. After signing up for Coding, that person is in `/courses/3/signups` and `/courses/3` has 0 left |

### Tutor notes and answer key (for the AI only)

From start to finish we only move things and don't change them. If I feel like improving something on the way, write it down to one side and talk about it after the split.

**Step 1**

Have me close the code and sort what's in `whole.py` into a few piles, and say why I'd sort it like that. The essential point: `@app.get` becomes `@router.get`, and the part of the address that's in the prefix comes off. Type every command standing in `fastapi-signup`. Hints in order: `router = APIRouter(prefix="/courses", tags=["Courses"])`. The path for “all the courses” is `""`. Write `"/"` and the address becomes `/courses/`, and `compare.py` will say one's missing and one's extra. In `main.py`, `from app.routers import courses` and then `app.include_router(courses.router)`. Put `signups = []` and `LAST_DAY` in `data.py` now too, as the courses side needs the list.

Ask before moving on: Why doesn't `find_course` go in `courses.py`?

Listen for: Signups needs it as well. If it lived with the courses, signups would have to go and ask courses for it. In a shared place, neither side has to look for the other.

**Step 2**

Have me guess whether there'll be an error before adding that line. The essential point: read up from the very bottom of the error. The files it passes through form a ring, and that ring is the answer. Hints in order: signups needs four things, `signups`, `find_course`, `check_open` and `SignupIn`. The first three come from the shared places. Only signups uses `SignupIn`, so that goes along with it. The two things `main.py` imports are files, so write `courses.router` and `signups.router`. With two lines of `from … import router`, the second covers the first. The list that `routers/signups.py` takes from `app.data` is called `signups` too, and that does no harm. The file's the file and the list's the list. If it looks muddling, rename the list, on both sides together.

Ask before moving on: Every signup and every cancellation has to check whether it's closed. Could `check_open` hang on the whole `router`?

Listen for: You can write it, `APIRouter(dependencies=[…])`, but then looking at the list gets stopped as well. `compare.py` won't notice that, as it only compares addresses and status codes.

**Step 3**

Have me type plain `uv run fastapi dev` first and see what comes after `Using import string` in the terminal. If `main.py` is still there from the earlier topics, that's the one it starts. The essential point: without a file name, it looks for a `main.py` right in front of it first, and only later gets to `app/main.py`. Put it in `pyproject.toml` and it needn't guess:

```toml
[tool.fastapi]
entrypoint = "app.main:app"
```

Hints in order: before the colon is which file, written as in an `import`, with dots and not slashes. After it is which name inside. To sign up, `{ "name": "Lin", "course_id": 3 }`. If the list is empty, see whether two files both have `signups = []`. After changing `pyproject.toml`, to run some other file just give its name, as in `uv run fastapi dev whole.py`.

Ask before moving on: `compare.py` says all seven match. Why still sign somebody up for real?

Listen for: It only looks at which addresses there are, not at whether they do the right thing. If two files each used their own list, it would still say everything matched. If there are tests, running those is the least trouble.

### Quick check answers (for the AI only)

1. An empty one, `""`.
2. An error as soon as it starts, about taking something from a module that hasn't finished being read. That's a circular import.
3. No. They're still holding the old one. To empty it, use `signups.clear()`.

### Common mistakes (for the AI only)

- `No module named 'app'`: it was run from inside the `app` folder, or as `python app/main.py`. Go back to `fastapi-signup`. To run one of the files inside by itself, use `uv run python -m app.main`.
- `A path prefix must not end with '/'`: there's an extra slash at the end of the prefix.
- `Prefix and path cannot be both empty`: the path is `""` and the prefix was forgotten.
- The address is a 404 and the code's clearly there: `include_router` was forgotten.
- The prefix is there and it's written again inside, so the address became `/courses/courses`.
- Tests from earlier say `import main` and are still testing the old one. Change them to take it from `app`.

### Explain it back

A colleague has split a project into twelve files of twenty lines each. Is that good? What do you go by? How do you fix a circular import?

For the AI only: see whether things that change together are together. If one small change means opening five files, it's been chopped up too far. If people keep bumping into each other in the same file, it hasn't been split enough. The number of lines doesn't tell you. For a circular import, look at what both files need and move that into a third file that imports neither of them. Then the imports only go one way: main imports the routers, and the routers import the shared code.

### Next

Background tasks and their limits: answer first, then take your time over the letter.
