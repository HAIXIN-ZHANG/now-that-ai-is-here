---
name: CORS and middleware
line: The letter’s arrived. The office won’t give it to you.
need: A FastAPI endpoint of your own, and having seen fetch in a web page
time: 45 min
out: An API that another page can ask, with a reference number on every request
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

If you live in the halls at uni, letters go to the office downstairs first. The porter puts on their glasses, looks at the envelope and reads out a name, and you go down and get it.

One day a letter comes and the porter won’t hand it over. There’s a line missing on the envelope. Rules, they say. It’s right there in their hand. You can see the stamp.

A web page that asks an API at another address runs into the same porter.

### The letter did arrive

The front end is at `http://localhost:5173` and the API is at `http://127.0.0.1:8000`. If the scheme, the host or the port is different, just one of them, the browser takes them for two separate households.

Code on the page can write and ask. The API gets the letter, looks things up and answers 200. When the reply reaches the browser, the browser looks at the envelope. Nowhere does it say “may be given to the household at 5173”. So it keeps the letter, and tells your code it never got one.

That’s how you end up with something so odd. The API’s terminal clearly says 200 and the page is all red. Ask with `curl` and it’s fine. There’s no porter in `curl`.

The missing line is called `Access-Control-Allow-Origin`, and it has to be written at the API’s end. Nothing you change in the front end will put it there. The whole set of rules is called CORS.

### Ring before you post it

If you’re only reading, the letter just goes. If you’re sending JSON, or bringing a token from signing in, the browser’s more careful. It sends an `OPTIONS` request ahead to ask. I’m at 5173 and I’d like to use POST. Is that all right?

Only when the other end says yes does the real one get posted. That trip ahead is called a preflight.

Which gives you another odd thing. Looking at courses is fine, and signing up breaks. There’s no `POST` in the terminal, only an `OPTIONS` with 400 or 405 after it. The phone call didn’t get through, so the letter was never sent.

### Every letter goes through the mail room

You can’t write that line out in every endpoint. The place that sends the letters has a mail room too, and everything coming in or going out passes through its hands.

It’s called middleware.

```python
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()


@app.middleware("http")
async def mail_room(request: Request, call_next):
    begin = time.perf_counter()
    response = await call_next(request)
    took = (time.perf_counter() - begin) * 1000
    print(request.method, request.url.path, response.status_code, f"{took:.0f} ms")
    return response


app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"])


@app.get("/letters/{number}")
def letter(number: int):
    return f"Letter {number}: it's turned cold, wear something warm"
```

`call_next` passes the request further in, waits until it’s been dealt with inside, and comes out holding the reply. What’s before it is done on the way in, and what’s after it on the way out. This one makes a note of who came, how it went and how long it took.

The one that writes the CORS line comes ready-made, and you only have to hang it up. In `allow_origins`, write out each household in full, down to the port, without a slash at the end. By default it only allows reading. To let people send things, add `allow_methods=["GET", "POST"]`.

The lazy way is a star, `["*"]`, which means anybody. For a public timetable there’s nothing wrong with that. But if the API knows people by their cookies and you’ve turned on `allow_credentials=True`, stay away from the star. What this middleware does at present is copy whoever’s asking straight onto the envelope. In effect, any website can come in with your user’s cookies and read the letters.

### The last one added is on the outside

There can be more than one mail room. It’s like getting dressed, where whatever goes on last is on the outside. The last one you add is the first to touch the request and the last to touch the reply.

You don’t notice the order on an ordinary day. You notice when something goes wrong.

There’s a bad line in an endpoint and nobody catches it. The error comes rushing out, knocking every mail room open on its way, and none of their later lines get to run. Finally there’s one right on the outside that catches whatever’s left, and it sends back a 500. That letter never went through the hands of CORS, and there’s nothing at all on the envelope.

The browser takes one look, keeps it, and reports a CORS error.

You spend the afternoon looking into CORS, and really somebody mistyped an index.

So when you see a CORS error, look at the API’s terminal first. If there’s a long red one in there, fix that before anything else.

### Don’t cram too much into the mail room

Middleware touches every single request. Sleep for a second in there and everybody waits an extra second. It’s an `async def` as well, so if you use anything that stands still, the whole program stands still with it.

This is enough to tell what goes where. Whatever’s the same for every letter, taking the time, giving out a number, writing on the envelope, goes in middleware. If it depends on who’s asking or which course it is, use Depends and hang it only where it’s needed.

And there’s one thing not to count on it for. CORS is the browser keeping watch for its user, so that somebody else’s page can’t look around under that user’s name. It doesn’t keep people out for you. Anybody with a script goes straight round it. Who may look is still a matter for signing in.

## Topic · CORS and middleware

