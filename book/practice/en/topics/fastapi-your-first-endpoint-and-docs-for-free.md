---
name: Your first endpoint, and docs for free
line: The API changed and the docs didn’t. This time they don’t get the choice.
need: Python functions, and having used lists and dictionaries
time: 35 min
out: A few endpoints that answer, and a page of instructions you didn’t have to write
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

There’s a menu taped inside the window of the takeaway. You ask for the potato cakes. “Haven’t done those in years,” says the man at the fryer, without looking up. You get the chips, then, and they’ve gone up a dollar. The most accurate thing on the whole menu is the line along the bottom, “Prices may change”.

Nobody set out to trick you. The food’s in the fryer and the words are on the window. Somebody changed the fryer and forgot the window.

An API that other programs use has a menu too. It’s called the docs. Whoever wrote it changed the code and forgot the docs, and whoever’s using it spends an afternoon following the old ones. FastAPI’s idea is to stop writing the one in the window by hand. Let it grow straight out of the fryer.

### Open a shop with one door

A whole small service is only this long:

```python
from fastapi import FastAPI

app = FastAPI()

menu = [
    {"dish": "Chips", "price": 6},
    {"dish": "Dim sims", "price": 4},
]


@app.get("/menu")
def show_menu():
    """Everything you can order today."""
    return menu
```

Save it as `main.py`, and in a project with FastAPI installed type `uv run fastapi dev`. The doors are open. The terminal gives you an address, `http://127.0.0.1:8000`. Open it in a browser with `/menu` on the end and there’s the menu, written as JSON.

If you’ve written Express, every piece will look familiar:

- `app = FastAPI()` is the shop. It’s your `const app = express()`.
- `@app.get("/menu")` says that when somebody uses GET to ask for `/menu`, call the function below. It does the job of `app.get('/menu', …)`, only the function goes on the next line and not inside the brackets.
- The `@` at the front makes it a decorator. For now, think of it as a note stuck to the top of the function, saying “this one looks after `/menu`”.

`127.0.0.1` is your own computer. Nobody outside can get in, which is just what you want for practice.

### return is the answer

In Express you have to write `res.json(menu)`. Write only `return menu` and the other side waits forever. Here it’s the other way round, and `return` is the answer. Hand over a dictionary or a list, and FastAPI turns it into JSON, puts 200 on it and sends it off.

So the usual slip is the other way round too. You don’t forget to send it, you forget to `return` it. A Python function with no `return` gives back `None`, and the other side receives `null`. The status code is still 200 and everything looks fine. If a `null` turns up on your page, come back and look for this first.

An address that doesn’t exist answers for itself: 404, with `{"detail":"Not Found"}`. If the address is right and the method isn’t, say a POST to `/menu`, you get a 405. You don’t write either of those.

### The instructions are at /docs

While the shop’s open, go to `http://127.0.0.1:8000/docs`.

There’s a decent page of instructions there already. It has every address and the method for each, and “Everything you can order today”, from between the three quote marks in your function, is printed on it too. Open one, press `Try it out`, then `Execute`. It really does go and ask, and it lays out the address, the status code and what came back.

You didn’t write this page. It’s made fresh from the code. Add a dish or change an address, save, refresh, and it changes with you.

There’s one more thing in between, at `/openapi.json`. That’s the menu for machines, in a format a lot of tools can read, called OpenAPI. `/docs` reads it and draws the page. The front end can use it to generate the code that calls your API, so nobody has to copy anything out.

There are things it doesn’t know. The addresses, the methods and what has to be sent are all in the code, so it gets those right. Whether the chilli sauce is hot, and what time the dim sims usually run out, isn’t in the code. You still have to say that between the three quote marks.

### dev is for practice

`fastapi dev` watches your files and restarts each time you save. That’s handy, and there’s a price. Whatever you kept in a variable goes back to how it started. If a record you just added has vanished, you probably just saved a file. The place isn’t haunted. When something has to last, it’ll need to go in a database.

To put it online you use a different command, `fastapi run`. It doesn’t watch your files, and it doesn’t only let your own computer in. So don’t reach for it while practising, not until you’ve thought about who may ask.

### What it looks like when it doesn’t open

| You see | Most likely |
|---|---|
| `Could not find a default file to run` | You’re in the wrong folder, or the file isn’t called `main.py`. Type `ls` and have a look. |
| `Address already in use`, or something about the port being taken | The last one’s still running. Go to that terminal and press Ctrl + C, or add `--port 8001` and use another door. |
| You changed something and nothing’s different | Did you save? Then look at the terminal. If there’s a mistake in the code, it stops there and waits for you to fix it. |
| `/docs` is blank and every other address works | The look of that page comes from another website, and with no connection it can’t be drawn. Your API isn’t broken. Read `/openapi.json` for now. |
| What comes back isn’t your list | The function and the list have the same name, and the later one covered the earlier. You’ll probably just see an empty `{}`. Call the function something like `show_menu`. |

When you come to put a model behind your own API, it’ll be these same few lines: an address, a function and a `return`. There’s just one more person to ask inside the function.

The takeaway worked it out in the end, too. They took the menu out of the window and put up a QR code. Scan it and you get last year’s.

## Topic · Your first endpoint, and docs for free

### Before we start

1. Have you written an API before, with Express or anything else?
2. Are you on Mac or Windows? Type `uv --version`. What does it print?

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

Open the folder in VS Code and make a new file, `main.py`. If there's one already, see whether you want to keep it. If you do, rename the old one `main-old.py`:

