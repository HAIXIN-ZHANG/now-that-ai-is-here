---
name: Validation rules and error messages
line: Somebody signed up minus three people, under a name made of three spaces. The system said well done.
need: A model for a request body, written with Pydantic
time: 45 min
out: A form that keeps to the rules, and a few warnings people can understand
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

At the entrance to the roller coaster there’s a board with a line painted across it. A small boy backs up against it and stands very straight. The top of his head is a finger short of the line.

If the person on the gate only says “no”, he’ll stand there, and so will the whole queue behind him. If they say “one more centimetre, come back next year”, he feels the top of his head and goes. He has one last try on tiptoe first.

Stopping somebody is one job. Telling them why is another. When you write an API you have both.

### A whole number can still be silly

The form wants height as a whole number. `-5` is a whole number, and so is `99999`. It wants text for the nickname, and three spaces are text. The types are all right and none of it makes sense.

The rules have to be written separately:

```python
from typing import Annotated

from fastapi import FastAPI
from pydantic import BaseModel, Field, StringConstraints, field_validator

app = FastAPI()


class Rider(BaseModel):
    nickname: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=12)]
    height_cm: Annotated[int, Field(ge=120, le=200)]
    bag: str | None = None

    @field_validator("bag")
    @classmethod
    def no_umbrella(cls, value: str | None) -> str | None:
        if value and "umbrella" in value:
            raise ValueError("No long umbrellas on the ride. Leave it at the entrance")
        return value


@app.post("/riders")
def board(rider: Rider):
    return {"welcome": rider.nickname}
```

In `Annotated[int, Field(ge=120, le=200)]` the type comes first and the `Field` after it is the rule. `ge` is greater than or equal to, and `le` is less than or equal to, so this is 120 to 200 with both ends included. Without the equals they’re `gt` and `lt`. For text you mostly want `min_length` and `max_length`, which count characters.

The nickname uses `StringConstraints` because it can do one thing more. `strip_whitespace=True` takes the spaces off both ends before it counts. Tidy up three spaces and you have nothing left, which doesn’t get past `min_length=1`. What you receive in the function has been tidied too.

Older code writes `height_cm: int = Field(ge=120, le=200)`, and that works. The good thing about putting it inside `Annotated` is that the equals sign stays free for the default. You can tell at a glance which is the rule and which is what it counts as when nobody fills it in. Parameters in the address can have rules like these too. Only there, `Field` becomes FastAPI’s `Path` or `Query`.

### Rules you can’t measure

“No long umbrellas” can’t be said with a size or a length, so write a small function. `@field_validator("bag")` on top of it means it’s called when the `bag` box is checked.

The function receives what’s in the box. If it’s fine, hand the value back. If it isn’t, `raise ValueError(…)`, with something for a person to read inside the brackets. Two things are easy to forget. If you don’t hand the value back, the box turns into `None`. And the value may be `None` to begin with, because they didn’t bring a bag. Ask whether there is one before you go looking through it.

Just copy `@classmethod` and `cls` as they are. They say that this function belongs to the form itself and not to any one form that’s been filled in.

### By default it talks to programmers

Put 119 for the height and the other side gets a 422, with roughly these parts inside:

| Part | It says | What it’s good for |
|---|---|---|
| `type` | `greater_than_equal` | Which kind of mistake. It’s for code to recognise, and it isn’t likely to change. |
| `loc` | `["body", "height_cm"]` | Which box. |
| `msg` | `Input should be greater than or equal to 120` | A sentence of explanation. |
| `input` | `119` | What it received. |
| `ctx` | `{"ge": 120}` | The number from the rule. |

If several things are wrong at once there’s an entry for each, so nobody has to fix one to find out about the next. For the rules you wrote yourself, `type` is `value_error` and `msg` has `Value error, ` in front.

Put that on the page as it is and the boy won’t know what to do with it. There are two usual answers. The front end can take `type` and `loc` and choose its own words. Or the server can change them all before they’re sent. For the second, you tell FastAPI “from now on, when this happens, let me answer”, with `@app.exception_handler(RequestValidationError)` on top of a function. When you choose the words, go by `type` and not by `msg`. One day somebody will change a word in that sentence and you won’t match it any more.

Also, `input` sends whatever they typed back to them. With a height that’s nothing. With a password it isn’t so good. If you write the answer yourself, you can say only what needs saying.

