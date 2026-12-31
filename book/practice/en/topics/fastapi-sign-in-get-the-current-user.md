---
name: Sign in: get the current user
line: They check your ID once at the gate. After that they only look at the wristband.
need: An endpoint with Depends, and knowing that passwords are stored as hashes
time: 50 min
out: A pass you get by signing in, that can’t be altered and runs out, and an endpoint only teachers can see
where: fastapi-signup
checked: 2026-12-30
---
## Explanation

There’s a long queue at the gate of the music festival. They look at your ticket and your ID and go through your bag. When that’s done, they snap a wristband round your wrist.

Once you’re in, you can go to the lawn or buy a water and nobody looks in your bag again. One glance at the wristband and you’re through. If every bottle of water started with your ID, the last band would have packed up and you’d still be thirsty.

Signing in to a website is the gate. Every click after that is walking around inside.

### You can’t just say who you are

The server doesn’t remember you. The last request has only just gone and here comes another one, and to the server that’s a stranger again. So each time you come you have to bring something that says who you are.

Would a name do? `/me?name=tess` is the quickest thing to write. But anybody can type those four letters.

A wristband’s different. It was given out at the gate, and people can tell a real one from a fake. A website’s wristband is called a token, and one common format is JWT.

```python
import os
from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
import pwdlib
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

app = FastAPI()
KEY = os.environ["SECRET_KEY"]
checker = pwdlib.PasswordHash.recommended()
guests = {"tess": {"name": "Tess", "password_hash": checker.hash("rain-on-tent"), "crew": False}}


@app.post("/gate")
def gate(form: Annotated[OAuth2PasswordRequestForm, Depends()]):
    guest = guests.get(form.username)
    if guest is None or not checker.verify(form.password, guest["password_hash"]):
        raise HTTPException(status_code=401, detail="Wrong name or password")
    band = {"sub": form.username, "exp": datetime.now(UTC) + timedelta(hours=8)}
    return {"access_token": jwt.encode(band, KEY, algorithm="HS256"), "token_type": "bearer"}


def look_at_band(token: Annotated[str, Depends(OAuth2PasswordBearer(tokenUrl="gate"))]):
    try:
        band = jwt.decode(token, KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Please go back to the gate for a new wristband")
    return guests[band["sub"]]


Guest = Annotated[dict, Depends(look_at_band)]


@app.get("/lawn")
def lawn(guest: Guest):
    return f"{guest['name']}, the lawn's on your left"


@app.get("/backstage")
def backstage(guest: Guest):
    if not guest["crew"]:
        raise HTTPException(status_code=403, detail="Backstage is for crew only")
    return "Come on in"
```

Save it as `festival.py`. Before it’ll run, there has to be a `SECRET_KEY` in the environment variables. What that is comes a little further down.

### At the gate: the password’s checked once

`/gate` takes a name and a password, and if they match it gives out a wristband.

`OAuth2PasswordRequestForm` is a ready-made form with two boxes, `username` and `password`. It takes form data and not JSON, because an old standard settled it that way. Follow it, and `/docs` grows an Authorize button in the top right corner. Sign in once and everything you try after that wears the wristband by itself.

What’s stored is a hash of the password, and you check it with `checker.verify`. Work out the same password twice and it looks different each time, so comparing with `==` will never match. It’s also slow on purpose, slow enough for somebody guessing passwords to lose patience.

When it’s wrong, say only “Wrong name or password”. If you say “There’s nobody by that name”, you’re helping people find out, one try at a time, who has an account with you.

### Anybody can read what’s on it

A JWT looks like this, with two dots cutting it into three parts:

```text
eyJhbGciOi….eyJzdWIiOi….n1SU6eRdH2…
```

It looks like a secret code. Really the first two parts are just written another way, and a few lines of code will read them back: who it is (`sub`) and when it runs out (`exp`). So don’t put a phone number on a wristband, and certainly not a password.

What stops people altering it is the third part. That’s worked out from the first two parts together with `SECRET_KEY`, and it’s called the signature. If somebody changes the name to somebody else’s, the signature doesn’t match any more. They haven’t got the key, so they can’t work out a new one.

