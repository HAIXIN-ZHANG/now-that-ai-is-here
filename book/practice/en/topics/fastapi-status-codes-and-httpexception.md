---
name: Status codes and HTTPException
line: It said yes, of course. It hadn’t done a thing.
need: A FastAPI endpoint that takes a POST, using a Pydantic model
time: 40 min
out: A set of signup endpoints that tell the truth, with their own answers for full, not found and cancelled
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

You ring the library about a book. The voice is bright as anything. “Good morning! Yes, no worries at all!” You’re about to hang up when it goes on. “We haven’t got that one.”

You were told. It’s just that the first half had already cheered you up.

An API’s answer comes in two halves too. The status code is the tone of voice. 200 is “no worries” and 404 is “we haven’t got that”. The JSON after it is the words. It’s easy, writing a back end, to be a little dishonest without meaning to. The tone is always 200, and the bad news is tucked away in the words.

### The tone is for programs

People listen to the end of the sentence. Programs often only hear the first word.

A front end that asks with `fetch` will mostly look at `res.ok`, and that only recognises 200 to 299. Answer 200 with `{"error": "No such book"}` inside, and off it goes quite happily to draw the page, and draws an empty box. Monitoring often only counts status codes as well. All day long it’s 200, and all’s quiet.

These are the few you’ll use:

| Status code | It means | When |
|---|---|---|
| 200 | Fine | Found it, here you are |
| 201 | Done, and there’s a new one | A loan, a signup, a new account |
| 204 | Done, nothing to add | Deleted, cancelled |
| 404 | There’s no such thing | The id doesn’t match anything |
| 409 | You’re right to ask, but it can’t be done just now | All on loan, full, name taken |
| 422 | What you sent isn’t filled in properly | FastAPI answers it for you |
| 500 | Something broke at my end | An error nobody expected. You don’t write this one either |

The ones starting with 4 ask the other side to change the question, or to come back another time. The ones starting with 5 mean they don’t have to change anything. It’s yours to fix.

### Bad news is raised

```python
from fastapi import FastAPI, HTTPException

app = FastAPI()

books = [
    {"code": "sky", "title": "Clouds and What They're Up To", "copies": 1},
    {"code": "soup", "title": "A Hundred Ways with Soup", "copies": 0},
]


def find_book(code: str):
    for book in books:
        if book["code"] == code:
            return book
    raise HTTPException(status_code=404, detail="The library doesn't have this book")


@app.post("/loans/{code}", status_code=201)
def borrow(code: str):
    book = find_book(code)
    if book["copies"] == 0:
        raise HTTPException(status_code=409, detail="They're all out. Try again in a few days")
    book["copies"] -= 1
    return {"title": book["title"], "days": 14}
```

The code for when it goes well is written in the decorator: `status_code=201`.

When it doesn’t, `raise HTTPException(…)` with a status code and a sentence. The other side gets that status code, along with `{"detail":"The library doesn't have this book"}`.

`raise` throws something, it doesn’t hand it over. Once it’s thrown, nothing after it runs. FastAPI catches it outside and sends it off for you. So although `find_book` is only a little helper and not an endpoint, when it raises, `borrow` outside stops too. It won’t carry on down the page holding a book that doesn’t exist.

In Express you have to write `res.status(404).json(…)` and then a `return`, and if you miss the `return` it keeps going. Here one line does both.

Some people copy another framework and write `return {"error": "Not here"}, 404`. FastAPI doesn’t read it that way. It thinks you want to hand over two things, so it sends a list with a dictionary and a 404 in it. The status code is still the one for going well. It looks about right, and the tone’s all wrong.

### Ask first, then touch

The order inside `borrow` matters as well. Find the book, see how many are left, and only when nothing’s in the way take one off.

If you took one off first and then found it couldn’t be done, that copy would already be gone by the time you raised the error. Nobody’s going to put it back for you. So whenever you change something, get every “no” out of the way at the front.

