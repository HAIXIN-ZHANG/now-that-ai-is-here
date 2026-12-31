---
name: Response models: don’t send the password back
line: It isn’t on the page. It’s in the browser all the same.
need: A model for a request body, written with Pydantic
time: 35 min
out: Two endpoints that say only what they should
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

You ask a colleague for a client’s phone number. They’re quick, and they forward you the whole card. Phone, home address, birthday, and at the very bottom a note: Difficult. Pays late. Don’t send anything until the money’s in.

The client’s in the group chat too.

Your colleague didn’t do anything odd. That’s what the card looks like. They just didn’t pick anything out before passing it on. It’s mostly how APIs leak things, too. There’s no hacker and nobody’s up at midnight. Somebody took the record as it was stored and gave the whole lot to `return`.

### Not on the page doesn’t mean not sent

A place that looks after pets wants a big screen showing who’s in which room. The programmer asks the API, gets a list, and puts only the name and the room number on the screen. It looks fine.

But press F12, open Network and click on that request. The owner’s phone number, the code for the kennel door and “can open doors” are all lying there. The page is the last stop. By then everything’s been delivered to somebody’s computer. If you don’t want it seen, take it out before it’s sent.

### There’s a form for going out as well

You wrote a form for what comes in. Write another for what goes out, and say which boxes may leave the building:

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

stays = [
    {"pet": "Biscuit", "room": 3, "owner_phone": "0400 000 000", "door_code": "4471", "note": "scared of the vacuum"},
    {"pet": "Bandit", "room": 5, "owner_phone": "0400 000 001", "door_code": "9026", "note": "can open doors"},
]


class StayOut(BaseModel):
    pet: str
    room: int


@app.get("/stays", response_model=list[StayOut])
def list_stays():
    return stays
```

`response_model=list[StayOut]` goes in the decorator’s brackets. It means that whatever the function hands over, only these boxes get sent. The function still returns the lot. The other side receives:

```text
[{"pet":"Biscuit","room":3},{"pet":"Bandit","room":5}]
```

What’s stored hasn’t changed. The phone numbers and the door codes are still in the shop. They just didn’t go out.

`/docs` changes with it. The answer for this endpoint used to be a blur, and now it says there are two boxes and what each one is. The front end can write its code from that, without having to call it first to see what it looks like.

### List what may go, not what may not

Another idea is to delete `door_code` just before sending. That works today. Next month somebody adds “last four digits of the owner’s card” to every record. They don’t know there’s a place where things have to be deleted, so out it goes with the rest.

With a list of what may go, anything new stays in the shop by default, and somebody has to write a line on purpose to let it out. A list of what may not go works the other way. Forget once and it leaks once.

Don’t use one form for both in and out to save effort, either. Signing up has to take a password. If the same model’s used for both, the password goes for a little walk and comes straight back to the screen. People usually split it in two, with names that tell you which is which. `AccountIn` looks after what comes in and `AccountOut` after what goes out.

### After the arrow or in the brackets?

Tutorials show another way, as the function’s return type: `def list_stays() -> list[StayOut]:`. FastAPI will pick things out from that just the same.

Which to use depends on what the function really hands over. If it’s already a `StayOut`, after the arrow is the natural place, and your editor can check it for you. If it’s a dictionary, or some other form, and you’re counting on FastAPI to pick, write `response_model`. Otherwise your editor will tell you that what you say and what you do don’t match, and it’ll be right. If you write both, `response_model` wins.

### If a box is missing, whose fault is it?

The form for going out has `room`, and the record the function hands over doesn’t. What then? The other side gets a 500, and the terminal says `ResponseValidationError` and which box was missing.

Why isn’t it a 422? A 422 says “what you sent is wrong”. This time they did nothing wrong. What’s in the shop doesn’t match what the shop promised. It would sooner fall over than send something with bits missing and let the front end trip on it somewhere else. If a box really may not be there, be honest about it and write `str | None = None`.

### A bit more about passwords

You don’t store the password as it was typed. The usual way is to store something worked out from it, called a hash. You can get from the password to the hash, and it’s very hard to get back again. When somebody signs in, you work it out once more from what they’ve just typed and compare. Use a method made for passwords. It’s slow on purpose, so nobody can try a few hundred million a second.

Even when it’s a hash, it mustn’t be sent. With the hash in hand, somebody can shut the door at home and take their time guessing. They never have to knock on yours.

There’s one more little gap. FastAPI’s default 422 puts what it received in `input` and sends it back. If somebody signs up and forgets the email, the password they’ve just typed may be sitting in there. It goes back to the person who typed it, but it also passes through logs, screenshots and error reports. For any endpoint that takes a password, it’s best to decide what the 422 looks like yourself.

### For every endpoint you write from here on

Ask yourself one thing first. If this answer were printed out and stuck on the shop door, would that be all right?

It matters even more when things come out of a database. A record has a dozen boxes, and while you’re writing the code you’re only thinking about two of them. The rest won’t put their hands up.

Your colleague learned from it. Now they take a screenshot before sending anything, cropped to just the line with the phone number. Along the bottom edge you can still make out the top half of “Difficult”.

## Topic · Response models: don’t send the password back

### Before we start

1. Have you ever looked in your browser's developer tools to see what a request received? Did you find anything there that wasn't on the page?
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

This topic is about another part of the signup site, the accounts. They get a file of their own and `main.py` isn't touched. “Split an app into files” joins things up later. Open the folder in VS Code and make a new file, `accounts.py`:

```python
import hashlib
import secrets

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Course signup: accounts")