When you check it, you have to be the one who writes `algorithms=["HS256"]`. The wristband says which algorithm it uses too, but asking a wristband how it ought to be checked is like asking the people sitting an exam to set the questions.

So the key should be a long random string, kept outside the code. If it gets out, people outside can print wristbands of their own and be anybody they like.

### Inside: a glance at the wristband

`look_at_band` is a dependency. Any endpoint that needs you to be signed in writes `guest: Guest` in its parameters. The glance at the wristband comes with it, and inside you have the guest straight away.

Not wearing one, altered, past its time, those are all 401. I don’t know who you are, so please go back to the gate.

There’s also 403. I know who you are, but you can’t go in here. Tess’s wristband is real, and it’s also true that Tess isn’t crew.

Mix those two up and you put the front end in a difficult spot. For a 401 it should take people to sign in. For a 403 they can sign in a hundred times and it won’t help.

### You can’t cut it off again

There’s something good about this kind of wristband. The people inside don’t have to ring the gate and ask. The signature’s enough. Even if the server restarts, it still knows you.

That’s where the price comes in, too. Once it’s been given out you can’t get it back. Somebody presses “Sign out” and the browser throws it away. But if someone else copied it earlier, their copy works until its time is up.

So keep `exp` short, half an hour or an hour. If it has to stop the moment you say so, the server has to keep a book and look in it every time. That’s another way of doing it, called a session.

Don’t print permissions on the wristband either. If somebody’s let go in the afternoon and their wristband still says “crew”, you’ll have an interesting evening. The wristband only says who they are. What they may do gets looked up there and then.

By the way, real products often hand the whole gate over to somebody else and use a ready-made sign-in service. The half that looks at wristbands is still yours.

After it’s all over, there’s always somebody who can’t bring themselves to cut the wristband off and wears it into the next week. That’s all right. The gate stopped taking it long ago.

## Topic · Sign in: get the current user

### Before we start

1. Of the endpoints you've written, is there one that anybody can see, and not everybody should?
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

Open the folder in VS Code and install two more things:

```bash
uv add pyjwt "pwdlib[argon2]"
```

Use a separate file and leave `main.py` alone. Save this as `signin.py`:

```python
from fastapi import FastAPI, HTTPException
from pwdlib import PasswordHash

app = FastAPI(title="Course signup: signing in")

hasher = PasswordHash.recommended()

# Made-up accounts for practice. In a real project no password is ever in the code. Only the hash is stored.
accounts = [
    {"id": 1, "email": "lin@example.com", "password_hash": hasher.hash("three-red-umbrellas"), "teacher": False},
    {"id": 2, "email": "omar@example.com", "password_hash": hasher.hash("tea-before-class"), "teacher": True},
]
signups = [
    {"id": 1, "account_id": 1, "course": "English"},
    {"id": 2, "account_id": 2, "course": "Coding"},
]


@app.get("/me")
def me(email: str):
    for account in accounts:
        if account["email"] == email:
            return {"id": account["id"], "email": account["email"], "teacher": account["teacher"]}
    raise HTTPException(status_code=404, detail="No such account")


@app.get("/signups")
def list_signups():
    return signups
```

Run `uv run fastapi dev signin.py` and try things at `http://127.0.0.1:8000/docs`.

Step 3 needs this. Save it as `peek.py` now:

```python
import base64
import json

token = input("Paste in the practice token: ").strip()
head, claims, signature = token.split(".")
claims = json.loads(base64.urlsafe_b64decode(claims + "=" * (-len(claims) % 4)))
print("It says:", claims)
claims["sub"] = "2"
forged = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode().rstrip("=")
print("Changed to number 2:", f"{head}.{forged}.{signature}")
```

### Quick checks

1. (Step 1) An email that doesn't exist and a wrong password. Why give the same answer to both?
2. (Step 3) Somebody gets hold of a JWT and doesn't know the key. Can they read what's in it? Can they change it?
3. (Step 4) What's the code when you're not signed in? And when you are, but you're not allowed to look?

### Goals

- Swap a password for a token, with the key kept out of the code.
- Write a “who's this” dependency and hang it on whichever endpoints need it.
- Tell 401 from 403, and say what a JWT can't look after.

