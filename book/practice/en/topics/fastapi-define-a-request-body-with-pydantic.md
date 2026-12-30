---
name: Define a request body with Pydantic
line: They left one thing out. Your server was the one that fell over.
need: A GET endpoint written with FastAPI, and having seen type annotations
time: 40 min
out: An endpoint that takes signups, and says so itself when something’s missing
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

The phone rings at the florist’s. The owner tucks it under their chin and grabs the nearest bit of paper. Tulips, eleven, wants a card, Friday. They hang up and look at the paper for a good while. Nobody asked where it was going.

The next day they had an order pad printed. Flower, how many stems, address, card, each with its own box. If a box is empty you can see it while the person’s still on the phone.

You can take what people send to a server in the same two ways, on a scrap of paper or on a form.

### A scrap of paper takes anything

What arrives with a POST is called the request body, and it’s usually a piece of JSON. The least effort is to say “give me a dictionary” and take whatever turns up.

The trouble comes later. The function says `order["stems"]`, and that item was never sent. It gets as far as that line and then it’s a `KeyError`, and the other side receives a 500 and `Internal Server Error`. A 500 means “something broke at my end”, when they’re the one who left something out. They don’t know what they missed, and you have to go digging in the terminal.

It’s worse if it breaks halfway. If the first few lines have already written something in the books and the next few fall over, the books have half an entry in them.

### Print an order pad

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class Order(BaseModel):
    flower: str
    stems: int
    wrap: bool = True
    card: str | None = None


@app.post("/orders")
def take_order(order: Order):
    price = order.stems * 4
    if order.wrap:
        price += 5
    return {"flower": order.flower, "price": price, "card": order.card}
```

The `class Order(BaseModel)` part is the form. Never mind if you haven’t written a class. For now read it like this. The form’s called `Order` and it has four boxes. Each one has a name, what it wants, and what it counts as if nobody fills it in. `BaseModel` comes from a library called Pydantic, which arrived when you installed FastAPI.

Mark the function’s parameter as `order: Order` and FastAPI understands three things. This comes from the request body, it’s to be checked against this form, and the function gets called after it passes.

If it passes, the `order` you get inside is a form that’s been filled in, and you take things from it with a dot: `order.stems`. It’s definitely there and definitely a whole number, so the code below doesn’t have to ask again.

If it doesn’t pass, the function never gets called. Send only `{"flower": "Tulips"}` and the other side gets a 422. In the error, `loc` says `body` and `stems`, and `msg` says `Field required`. Who left something out and which box it was, all in one go. The person on the phone can fill it in themselves.

### The boxes you may leave empty

It’s the same rule as for a function’s parameters. With an equals sign, you may leave it out.

`wrap: bool = True` means that if nobody says, it gets wrapped. `card: str | None = None` means that if you don’t want a card it stays blank.

`str | None` and `= None` often turn up together, but they look after two different things. The first half says that “nothing” is allowed in this box. The second says you may skip the box. If you only write `card: str | None`, with no equals sign, it has to be filled in, though you can fill it in with “nothing”. Real forms do have boxes like that: Allergies. If none, write NONE.

### How far will it go to convert things?

Somebody sends `"stems": "11"`, in quotes, which is text. Pydantic sees that it’ll turn into a whole number, so it does that, and you get 11 in your function. `"eleven"` won’t convert, so it goes back. So does `11.5`. It’s not going to decide for you what to do about half a tulip.

If you’ve used Zod, watch out here. Zod doesn’t convert unless you ask, and this does. Most of the time it’s a kindness, since everything that comes out of a web form is text anyway. If you’d like it to be less obliging, it has a strict setting. Look that up when you need it.

If somebody sends a box the form doesn’t have, adding `"paid": true` for themselves, say, it’s quietly thrown away by default. There’s no error, and it doesn’t get mixed in with your data. So when you come to store something, take it from `order`. Don’t go back round to the original parcel for it. To turn the whole form back into a dictionary, use `order.model_dump()`.

### How is it different from a TypeScript type?

The form looks a lot like `type Order = { … }` in TypeScript. The difference comes when it’s running. By then those types are gone, and whatever arrives from outside, they never set eyes on it. To really check, you’d write a separate schema as well. Here one is enough. Your editor reads it, it does the checking at run time, and the form you can fill in at `/docs` is drawn from it too.

There’s only the one pad. Change a box and all three change with it.

### “But I did send it”

| You see | Most likely |
|---|---|
| 422, with `body` and a name in `loc` | That box was left out, or what’s in it is wrong. Read `msg`. |
| 422, `JSON decode error` | The parcel isn’t proper JSON at all. A missing quote or an extra comma will do it. |
| 422, saying it wants a `dictionary` | The content’s right, but nobody said it was JSON. With `curl` or a `fetch` of your own, include `Content-Type: application/json`. |
| 500, and a `KeyError` in the terminal | You’re still taking a dictionary, or going round the form inside the function. |

Later on, when you ask a model to read a paragraph and hand back a few tidy items, you’ll use a form just like this one. It misses boxes too.

The last box on the florist’s pad is “Message from sender”. Somebody on the phone thought about it for four minutes. Then they said, leave it blank, she’ll know.

## Topic · Define a request body with Pydantic

### Before we start

1. Have you taken a POST with Express? When something was missing, on which line did your code find out?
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
```

Then add this at the very bottom. There's something wrong with it, on purpose:

```python
signups = []


@app.get("/signups")
def list_signups():
    return signups


@app.post("/signups")
def create_signup(signup: dict):
    saved = {
        "id": len(signups) + 1,
        "name": signup["name"],
        "course_id": signup["course_id"],
        "people": signup["people"],
    }
    signups.append(saved)
    return saved
```