### Before we start

1. Have you seen `blocked by CORS policy` in your browser's Console? How did you fix it that time?
2. Do you still have the `fastapi-signup` folder? Is any other program using port 8000 or 5500?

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

Open the folder in VS Code. Leave `main.py` alone and save this as `web.py`. The last endpoint is broken on purpose:

```python
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Course signup")

courses = [
    {"id": 1, "name": "English", "left": 3},
    {"id": 2, "name": "Maths", "left": 0},
    {"id": 3, "name": "Coding", "left": 1},
]


class SignupIn(BaseModel):
    name: str
    course_id: int
    people: Annotated[int, Field(ge=1, le=4)] = 1


@app.get("/courses")
def list_courses():
    return courses


@app.post("/signups", status_code=201)
def create_signup(signup: SignupIn):
    for course in courses:
        if course["id"] == signup.course_id:
            if signup.people > course["left"]:
                raise HTTPException(status_code=409, detail=f"Not enough places, {course['left']} left")
            course["left"] -= signup.people
            return signup
    raise HTTPException(status_code=404, detail="No such course")


@app.get("/broken")
def broken():
    return courses[99]
```

Then make a new folder, `page`, with `index.html` in it:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Course signup</title>
<button data-path="/courses">See the courses</button>
<button data-path="/signups" data-body='{"name":"Lin","course_id":3}'>Sign up for Coding</button>
<button data-path="/broken">This one goes wrong</button>
<p id="said">Nothing pressed yet</p>
<script>
  const said = document.querySelector('#said');

  document.addEventListener('click', async (event) => {
    const { path, body } = event.target.dataset;
    if (!path) return;
    const options = body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }
      : {};
    try {
      const response = await fetch('http://127.0.0.1:8000' + path, options);
      const number = response.headers.get('X-Request-ID');
      said.textContent = `${response.status}, number ${number}: ${await response.text()}`;
    } catch (error) {
      said.textContent = 'Got nothing: ' + error.message;
    }
  });
</script>
</html>
```

Open two terminals, both in `fastapi-signup`. One runs the API:

```bash
uv run fastapi dev web.py
```

The other serves the page, to this computer only:

```bash
uv run python -m http.server 5500 --bind 127.0.0.1 --directory page
```

Open `http://localhost:5500` in a browser and press F12 for the Console.

### Quick checks

1. (Step 1) The browser says CORS blocked it. Did the API run or not?
2. (Step 2) Looking at courses works and signing up is blocked. What do you look at first?
3. (Step 4) There's a bad line in an endpoint. Why does the browser report CORS?

### Goals

- From the error and the terminal, say whether it was never sent, was kept back, or the API itself broke.
- Use `CORSMiddleware` to let in your own front end and nobody else's.
- Write middleware that gives each request a number and times it, with a number even when something goes wrong.

### Leave out

How it's decided whether two origins are the same (“Same origin and CORS: why a request gets blocked” covers it), requests with cookies to another origin, collecting logs on a live site, and ways to write this without `BaseHTTPMiddleware`.

### References

<https://fastapi.tiangolo.com/tutorial/cors/>
<https://fastapi.tiangolo.com/tutorial/middleware/>
<https://starlette.dev/middleware/#corsmiddleware>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Press each of the three buttons once, watching the Console and the API's terminal. Then hang up `CORSMiddleware` and let in only `http://localhost:5500` | You can say that when you asked for the courses, the API really answered 200. With it up, “See the courses” shows three courses |
| 2 | Get “Sign up for Coding” working too. Then open the page at `http://127.0.0.1:5500` and press once | Signing up is 201 the first time and 409 the second. At the other address it's blocked again, and you can say why |
| 3 | Write middleware of your own. Give each request a short number, work out how long it took, print a line, and put the number in the response header `X-Request-ID` | The number on the page can be found in the terminal. Before you set `expose_headers`, the number on the page is `null` |
| 4 | Let “This one goes wrong” show its 500 and its number too | Before, the page says “Got nothing” and the terminal has an `IndexError`. After, the page shows 500 with a number |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess first whether anything will show in the API's terminal, then press. This is how the three go. For the courses the terminal has a 200. For signing up it's `OPTIONS /signups` with 405. For the one that goes wrong there's a long red error and an `IndexError`. On the page all three look exactly the same. The essential point: the browser does the blocking, and the API writes the line. Adding `mode: 'no-cors'` in the front end is no answer, because then you can't even read the reply. Hints in order: `from fastapi.middleware.cors import CORSMiddleware`. `app.add_middleware(CORSMiddleware, allow_origins=[…])`, below `app = …`. Write the origin down to the port, with no slash at the end. One extra slash makes it another household.