### Leave out

Signing up and forgotten passwords, signing in with Google and the like, where a browser keeps the token, refresh tokens and sessions that last.

### References

<https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/>
<https://pyjwt.readthedocs.io/en/stable/usage.html>
<https://datatracker.ietf.org/doc/html/rfc7519>
<https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
<https://docs.astral.sh/uv/concepts/configuration-files/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put the key in `.env`. Write `POST /token`, which gives out a 30-minute JWT when the password's right | With the right one you get a token in three parts. An email that doesn't exist and a wrong password are both 401, word for word the same |
| 2 | Write a `current_account` dependency and use it in `/me`, which doesn't ask for an email any more | `/docs` has an Authorize button. Signed in, `/me` is you. Not signed in, it's a 401. After the server restarts you don't have to sign in again |
| 3 | Look at your own token with `peek.py`, and ask `/me` with the altered one. Then change how long it lasts to 0.1 minutes | Without the key you've read the `sub`. The altered one is a 401. After 6 seconds the good one is a 401 too |
| 4 | `/me/signups` gives only your own signups. Only a teacher can see `/signups` | For Lin, `/signups` is a 403, and Lin's own shows only English. Omar, the teacher, sees both. Not signed in, it's a 401 |

### Tutor notes and answer key (for the AI only)

Use only the two made-up accounts in the code. Don't ask me to paste in a real password, a real token or what's in `.env`.

**Step 1**

Have me open `/me?email=omar@example.com` first. I don't have the password, and I'm the teacher.

The key comes first, and the order can't change. Get Git to ignore `.env` before anything goes in it. Have me type this in `fastapi-signup`:

```bash
printf '\n.env\n' >> .gitignore
git check-ignore .env
```

If it prints `.env`, it's kept out. If it says `not a git repository`, this isn't a Git repository yet, and it's enough to see a line with only `.env` in `.gitignore`. If it prints nothing at all, stop, follow the first of the “Common mistakes” and only then go on.

Once it's kept out, put the key in. First have me type these two. The first counts the lines for the key, and the second counts only the ones with something after the equals sign:

```bash
grep -c '^SECRET_KEY=' .env
grep -cE '^SECRET_KEY=.+' .env
```

If both say 1, there's a key already, so use that one. If the first says 1 and the second 0, that line's empty, so take it out. Once the first says 0, or that there's no such file, run the line below. Only my computer knows this key, so don't read it out:

```bash
(KEY="$(openssl rand -hex 32)" && printf '\nSECRET_KEY=%s\n' "$KEY" >> .env)
```

If the key couldn't be made, that writes nothing at all. Type the same two again. The key's only in place when both say 1.

From now on start with `uv run --env-file .env fastapi dev signin.py`. In the code write `SECRET_KEY = os.environ["SECRET_KEY"]`. If it isn't there it stops on the spot, which is better than opening up with an empty key.

The essential point: write the parameter as `form: Annotated[OAuth2PasswordRequestForm, Depends()]`. The email is in `form.username`, because that's the only name the standard has. Hints in order: check the password with `hasher.verify(what_was_typed, what_is_stored)`. `jwt.encode({"sub": …, "exp": …}, SECRET_KEY, algorithm="HS256")`, with `exp` as `datetime.now(UTC) + timedelta(minutes=MINUTES)`. `sub` has to be text, so `str(account["id"])`. The two boxes to hand back are `access_token` and `token_type`, and the second is `"bearer"`.

When it works, add one thing. If the email doesn't exist, work out a check against a made-up hash all the same. Otherwise it answers very quickly, and anybody with a stopwatch knows there's nobody by that name.

Ask before moving on: Why can't the password go straight into the token?

Listen for: Whoever gets hold of it can read it. It's only signed, not encrypted.

**Step 2**