class AccountIn(BaseModel):
    email: str
    password: str


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    key = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt.hex() + ":" + key.hex()


accounts = []


@app.post("/accounts")
def create_account(account: AccountIn):
    saved = {
        "id": len(accounts) + 1,
        "email": account.email,
        "password_hash": hash_password(account.password),
        "staff_note": "First time here. Remember to call",
    }
    accounts.append(saved)
    return saved
```

You don't need to follow `hash_password`. It turns a password into something you can't easily turn back, and it'll do for practice. Real projects use a library made for the job, and the topic on signing in switches to one.

If the one for `main.py` is still running, stop it with Ctrl + C. Then run `uv run fastapi dev accounts.py`, leave it running and try things at `http://127.0.0.1:8000/docs`. Use a made-up email and password. Each time you save, the list is empty again:

```json
{ "email": "lin@example.com", "password": "only-for-practice" }
```

### Quick checks

1. (Step 1) Some boxes aren't shown on the page. Can the person using it see them?
2. (Step 2) With a `response_model`, can the function still `return` the whole record?
3. (Step 4) A box is missing from the answer. Is it a 422 or a 500? Why?

### Goals

- Write a form for what may be sent out, and keep everything else on the server.
- Say why there are two models, one for in and one for out, and why you list what may go and not what may not.
- Know from a `ResponseValidationError` that the mistake is at your end.

### Leave out

Signing in and checking a password (“Sign in: get the current user” covers them), choosing a library for storing passwords, and giving different people different things.

### References

<https://fastapi.tiangolo.com/tutorial/response-model/>
<https://fastapi.tiangolo.com/tutorial/extra-models/>
<https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
<https://docs.python.org/3/library/hashlib.html#hashlib.scrypt>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make an account, look at the answer and mark what the other side shouldn't get | Of the four boxes you've marked `password_hash` and `staff_note`, with a reason for each |
| 2 | Write an `AccountOut` with only `id` and `email` and use it on this endpoint. Make another account | The answer has only two boxes. Print `saved` in the function and all four are still there. `/docs` shows the two boxes as well |
| 3 | Add `GET /accounts` yourself, returning every account. Look at it without a response model first, then add one | You've seen it leak a second time. With the model, each has only two boxes |
| 4 | Add `"ip": "203.0.113.7"` to `saved` and see whether the answer changes. Then rename `"email"` in `saved` to `"mail"` and see. Put both back at the end | The new box didn't go out. After the rename the other side gets a 500, and in the terminal you can point to `ResponseValidationError` and the missing box |