It hasn’t been checked until both sides have checked it. The page can stop things first and save people a trip. The one on the server can’t be left out, because anybody can go round the page and send things straight in.

### What shouldn’t be on the form

Whether you’re tall enough can be seen from the form. Whether there’s a seat free on this ride can’t. You have to look up at the ride.

Anything you’d have to look elsewhere for, such as how many places are left or whether this person has already signed up, stays out of the model. The form only says whether this one sheet is filled in sensibly. If it is, the code after it goes and asks, and if the answer’s no it uses a different status code. Mix them together, and every time the model checks something it has to go through the database first.

Don’t get too pleased with your rules, either. At least three letters in a name sounds reasonable, until along comes Jo. If you’re not sure, leave it a bit loose. People you’ve shut out don’t come back to tell you.

As for the line, it’s still painted at one metre twenty. Tiptoe doesn’t count.

## Topic · Validation rules and error messages

### Before we start

1. What's the most infuriating error message you've ever had while filling in a form?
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
from pydantic import BaseModel

app = FastAPI(title="Course signup")

courses = [
    {"id": 1, "name": "English", "day": "sat", "left": 3},
    {"id": 2, "name": "Maths", "day": "sun", "left": 0},
    {"id": 3, "name": "Coding", "day": "sat", "left": 1},
]


@app.get("/courses")
def list_courses(day: str | None = None, open_only: bool = False):
    """All the courses. Pick a day, or only the ones with places left."""
    found = courses
    if day is not None:
        found = [course for course in found if course["day"] == day]
    if open_only:
        found = [course for course in found if course["left"] > 0]
    return found


@app.get("/courses/count")
def count_courses():
    return {"count": len(courses)}


@app.get("/courses/{course_id}")
def get_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course


class SignupIn(BaseModel):
    name: str
    course_id: int
    people: int = 1
    note: str | None = None


signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups")
def create_signup(signup: SignupIn):
    saved = {"id": len(signups) + 1, **signup.model_dump()}
    signups.append(saved)
    return saved
```

Run `uv run fastapi dev` and leave it running. Send things from `http://127.0.0.1:8000/docs`: open `POST /signups`, press `Try it out`, replace what's in the box and press `Execute`. Each time you save, the list is empty again.

Keep this bad one ready. You'll use it again and again:

```json
{ "name": "   ", "course_id": 1, "people": -3 }
```

### Quick checks

1. (Step 2) Which numbers does `Field(ge=1, le=4)` allow?
2. (Step 3) In a check you write yourself, what has to happen at the end when the value is fine?
3. (Step 4) To put the errors in your own words, do you go by `type` or `msg`?

### Goals

- Give each box a smallest value, a largest value and a length, and take the spaces off both ends.
- Write a rule of your own, with a message that explains it.
- Read every part of a 422 and turn it into something for the person using the site.

### Leave out

Whether there are enough places (“Status codes and HTTPException” covers it), rules where two boxes depend on each other, and messages in two languages.

### References

<https://fastapi.tiangolo.com/tutorial/body-fields/>
<https://pydantic.dev/docs/validation/latest/api/pydantic/standard_library_types/>
<https://pydantic.dev/docs/validation/latest/concepts/validators/>
<https://pydantic.dev/docs/validation/latest/errors/validation_errors/>
<https://fastapi.tiangolo.com/tutorial/handling-errors/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Send the bad one, then look at `/signups` | It's a 200 and there really is one more in the list. You can point to the two things that make no sense and say why the types didn't stop them |
| 2 | With the spaces taken off, a name is 1 to 30 characters. People is 1 to 4. A note is 100 characters at most. Send the bad one again, and a good one with spaces at both ends of the name | The bad one is a 422 listing `name` and `people` in one go. The good one is stored, with no spaces at the ends |
| 3 | Add a rule of your own: no web addresses in the note | A note with `http://example.com` is a 422 with your own sentence in it. One with no note still goes through |
| 4 | Change every error to `{"errors": [{"field": …, "message": …}]}`, in words anyone can follow | The bad one becomes two short lines, “can't be empty” for the name and “must be at least 1” for people. It's still a 422. `/courses/abc` has the same shape now |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with this: anybody can send something without going through the page, just as I'm doing now. The essential point: a type only says “a whole number” or “text”, and -3 and three spaces both pass. Hints in order: look at the status code. In the name stored in `/signups`, count what's between the quote marks. What happens if that number of people gets taken off the places left?