Run `uv run fastapi dev` and leave it running. Send things from `http://127.0.0.1:8000/docs`: open `POST /signups`, press `Try it out`, replace what's in the box and press `Execute`. The list lives in a variable, so it's empty again each time you save.

If `/docs` won't open, make a file called `body.json` and send it with this:

`curl -i -H 'Content-Type: application/json' -d @body.json http://127.0.0.1:8000/signups`

### Quick checks

1. (Step 1) You take a dictionary and they leave something out. What status code do they see? What should it be?
2. (Step 3) In `note: str | None = None`, what does the `= None` half look after?
3. (Step 4) Something arrives that isn't in the model. What happens to it?

### Goals

- Write a signup as a Pydantic model, so FastAPI checks it before your function runs.
- Tell what has to be sent from what doesn't, and say what it counts as when it isn't.
- Say what it converts, what it sends back and what it throws away.

### Leave out

Rules such as a smallest and largest value (the next topic), a form inside a form, uploading files and saving to a database.

### References

<https://fastapi.tiangolo.com/tutorial/body/>
<https://pydantic.dev/docs/validation/latest/concepts/models/>
<https://pydantic.dev/docs/validation/latest/concepts/conversion_table/>
<https://fastapi.tiangolo.com/advanced/strict-content-type/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Send only `{"name": "Lin"}`. See what the other side gets, then read the last line of the error in the terminal | They get a 500 and `Internal Server Error`. The terminal has `KeyError: 'course_id'`. You can say why the two tell different stories |
| 2 | Write a `SignupIn` with three boxes, all required: name, course id and number of people. Use it in place of `dict` and send the same thing again | It's a 422, and you can point to one entry for `course_id` and one for `people`. With all three it's a 200 and the id is 1. The box in `/docs` now shows what has to be filled in |
| 3 | If nobody says how many people, count it as 1. Add a note, which can be left out. Send only a name and a course | In what comes back, `people` is 1 and `note` is `null` |
| 4 | For the number of people, send `"2"`, then `"two"`, then `2.5`. Last, send an extra `"paid": true`. Write a line on each | In order: it becomes the number 2, sent back, sent back, `paid` has gone. There's no `paid` in `/signups` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with the name: what arrives with a POST is the request body. A parameter marked `dict` takes whatever turns up. The essential point: a 500 says the server broke, but this time the other side left something out. With the wrong status code they'll come looking for you and won't look at what they sent. Hints in order: look at the status code in `/docs` first. Then the terminal, reading up from the last line. Which line of code went to get `course_id`?

Ask before moving on: Would it do to write three `if`s first and check each item yourself?

Listen for: It would, but every new item means more to write, you have to decide what to answer, and the docs still don't show what to send. A model gives you all of that at once.

**Step 2**

Start with a model being a form, one box per line. If I've never written a class, have me copy the shape and don't go into classes. If I need it, show me another first:

```python
from pydantic import BaseModel


class Book(BaseModel):
    title: str
    pages: int
```

The essential point: when a parameter's type is a model, FastAPI takes it from the request body and checks it before calling the function. Inside, take things out with a dot: `signup.name`. Hints in order: `SignupIn` goes above `signups = []`. Change the parameter to `signup: SignupIn`. Change every square bracket in the function to a dot, or write `{"id": len(signups) + 1, **signup.model_dump()}`. The `**` spreads everything in a dictionary out, like `...` in JavaScript. If I forget the square brackets, I'll get `'SignupIn' object is not subscriptable`. Have me read that sentence before changing anything.

Ask before moving on: Something was missing this time too. Did your function run?

Listen for: No. It was sent back before that, so there's no half a signup in the list either.

**Step 3**

Start with this: anything with a default needn't be sent. The essential point: `str | None` says it's allowed to be nothing, and `= None` says it may be left out. They often go together and look after two things. Hints in order: use an equals sign, as in a function's parameters. For the number of people, `people: int = 1`. By habit, the required ones go first, which makes it easier to read. If the function still writes the items out one at a time, `note` has to be added there too or it won't be saved.

Ask before moving on: Should `name` have a default as well, an empty piece of text, say?

Listen for: No. Then nobody would know when it's been left out, and there'd be somebody with no name in the list.

**Step 4**

Have me guess all four before trying. The essential point: by default Pydantic converts what it can and only sends back what it can't. Anything the model doesn't have is quietly thrown away. Hints in order: does the `people` that came back have quotes? The two that were sent back have different things in `msg`. Last, look in `/signups` to see what was stored. The `type` for the two sent back is `int_parsing` for `"two"` and `int_from_float` for `2.5`.

Ask before moving on: What happens now if you send `"people": -3`?

Listen for: It's accepted. It's a whole number, and nothing on the form says it can't be negative. The next topic adds rules like that.

### Quick check answers (for the AI only)

1. 500. They left something out, so it should start with a 4. FastAPI uses 422.
2. That it may be left out.
3. By default it's thrown away without an error.

### Common mistakes (for the AI only)

- Forgetting `(BaseModel)` and writing only `class SignupIn:`. As soon as you save, there's an error, `Invalid args for response field!`, followed by the name of the class. Add it and save again.
- Leaving out `from pydantic import BaseModel`, which gives a `NameError`.
- A tutorial says `.dict()`. That's the name from an old version of Pydantic. It's `.model_dump()` now.
- Trying it with real names and phone numbers. Use made-up ones for practice.

### Explain it back

You can write a `Signup` type in TypeScript too. Why can't it stop something wrong arriving from outside? Why use a Pydantic model and not a plain dict for the request body?

For the AI only: TypeScript types are gone at run time and only check what's written in the code. A Pydantic model is still there, and every request gets checked against it. It checks the data before the code runs, tells the client exactly what's missing, and shows up in the docs. With a dict you only find out when something breaks.

### Next

Validation rules and error messages.