### Tutor notes and answer key (for the AI only)

**Step 1**

Start with this: whatever the function hands over is what the other side gets, every box of it. The essential point: even if the page doesn't show it, it has already been sent to their browser and can be seen in Network. Hints in order: count the boxes in the answer. Which line was written for the staff? What was that long string worked out from?

Ask before moving on: It's a hash that's stored, not the password itself. Is it still wrong to send it?

Listen for: Yes. With it, somebody can try passwords one by one on their own computer. Nobody would stop them and nobody would know.

**Step 2**

Start with this: what goes out is written as a model too, in the brackets of `@app.post(…)`. If I haven't seen one, show me another first: `@app.get("/books", response_model=BookOut)`. The essential point: the function hands over the whole record as before, FastAPI picks by the form, and what isn't on the form isn't sent. What's stored isn't affected. Hints in order: `AccountOut` inherits from `BaseModel` too and goes below `AccountIn`. `response_model=AccountOut` goes after the address, with a comma between them. It belongs to the decorator and isn't one of the function's parameters.

Ask before moving on: Why not just delete those two boxes before `return`?

Listen for: When a new box is added later, nobody remembers to change the place that deletes, and it leaks. If you list what may go, anything new stays in by default.

**Step 3**

Give the request only, not how to write it. Have me run it without a response model first. The essential point: each endpoint looks after itself. Writing it over there doesn't count here. Hints in order: make an account or two first, or it'll be empty. It returns a list, so how do you write that type? `list[AccountOut]`.

Ask before moving on: Anyone can open `/accounts` now and see everybody's email. Has the response model solved that?

Listen for: No. It decides which boxes are given out, not who gets them. Who may look has to wait for the topic on signing in. Until then this one can't go online.

**Step 4**

Have me guess first. Will an extra box go out? What will a missing one do? The essential point: extra ones are dropped. A missing one means the server has broken its word, so it's a 500 and not a 422. Hints in order: after adding it, save and make a new account. After the rename, the other side has only `Internal Server Error`, and the details are in the terminal. Find the `loc` part, with `response` and a name in it.

Ask before moving on: Why not let it send what's left?

Listen for: The front end was written to match what was promised. With a box missing, it'd break somewhere else for no obvious reason. If it breaks early and at your end, it's easier to find.

### Quick check answers (for the AI only)

1. Yes, in Network in the developer tools.
2. It can. Only the boxes on the form are sent.
3. 500. Nothing they sent was wrong. What the server has doesn't match what it promised.

### Common mistakes (for the AI only)

- Writing `response_model` in the function's brackets. Those are for what comes in. Which boxes go out belongs in the decorator's brackets.
- Using `AccountIn` for in and out. It has `password` in it, so either that gets sent or it says a box is missing.
- Sending only the password without the email. The default 422 puts the whole parcel it received in `input` and sends it back, password included. If I come across this, tell me that this answer has to be decided by hand, and that “Validation rules and error messages” shows how.
- In step 4 the error prints the whole record in the terminal, `password_hash` included. The other side can't see it, but it stays in the logs. So find this kind of mistake on your own computer, before it goes live.
- Trying it with a real email and password. Ask me to change to made-up ones.

### Explain it back

A colleague says the front end doesn't use those fields, so never mind. What do you tell them? Why have separate input and output models?

For the AI only: even if the front end doesn't use them, they've been sent to everybody's browser and you can see them in Network. They should be picked out on the server before sending. The input includes things like the password, which must never go back. The output model lists exactly what may leave, so a new internal field doesn't leak by default.

### Next

Status codes and HTTPException.