Ask before moving on: Now that this step's done, what's different when you ask with `curl`?

Listen for: Nothing. It still gets its answer. `curl` was never blocked.

**Step 2**

Have me press “Sign up for Coding” first and find that `OPTIONS` in the terminal, with 400 after it. The essential point: before JSON is sent there's a preflight. By default only GET is allowed, so add `allow_methods=["GET", "POST"]` yourself. Hints in order: open that `OPTIONS` in the browser's Network, and the answer says `Disallowed CORS method`. Don't write any you don't need, and leave `["*"]` out for now too. Later on, asking with `Authorization` will give `Disallowed CORS headers`, and that's the time to add `allow_headers=["Authorization"]`. `localhost` and `127.0.0.1` are the same computer written in two ways, which makes them two origins. Change back to `localhost` afterwards.

Ask before moving on: The API answers 409 on purpose. Why can the page read it, and why isn't it blocked?

Listen for: It's an ordinary answer that came out the ordinary way, through the middleware, so the line's on the envelope. It doesn't matter what the status code is. It matters whether the line's there.

**Step 3**

Give the request only. If I've never written one, show me `mail_room` from the explanation. Hints in order: for the number, `uuid.uuid4().hex[:8]`. `response.headers["X-Request-ID"] = number` goes after `call_next`. If the page shows `null`, that's because by default the browser doesn't let code read response headers you've added yourself. Put `expose_headers=["X-Request-ID"]` on the CORS one. The essential point: middleware has to `return response`. Forget that and everything done inside was for nothing.

Ask before moving on: A colleague says signing up gave an error just now. What's the difference for you, looking into it with a number and without?

Listen for: With a number, search for it in the log and there it is. Without, you have to ask what time it was and guess from a pile.

**Step 4**

Have me press it once and look at the terminal. The long red error's there, and the line I print myself isn't. Have me say why. The essential point: the error comes out of `call_next`, so none of the lines after it ran. Hints in order: put a `try` round `call_next`, and in `except Exception` make an answer yourself: `JSONResponse({"detail": "Something went wrong at our end"}, status_code=500)`. Keep `traceback.print_exc()`, or even you won't be able to see where it went wrong. If it still says “Got nothing”, look at the order. `CORSMiddleware` has to be added after this one, so that it's on the outside. Don't give the page the error's own words. There may be file locations in them, or even other people's details.

Ask before moving on: Swap the two and looking at the courses is still fine. When would you find out they're the wrong way round?

Listen for: The first time there's a 500. You can't see it on an ordinary day, so after a change, make a point of pressing the one that goes wrong.

Here are the two pieces when they're done. They're for checking against if I'm stuck, so don't give them to me at the start:

```python
@app.middleware("http")
async def write_down(request: Request, call_next):
    number = uuid.uuid4().hex[:8]
    begin = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        traceback.print_exc()
        response = JSONResponse({"detail": "Something went wrong at our end"}, status_code=500)
    took = (time.perf_counter() - begin) * 1000
    print(number, request.method, request.url.path, response.status_code, f"{took:.0f} ms")
    response.headers["X-Request-ID"] = number
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5500"],
    allow_methods=["GET", "POST"],
    expose_headers=["X-Request-ID"],
)
```

### Quick check answers (for the AI only)

1. For the reading kind, it ran and it answered. The browser just didn't give the page the result. For the kind that sends JSON, the real request was never posted.
2. Find the `OPTIONS` in the terminal and see why the preflight didn't pass. Most likely there's no POST in `allow_methods`.
3. Nobody caught the error, so the answer didn't go through the hands of CORS and the line's missing. That's the first thing the browser complains about.

### Common mistakes (for the AI only)

- Opening `index.html` by double-clicking. The address is `file://` and the origin is `null`, which isn't on the list. Open it from 5500.
- An extra slash at the end of an origin, or a missing port.
- Writing `Access-Control-Allow-Origin` by hand in every endpoint. The preflight still won't pass.
- Using `time.sleep` or `requests` in middleware, which stops every request at once.
- Treating CORS as a lock on the door. It doesn't stop a script.
- Forgetting to add the real front-end address to the list after going live.

### Explain it back

The front end says your API has a CORS problem. Where do you look first, and why? What is middleware for?

For the AI only: look at the API's terminal first. If there's an error with a stack trace, the API itself broke and CORS is only what shows. If there's only an `OPTIONS` and a 400, the preflight didn't pass, so check the origin and the method. If it's a 200, the line that lets them in is missing. Middleware wraps every request and response. It suits things every request needs, like CORS headers, a request ID and timing. Anything that depends on the user or the route goes into a dependency.

### Next

Split an app into files: `main.py` is getting longer and longer.