```python
from fastapi import FastAPI

app = FastAPI()

courses = [
    {"id": 1, "name": "English", "day": "sat", "left": 3},
    {"id": 2, "name": "Maths", "day": "sun", "left": 0},
    {"id": 3, "name": "Coding", "day": "sat", "left": 1},
]


@app.get("/health")
def health():
    return {"ok": True}
```

Run `uv run fastapi dev` and leave it running. It finds `main.py` by itself and restarts each time you save. Look at `http://127.0.0.1:8000/health` in a browser.

### Quick checks

1. (Step 2) You forget `return` in a function. What does the other side get, and with what status code?
2. (Step 3) Who writes the `/docs` page? When the code changes, do you have to change it?
3. (Step 4) A function and a list are both called `courses`. What happens?

### Goals

- Write an endpoint in FastAPI, run it, and point out its address, its method and its answer.
- Try an endpoint in `/docs` and say where the page comes from.
- Tell a 404, a 405 and a 200 with `null` apart.

### Leave out

An id in the address, reading what somebody sends, choosing `async def` and putting it online. Later topics cover those.

### References

<https://fastapi.tiangolo.com/tutorial/first-steps/>
<https://fastapi.tiangolo.com/tutorial/#install-fastapi>
<https://fastapi.tiangolo.com/fastapi-cli/>
<https://fastapi.tiangolo.com/tutorial/path-operation-configuration/#description-from-docstring>
<https://docs.astral.sh/uv/guides/projects/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start it and look at `/health` in a browser, then at `/abc`, which nobody wrote | The first is `{"ok":true}` and the second is `{"detail":"Not Found"}`. You can point to the line that answers `/health` and say who answers `/abc` |
| 2 | Write `/courses`, which returns the whole list. Then delete the `return`, save and refresh, and put it back | First three courses, then `null`. You never restarted it by hand |
| 3 | Open `/docs` and try `/courses` there. Give it a line of description, and change the title of the docs to “Course signup” | The status code is 200. After a refresh you can see your own line and the new title. You can say where the page's content comes from |
| 4 | Write `/summary` yourself. It says how many courses there are and how many places are left altogether | It's `{"courses":3,"left":4}`. Change `left` for Maths to 2 and it becomes 6 by itself, then change it back to 0. `/docs` has gained this one |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with the address in the terminal, after `Server started at`. Have me leave it running and open another terminal for other commands. The essential point: `@app.get("/health")` says whoever asks for `/health` gets the function below. Something starting with `@` is a decorator, and for now it's enough to know that it sits on top of a function. Hints in order: put `/health` on the end of the address. Did you ever write `/abc`? The terminal gains a line each time somebody asks, so look at the number at the end of it.

Ask before moving on: In Python you wrote `True`. Why does the browser show `true`?

Listen for: FastAPI turned the dictionary into JSON, and JSON uses lower case.

**Step 2**

Start with `return` being the answer. It isn't like Express and there's no `res.json`. The essential point: with no `return` a function gives back `None`, the other side gets `null`, and the status code is still 200. There's no error, which makes it harder to notice. Hints in order: copy the shape of `/health` and put the new one below it. Don't give the function the same name as the list. Use `list_courses`. Return `courses`.

Ask before moving on: It's a list with dictionaries in it. Did you do anything to turn it into JSON?

Listen for: No. FastAPI did it.

**Step 3**

Start with adding `/docs` to the address. Open `/courses`, press `Try it out`, then `Execute`. The essential point: nobody wrote this page. FastAPI read the code, made `/openapi.json` and drew the page from that. Change the code, refresh, and it changes too. Hints in order: the description is the first line inside the function, with three double quotes on each side. The title goes in the brackets of `FastAPI(…)`: `title="…"`. Save, then refresh. If the page is blank, the connection probably can't fetch its styles. Have me look for my own line in `/openapi.json`. That counts.

Ask before moving on: What can't it guess, so you have to write it?

Listen for: Why it's like this, when to use it and what a number means. It only sees what's in the code.

**Step 4**

Give the request only, not how to write it. Hints in order: `len(…)` gives the number of courses. The places have to be added up, with a loop or with `sum(…)`. Don't type 3 and 4 in directly, or they'll be wrong as soon as the list changes.

Ask before moving on: If two functions both say `/summary`, which one answers?

Listen for: The one higher up. It looks from top to bottom and the first match answers, as in Express.

### Quick check answers (for the AI only)

1. `null`, with 200.
2. FastAPI makes it from the code. No, just refresh.
3. The function comes later and covers the list, so `return courses` hands back the function. The other side gets an empty `{}`, still with 200.

### Common mistakes (for the AI only)

- Typing `fastapi dev` and being told there's no such command. Put `uv run` in front, to use the one that belongs to this project.
- Naming the practice file `fastapi.py`. Python finds that first and the real FastAPI never gets in. The error is `Could not find FastAPI app in module`. Rename it.
- Following an old tutorial and typing `uvicorn main:app --reload`. That works too, but this list uses `uv run fastapi dev` throughout.
- An extra slash, `/courses/`. A browser still gets there because FastAPI redirects it. Don't mix the two when you write them.

### Explain it back

A colleague says the API changed and nobody updated the docs. Can that still happen with FastAPI? How does FastAPI generate its docs?

For the AI only: the addresses, methods and what has to be sent change with the code, so nobody can forget those. Descriptions you wrote yourself can still go out of date. FastAPI reads the path operations, builds an OpenAPI schema from them, and `/docs` is drawn from that schema.

### Next

FastAPI: path and query parameters.