Don’t mix up 409 and 404. If the code is wrong it’s a 404, and it won’t exist however often you come back. If there is such a book and it’s out today, it’s a 409. Ask again in a few days and it may be fine. What the other side does next depends on which one they see.

And is one look enough for the number of copies? If two people both see at the same moment that there’s one left, and both take it, there’ll be trouble. That kind of crush at the door can wait until things are in a database.

### Who’s the sentence for?

`detail` can be a sentence, or it can be a dictionary, such as `{"code": "no_copies", "message": "They're all out"}`. If the front end has to do different things in different cases, let it go by `code` and not by the sentence. Then you can make “They’re all out” a bit more polite one day, and it’ll still be recognised.

There are things that shouldn’t be in there, too. What the database complained about, which folder a file’s in, which line of the code, all that stays in your own log. For the door, “Something went wrong at our end. Please try again later” is enough.

### It told the truth, and somebody covered its mouth

| You see | Most likely |
|---|---|
| It should be a 404 and they get a 200 | There’s an `except Exception` outside, and it took in the one you raised as well. `HTTPException` is an exception too. Catch only the kinds you know. |
| A `null` comes back | On the path where nothing was found, you forgot to raise, and the function reached the end. |
| It was deleted, and the front end complains about JSON | A 204 has no content. Don’t call `res.json()` on it. |
| Everything’s a 500 | You used `raise Exception("Not here")`. To FastAPI an ordinary exception just means something broke. |

Further on, your API will have to ask somebody else’s, a model for example. They’re busy, or they take too long, or they don’t recognise your key. By the time it reaches you, you’ll have to pick a tone for passing it on.

## Topic · Status codes and HTTPException

### Before we start

1. Have you come across an API that had clearly failed and still said 200?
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

from fastapi import FastAPI
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="Course signup")

courses = [
    {"id": 1, "name": "English", "day": "sat", "left": 3},
    {"id": 2, "name": "Maths", "day": "sun", "left": 0},
    {"id": 3, "name": "Coding", "day": "sat", "left": 1},
]


@app.get("/courses/{course_id}")
def get_course(course_id: int):
    for course in courses:
        if course["id"] == course_id:
            return course


class SignupIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1
    note: Annotated[str | None, Field(max_length=100)] = None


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

Run `uv run fastapi dev`, leave it running and try things at `http://127.0.0.1:8000/docs`. The status code you get is on the left of the answer. Each time you save, the places and the list go back to the start, so do the tries within one step one after another and don't change the code in between.

Use this to sign up, and change the course id and the number of people as the steps say:

```json
{ "name": "Lin", "course_id": 1, "people": 1 }
```

### Quick checks

1. (Step 1) There's a new record. Should it answer 200 or 201?
2. (Step 2) A small function called by an endpoint does `raise HTTPException`. Does the rest of the endpoint run?
3. (Step 3) A course is full. 404 or 409? Why?

### Goals

- Pick the right status code for what went well and for what didn't.
- Use `raise HTTPException` to say why not, without leaving anything half changed.
- Say whose problem it is with a 404, a 409, a 422 and a 500.

### Leave out

Two people going for the last place at once (the topic on databases covers it), giving every error the same shape, and 401 and 403 for signing in.

### References