Ask before moving on: There are 3 places left. Take away -3. How many is that?

Listen for: 6. No error, and there are more places than before. That's worse than an error.

**Step 2**

Start with where the rule goes, in the second half of `Annotated[type, rule]`. The equals sign is kept for the default. If I haven't seen one, show me another first: `pages: Annotated[int, Field(ge=1)] = 1`. The essential point: `ge` is greater than or equal to and `le` is less than or equal to. To take off spaces, use `StringConstraints(strip_whitespace=True, …)`, which does that before it counts. Hints in order: add `from typing import Annotated` at the top, and take `Field` and `StringConstraints` from `pydantic` as well. For people, `Field(ge=1, le=4)`. The note's type is `str | None`, and the rule goes after it in the same way.

Ask before moving on: Two things are wrong. Does it tell you both at once or one at a time? What does that do for the person filling it in?

Listen for: Both at once. They don't have to fix one and send it again to find there's another.

**Step 3**

Start with this: rules you can't measure are written as functions. Show me the shape with another one:

```python
@field_validator("title")
@classmethod
def no_shouting(cls, value: str) -> str:
    if value.isupper():
        raise ValueError("Please don't write the whole title in capitals")
    return value
```

The essential point: if it's fine, `return value`. Forget that and the box becomes `None`. If it isn't, `raise ValueError`. Hints in order: the function goes inside the model, lined up with the boxes, and `field_validator` comes from `pydantic` too. The note may be `None`, so ask whether there is one first. To see whether one piece of text is inside another, use `in`.

Ask before moving on: If I send `"note": null`, does your function get called?

Listen for: Yes. A `null` was sent, and that counts as sending something. Only leaving it out altogether skips the call. So it has to look for `None` first.

**Step 4**

Start with this: when the check fails, FastAPI raises a `RequestValidationError`. We register a function and say that it answers this kind of error. Give me the frame and let me write the lines in the middle:

```python
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


@app.exception_handler(RequestValidationError)
async def show_errors(request: Request, exc: RequestValidationError):
    errors = []
    for error in exc.errors():
        ...
    return JSONResponse(status_code=422, content={"errors": errors})
```

`async def` follows the official example. Copy it for now, as there's a whole topic on it later. The essential point: go by `type`, not `msg`. The last thing in `loc` is the box. For kinds you haven't listed, have something general to fall back on. Hints in order: make a dictionary with the `type` on the left and your words on the right, and use `.get(…, "this isn't filled in properly")`. The bad one needs `string_too_short` and `greater_than_equal`, and something left out is `missing`. When `type` is `value_error`, your own sentence is in `str(error["ctx"]["error"])`. It's fine to type the 1 in “must be at least 1” directly. To take it from the rule, it's in `error["ctx"]["ge"]`.

Ask before moving on: Why don't we send `input` back too?

Listen for: They've only just typed it, and it's still on their page. If that box is a password one day, you'd be sending it again, and it might end up in a log.

### Quick check answers (for the AI only)

1. 1, 2, 3 and 4. Both ends count.
2. `return` the value.
3. `type`. It's made for programs to recognise. The wording of `msg` may change.

### Common mistakes (for the AI only)

- A tutorial uses `@validator` and `regex=`. Those are from an old version of Pydantic. Now it's `@field_validator` and `pattern=`.
- Your own function doesn't look for `None` first, so `"note": null` is a 500 and there's a `TypeError` in the terminal.
- Writing `people: Annotated[int, Field(ge=1, le=4)]` and losing the `= 1`, which makes the number required again.
- Putting “does this course exist” in the model. That means looking in the list, which isn't the form's job.
- `/docs` still shows the old shape for the 422. It doesn't know you've changed the answer. Leave it for this topic.

### Explain it back

The front end has already checked it. Can the server skip its own check? What makes a good validation error message?

For the AI only: no. Anybody can go round the page and send things straight in, and the two sides aren't always updated together. The front end checks to save people a trip, and the server's check is the one that counts. A good message says which field is wrong and what would be right, and lists every problem at once. It doesn't blame the user or give away internal details.

### Next

Response models: don't send the password back.