Give the request only. If I've never written a dependency, show me `look_at_band` from the explanation and have me write my own under another name. The essential point: `OAuth2PasswordBearer(tokenUrl="token")` does two small jobs. It takes the token out of the request header `Authorization: Bearer …`, and it tells `/docs` where to sign in. It doesn't care whether the token's real. That's for `jwt.decode`. Hints in order: `jwt.decode(token, SECRET_KEY, algorithms=["HS256"])`. You have to write `algorithms` yourself and not go by what the token says. Catch `jwt.InvalidTokenError`, which covers the ones that have run out too. Take `sub` back to `accounts` to find the person, and if there's nobody it's a 401 as well.

Put `headers={"WWW-Authenticate": "Bearer"}` on the 401, as the standard asks. `accounts` has `password_hash` in it, so `/me` needs a response model and mustn't hand over the whole record. After refreshing `/docs` I have to press Authorize again, because the page itself forgot. To see that it still knows me after a restart, press Authorize, don't refresh, save a file, and then try `/me`.

Ask before moving on: The server restarted and hadn't stored anything. How does it still know you?

Listen for: Who it is and when it runs out are both in the token, and the server checks the signature with its key. Change the key, and everybody has to sign in again.

**Step 3**

Have me guess first. There's no key in `peek.py`, so can it read the token? The token is in the answer from `/token` in `/docs`. Copy what's between the quote marks, and only a practice one. To try the altered one:

```bash
curl -i -H "Authorization: Bearer the-altered-one" http://127.0.0.1:8000/me
```

The essential point: you can read it, you can't change it. The signature is worked out from the first two parts and the key, so change one character and it doesn't match. For the time, set `MINUTES = 0.1`, sign in, ask at once, wait 7 seconds and ask again. Change it back to 30 afterwards.

Ask before moving on: Somebody pressed “Sign out” and the front end threw the token away. Does a copy that was taken earlier still work?

Listen for: Yes, until `exp`. That's why the time should be short. To cancel it at once, the server has to keep a list itself.

**Step 4**

Give the request only, not how to write it. Hints in order: `/me/signups` picks by `me["id"]`, and doesn't have the other side send an id. Write a `teacher_only` dependency. It needs the current account too, and raises a 403 if they're not a teacher. When it only checks and you don't need what it hands back, hang it on the decorator's `dependencies`. The essential point: whether they're a teacher is looked up in `accounts` each time and not written in the token. If it were in the token, a change wouldn't count until the token ran out.

Ask before moving on: Somebody makes the address `/accounts/2/signups`, and you fill in the id yourself. Is it enough to check that they're signed in?

Listen for: No. Somebody who's signed in can change the 2 to a 3 and look at another person's. You also have to check that the id is their own. This is one of the most common holes in APIs.

### Quick check answers (for the AI only)

1. If you say too much, people can find out who has an account.
2. They can read it and they can't change it.
3. 401, then 403.

### Common mistakes (for the AI only)

- `git check-ignore .env` prints nothing: don't put anything in `.env` yet. Type `git ls-files .env`. If that prints nothing either, the line in `.gitignore` is wrong or it's in another folder's file. Fix it and check again. If it prints the name, the file was committed long ago and `.gitignore` alone can't stop it. If it ever held a real key, revoke that and get a new one first. Then run `git rm --cached .env` and commit once. The file stays, it just isn't tracked any more. Then check again.
- `KeyError: 'SECRET_KEY'` as soon as it starts: `--env-file .env` was left out, or you're not in this folder.
- Signing in gives a 422 saying `username` is missing: JSON was sent, and this one takes form data.
- No token's ever accepted, and the error says `Subject must be a string`: there's a number in `sub`.
- Comparing two hashes with `==`. Use `verify`.
- Writing `exp` in local time, so it's hours out. Use `datetime.now(UTC)`.
- Only hiding the button on the page. The endpoint's still open and anybody can ask it directly.

### Explain it back

A colleague says a JWT is encrypted, so it's fine to put a phone number in it. What do you tell them? What's the difference between 401 and 403?

For the AI only: the usual kind is only signed, not encrypted. Whoever gets hold of it can read it, they just can't change it. An id and an expiry time are enough inside, and the rest can be looked up from the id. 401 means I don't know who you are, so sign in. 403 means I know who you are but you're not allowed to do this, and signing in again won't fix it.

### Next

CORS and middleware: the front end has moved to another address, and the browser won't let it have the answer.