<https://fastapi.tiangolo.com/tutorial/response-status-code/>
<https://fastapi.tiangolo.com/tutorial/handling-errors/>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status>
<https://developer.mozilla.org/en-US/docs/Web/API/Response/ok>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Sign up once and look at the status code. Change it to the one a new record should have | It was 200 and now it's 201. `/docs` says 201 for this endpoint too |
| 2 | Look at `/courses/9`, then sign up for course 9. Write a `find_course` that raises a 404 when it finds nothing, and use it in both places | Before, a 200 with a `null`, and the signup went through. After, both are 404 with “No such course” |
| 3 | Signing up takes places. If there aren't enough it's a 409, saying how many are left. For Coding, sign up 2 people, then 1, then 1 | In order: 409 (1 left), 201, 409 (0 left). After the first one fails, `/courses/3` still has 1 left |
| 4 | Add cancelling, `DELETE /signups/{signup_id}`, which gives the places back. Sign 1 person up for Coding, then cancel the same signup twice | The first is a 204 with no content, and Coding has 1 left again. The second is a 404 |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with this: if you don't say, everything that goes well is a 200. For a new record, use 201. The essential point: the code for success is written in the decorator's brackets and it's fixed. Hints in order: put a comma after the address. `status_code=201`. Save and sign up again.

Ask before moving on: The front end goes by `res.ok`. Will it break if 200 becomes 201?

Listen for: No, 200 to 299 all count as ok. If somebody wrote “equals 200”, it'll break, so say something before you change it.

**Step 2**

Start with how it is now. There's no course 9 and it says yes to everything. The essential point: `raise` throws, and nothing after it runs. If a small function raises, the endpoint that called it stops too, and FastAPI catches it and answers for you. If I've never written one, show me another first: `raise HTTPException(status_code=404, detail="No such book")`. Hints in order: take `HTTPException` from `fastapi` as well. Move the loop from `get_course` into `find_course`, and raise if the loop ends without finding anything. The first line of `create_signup` is `course = find_course(signup.course_id)`.

Ask before moving on: What's `/courses/abc` now? Who answers it?

Listen for: 422. It never reaches the function. FastAPI answers at the door. `9` looks like an id and just isn't there, so that's when it's your turn to say 404.

**Step 3**

Give the request only, not how to write it. The essential point: ask every “no” first, then take the places, then write the name down. The other way round, the one that fails takes places too. Hints in order: compare `signup.people` with `course["left"]`. To put a number in a sentence, use `f"…{ }…"`. Do all three tries in a row without saving. If the text is in double quotes, use single ones for `course['left']` inside it. It's easier to read.

Ask before moving on: Why not a 422?

Listen for: Nothing's wrong with the form they sent. The course is full at the moment. If somebody cancels, the same form will do. That's a 409.

**Step 4**

Give the request only, not how to write it. The essential point: a 204 is done with no content, so a plain `return` in the function will do. If it isn't found, raise a 404 as before. Hints in order: the decorator is `@app.delete`. Find it in the list, remove it, then give back the places for the course and the number of people it says. To remove one from a list use `.remove(…)`, and `return` straight after. Don't go on looping.

Ask before moving on: Cancel the last one, then sign somebody new up. What id do they get? What's bad about that?

Listen for: The same one again, because the id is worked out as “how many there are now, plus one”. Two people have had the same number at different times, and the records get muddled. Later the database will give out the ids and not use one twice.

### Quick check answers (for the AI only)

1. 201.
2. No. It stops as soon as it's raised.
3. 409. The course exists, it's just full now and may be fine later. 404 means it isn't there at all.

### Common mistakes (for the AI only)

- Writing `return HTTPException(…)`. It's `raise`, not `return`, or the tone is still “no worries”.
- Writing `return {"error": "Full"}, 409`. The other side gets a list, and the status code is still the one for going well.
- An `except Exception` round the outside that catches the 404 too.
- Using `raise Exception("Full")`. The other side gets a 500 and never sees the sentence.

### Explain it back

A colleague says to use 200 for everything and put `success: false` inside. What do you say? When would you return 409 and not 404?

For the AI only: browsers, monitoring and other people's code look at the status code first. If it's always 200, nobody knows something went wrong. The code gives the tone and the words give the reason, and both have to be right. 404 means the thing doesn't exist. 409 means the request is fine but conflicts with how things are at the moment, a full course for example, so it might work later.

### Next

Put a model behind your API: the model's thinking, the page is going round and round, and the person has already left.
