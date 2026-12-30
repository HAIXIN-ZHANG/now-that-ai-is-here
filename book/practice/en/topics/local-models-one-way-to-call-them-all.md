---
name: Call it from a program, the same way as the one you pay for
line: She pressed the timer. The television was on all night.
need: Can write a little Python (functions, dictionaries). Have done “Run a model on your own computer, and see first whether it fits”, with `vet-notes` and the model still there
time: 55 min
out: An `ask.py` that asks the one at home today and another one tomorrow without being rewritten, a table of “four things to ask before taking on a new one”, and five tests
checked: 2026-12-31
---
## Explanation

Nan dropped her remote control and it broke, so Uncle Frank bought her a universal one. It works with any television, he said.

On, yes. Channels, yes. Louder and quieter, yes. Nan was very happy with it.

That night she pressed the sleep timer, the way she always did, closed her eyes and went to sleep. When she woke up in the morning, the television was showing somebody how to make a sponge cake.

### They made the plug the same

When you ask a model something, all you’re really doing is sending a bit of text to an address and waiting for a bit of text to come back. What you send looks however that service wants it to, and so does what comes back.

There’s one way of writing it that a lot of people use, and so others have copied it. The address ends in `/chat/completions`, and in what you send there’s a `messages`, with who said what, one after the other. Ollama has copied it too. So a program that used to ask the one you pay for can ask the one on your own computer. You change the address, and you change the name of the model.

And that really is handy. Ask the big one during the day, and the small one when the network’s down. If you go to another service, you don’t have to take the whole program apart.

### It’s the plug that’s the same, not the electricity

But copying it doesn’t mean they’ve done all of it. Ollama says itself that it supports part of it. You can still send the things it hasn’t done. It takes them, does nothing with them, and doesn’t say so.

Here are a few we tried on this computer (31 December 2026, Ollama 0.40.18):

| What was sent | What the one at home did |
|---|---|
| `max_tokens`, set to 5 | Stopped after 5 |
| `max_completion_tokens`, set to 5 | Took no notice, and wrote over a hundred |
| An option with its name spelt wrong | Answered anyway, and didn’t mention it |
| Medical records of four hundred visits | Only read the last two thousand tokens or so, and at the end said that everything was normal |

The second one’s the saddest. At OpenAI, the first name isn’t recommended any more, and you should write the second. Bring it here, and it’s the second that doesn’t work. Neither of them has done anything wrong. It’s only that you thought you’d said “keep it short”, and nobody heard.

So writing it the same way only gets you as far as being able to ask. Whether it listens to the things you need, you have to try out, one at a time.

### It isn’t the same one at the other end, either

There’s something that matters even more. It’s somebody else who’s answering.

Take the same line, “boil this message down to one line”. The big one does it well. Put a small one in its place, and the words still read smoothly, and the format’s right, and it may mean the opposite. A remote control can turn the television on. It can’t decide what’s showing. When you change the model, you have to go through all your test questions again from the beginning.

### Say out loud which one you mean

As soon as you can change over, there’s a new kind of mistake: changing over without meaning to.

Maybe you left an address in the terminal when you were trying something yesterday. Maybe it isn’t in the settings, and the program took whatever came first. You get up in the morning, and customers’ words have been going out all night, and there’s a bill as well.

So nail these down:

- If nobody’s said anything, ask the one at home. Don’t look at what’s been left lying around in the environment.
- Words that mustn’t leave the house are stopped at the door, no matter what else has been written.
- For one that costs money, somebody has to say “yes, you can pay” in so many words, every time.
- If the one at home doesn’t answer, stop and tell somebody. Don’t change over to the paid one by yourself. That’s the sort of kindness that goes wrong most often.

Uncle Frank went through every button afterwards, and put a little bit of white tape on the ones that worked. There are nineteen buttons. Seven of them have tape on.

These days Nan walks over to the television before she goes to bed, and turns it off by hand.

That way, she says, she can see it’s off.

## Topic · Call it from a program, the same way as the one you pay for

### Before we start

1. Has a program of yours ever asked a model you pay for? Where are the address and the name of the model written down?
2. Have you still got `vet-notes` from last time? Type `ollama ls`. Is `qwen3:1.7b` there?

### Starting code

“Wattle Lane Vets” and all the messages in it are made up. The ticket:

```text
VET-23  The daytime one and the night-time one, can they be the same program?

Tess: For the notices we put on the door I'd like a bigger model, one that writes nicely.
For the messages customers leave at night, still only the one here in the clinic.
Eli (who writes the programs): So I write it twice?
The boss: Write it twice, and one day you'll change one and forget the other. And if customers' words
get out, who do I go to?

Done means:
- which one it asks is one word
- customers' words can't be sent out, no matter how it's written
- we can say what's different between the two
```

Go on with `vet-notes`. `notes.py` from last time has to be in it, and Ollama has to be running. If I haven't got that, go back to the topic before this one first.

We don't use a real paid service this time. Make `fake_paid.py`, and paste this in as it is. It's a fake one, and it's only on this computer:

```python
"""A fake paid service: only on this computer, no network, no cost. The key, the price and the answers are made up."""
import json
from http.server import BaseHTTPRequestHandler, HTTPServer

KNOWN = {"model", "messages", "max_completion_tokens", "temperature", "seed"}


class Paid(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        odd = sorted(set(body) - KNOWN)
        if self.headers["authorization"] != "Bearer fake-key":
            return self.reply(401, {"error": {"message": "wrong key"}})
        if odd:
            return self.reply(400, {"error": {"message": f"unknown option: {odd[0]}"}})
        text = body["messages"][-1]["content"]
        full = "penicillin" if "penicillin" in text else "a fake answer to: " + text[:40]
        answer = full[:body.get("max_completion_tokens", 1000)]
        print(f"got {len(text)} characters, charged ${len(text) * 0.00001:.5f} (made up)")
        self.reply(200, {
            "model": body["model"],
            "choices": [{"message": {"role": "assistant", "content": answer},
                         "finish_reason": "stop" if answer == full else "length"}],
            "usage": {"prompt_tokens": len(text), "completion_tokens": len(answer)},
        })

    def reply(self, status, body):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print("running at 127.0.0.1:8899, press Ctrl + C to stop", flush=True)
    HTTPServer(("127.0.0.1", 8899), Paid).serve_forever()
```

### Quick checks

1. (Step 1) You've changed the address and the name of the model, there's no error, and it answered. Can you say “we've moved over”?
2. (Step 3) Suddenly the one at home can't be reached. Somebody says that if it asks the paid one instead, all by itself, customers won't notice. Is that all right?
3. (Step 4) When you were trying things yesterday, you left the key for the paid one in the environment. Today you run the program and don't give it any options at all. Which one does it ask?

### Goals

- Ask two services with the same code, and have what's different between them written in one table only.
- Before taking on a new one, try four things, and don't go by “it should be the same”.
- Keep words that mustn't leave the house inside, and don't let anything be paid for unless somebody's said yes.

### Leave out

Words that come out a bit at a time, which is in “Streaming output”. The other interfaces that Ollama has copied.

### References

<https://docs.ollama.com/api/openai-compatibility>
<https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create>
<https://docs.ollama.com/faq>
<https://docs.python.org/3/library/urllib.request.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | In `ask.py`, write `PLACES` and `send`. Start the fake one, and say “Hello” to both | Both have answered. What's different between them is only in `PLACES` |
| 2 | Write `look.py`, and ask each of them four things: does it answer, does it keep to a length, does it tell you when an option is wrong, does it read something long to the end | It prints two reports. I can point to where they're different |
| 3 | Going by what I saw, write `ask`: use each one's own name for the length, don't send what's too long, and say so when it hadn't finished | The length can be limited for both. If I ask the one at home about the old records, it stops |
| 4 | Add the three rules at the door: ask the one at home unless told otherwise, customers' words don't go out, paying needs a yes | The three wrong ways of calling it all stop. Not one of them gets as far as `send` |
| 5 | Write five tests. Boil the three messages down to a line each, and read them through myself. Answer a comment | All five pass. I can say which of the three lines can't be used |

### Tutor notes and answer key (for the AI only)

The numbers below were measured on an M4 Pro Mac with 24 GB of memory, with Ollama 0.40.18 and `qwen3:1.7b` (2026-12-31). Go by what I see myself.

**Step 1**

To start the fake one: open another terminal and type `python3 fake_paid.py`. The key is `fake-key`, and that's made up too.

When asking it, give the key only for that one time. On a Mac or Linux write `PAID_KEY=fake-key python3 look.py away`. On Windows first type `$env:PAID_KEY = "fake-key"`, and afterwards `Remove-Item Env:PAID_KEY`. A real key isn't needed anywhere in this topic. If I'm about to paste one, stop me.

Hints in order: what's sent is `model` and `messages`. The answer's in `choices[0].message.content`. If one of them needs something extra, it goes in `extra`.

`reasoning_effort` set to `"none"` asks this model not to think at length first. If you leave it out, it'll think, and what it thought is in `reasoning`.

The one at home doesn't look at the key, so anything will do. Then write `local`, and don't send it the real one.

Ask before moving on: Why not write `if` it's the one at home, `else` the paid one, everywhere it comes up?

Listen for: When a third one comes along, there are ten places to change, and I'd miss one. In one table, you can see what's different.

**Step 2**

Tell me first: ask it with something made up, and not with a customer's words.

What we saw here: the one at home stops at 5 when `max_tokens` is 5. With `max_completion_tokens` set to 5, it wrote 102, 123 and 110 in three goes. With `tempratre` spelt wrong, it answers just the same. Of the old records it only read 2,050 tokens, and `finish_reason` was still `stop`. Once it answered that the text doesn't say what Biscuit's allergic to, and that Biscuit is “a type of food”.

The fake one's exactly the other way round: it says it doesn't know the first name, and it says it doesn't know the one that's spelt wrong. It was made up to be one of the strict kind. How the real one behaves, you have to read in its documentation, and then try.

Be sure to say: the ones that keep quiet are more trouble than the ones that give an error. With an error, you put it right today. If it keeps quiet, you find out at the end of the month.

Ask before moving on: To see whether it reads something long to the end, which number do you look at?

Listen for: `usage.prompt_tokens`. `stop` only tells you that it thinks it's finished talking, not that it saw everything.

**Step 3**

Hints in order: add a `limit` to the table, with what this one calls it. Roughly, three characters count as one token. Add what's left for the answer, and compare that with `reads`. If `finish_reason` isn't `stop`, it hadn't finished, so pass that back and let people know.

`reads` is 4,096 for the one at home, because that's the length it's running with now. You can't change that length by calling it this way. You have to change it in Ollama, and if you do, the table has to be changed as well.

Ask before moving on: Wouldn't it be the least trouble to use only the options that both of them have?

Listen for: It is less trouble, and it's often enough. If you do need something that only one of them has, put it in the table, where people can see it.

**Step 4**

Hints in order: `where` is `"local"` unless it's given, `private` is true and `pay` is false. All three lean towards the safe side. Check these three first, and only then go and get the key. If the one at home can't be reached, let it give an error.

Be sure to say: the program doesn't know which words are a customer's. It was whoever wrote the code that said `private=False`. If they said it wrongly, this can't stop it. So in the piece of code that reads customers' messages, don't write that word at all.

Ask before moving on: Wouldn't it be easier to change if those were in a settings file?

Listen for: Easier to change, and easier to change by accident. Which one it asks is written on the line that calls it, and anybody who reads the code sees it straight away.

**Step 5**

The five tests: there's a key left in the environment and nothing's been said, and it still asks the one at home. Customers' words can't go out. If nobody said it can pay, it doesn't. What's too long isn't sent. Each of them gets its own name for the length. In the tests, put something else in the place of `send`, and don't really ask.

Asked for one line and nothing else, the third message came back here as “Pot of mint for sale. If not, cut a couple of sprigs.” once, and other times as “Is the pot of mint for sale? If not, cut a few sprigs.” The customer wanted to know whether it was for sale. In the first one, we're selling it. All that's gone is a question mark. It comes out a bit differently every time, so if all three are right for me, run it a few more times and then look.

Be sure to say: there's nothing wrong with how it's called, there's nothing wrong with the length, and all five tests pass. The one about the mint still can't be used. Being able to swap the plug, and getting the answer right, are two different things.

Eli's comment: “All five are green, so now I can swap the one at home and the paid one whenever I like?”

I should come up with: no. When you change over, you have to do the whole test again. And the paid one was a fake this time. Nobody's tried the real one yet.

### Quick check answers (for the AI only)

1. Not yet. You have to have tried the things you need it to listen to: the length, the format, whether it reads something long to the end.
2. No. Customers' words would leave the house, and it would cost money. Stop, and tell somebody.
3. Still the one at home. `ask` doesn't look at what's in the environment, only at what's on this line.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `ask.py`:

```python
import json
import os
import urllib.error
import urllib.request

PLACES = {
    "local": {"url": "http://127.0.0.1:11434/v1", "model": "qwen3:1.7b", "paid": False,
              "limit": "max_tokens", "extra": {"reasoning_effort": "none"}, "reads": 4096},
    "away": {"url": "http://127.0.0.1:8899/v1", "model": "fake-large", "paid": True,
             "limit": "max_completion_tokens", "extra": {}, "reads": 100_000},
}


class Refused(Exception):
    """We're the ones who won't let it be sent."""


def send(place, body):
    """Whichever one is asked, it goes out from here."""
    key = os.environ["PAID_KEY"] if place["paid"] else "local"
    request = urllib.request.Request(
        place["url"] + "/chat/completions",
        json.dumps({"model": place["model"], **place["extra"], **body}).encode(),
        {"content-type": "application/json", "authorization": "Bearer " + key},
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as answer:
            return json.load(answer)
    except urllib.error.HTTPError as problem:
        raise Refused(f"{problem.code} {json.load(problem)['error']['message']}") from None


def ask(text, where="local", private=True, pay=False, room=200):
    """Without `where` it asks the one at home. Customers' words don't go out. Paying needs a yes every time."""
    place = PLACES[where]
    if place["paid"] and private:
        raise Refused("these are a customer's words, they stay here")
    if place["paid"] and not pay:
        raise Refused("this one costs money, and nobody said it can pay")
    if len(text) / 3 + room > place["reads"]:
        raise Refused(f"too long: {len(text)} characters, {where} can't read that in one go")
    got = send(place, {"messages": [{"role": "user", "content": text}], place["limit"]: room})
    choice = got["choices"][0]
    return {"text": choice["message"]["content"], "whole": choice["finish_reason"] == "stop",
            "read": got["usage"]["prompt_tokens"], "wrote": got["usage"]["completion_tokens"]}
```

`look.py`:

```python
"""Four things to ask before taking on a new one. Don't use a customer's words for this."""
import sys

from ask import PLACES, Refused, send
from notes import OLD


def say(text):
    return {"messages": [{"role": "user", "content": text}]}


def look(where):
    place = PLACES[where]

    def tried(body):
        try:
            return send(place, body)
        except Refused as problem:
            return str(problem)

    got = tried(say("Hello"))
    print("  does it answer:", got if isinstance(got, str) else got["choices"][0]["message"]["content"][:30])
    for name in ("max_tokens", "max_completion_tokens"):
        got = tried({**say("Count from one to twenty in words."), name: 5})
        print(f"  {name} set to 5:", got if isinstance(got, str) else f"wrote {got['usage']['completion_tokens']}")
    got = tried({**say("Hello"), "tempratre": 0})
    print("  an option spelt wrong:", got if isinstance(got, str) else "didn't say, and answered")
    got = tried(say(OLD + "\n\nWhat is Biscuit allergic to? Write only the name of the medicine."))
    if not isinstance(got, str):
        choice = got["choices"][0]
        print(f"  a very long one: read {got['usage']['prompt_tokens']}, {choice['finish_reason']},",
              choice["message"]["content"][:90].replace("\n", " "))


if __name__ == "__main__":
    for where in sys.argv[1:] or ["local"]:
        print(where)
        look(where)
```

`test_ask.py`, which you run with `python3 -m unittest`:

```python
import unittest
from unittest.mock import patch

import ask
from notes import NOTES, OLD

ANSWER = {"choices": [{"message": {"content": "ok"}, "finish_reason": "stop"}],
          "usage": {"prompt_tokens": 1, "completion_tokens": 1}}


class AskTest(unittest.TestCase):
    def setUp(self):
        patcher = patch("ask.send", return_value=ANSWER)
        self.send = patcher.start()
        self.addCleanup(patcher.stop)

    def refused(self, *args, **more):
        with self.assertRaises(ask.Refused):
            ask.ask(*args, **more)
        self.send.assert_not_called()

    def test_says_nothing_goes_local(self):
        with patch.dict("os.environ", {"PAID_KEY": "left-here-yesterday"}):
            ask.ask(NOTES[0])
        self.assertFalse(self.send.call_args.args[0]["paid"])

    def test_customer_words_stay(self):
        self.refused(NOTES[0], "away", pay=True)

    def test_paying_needs_a_yes(self):
        self.refused("Write a notice that we're closed over Easter", "away", private=False)

    def test_too_long_is_not_sent(self):
        self.refused(OLD)

    def test_each_place_gets_its_own_word_for_the_limit(self):
        ask.ask("Hello", room=50)
        self.assertEqual(self.send.call_args.args[1]["max_tokens"], 50)
        ask.ask("Hello", "away", private=False, pay=True, room=50)
        self.assertEqual(self.send.call_args.args[1]["max_completion_tokens"], 50)


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- You've changed the address, it says “Hello” back, and you say it's done.
- The one at home can't be reached, and it quietly asks the paid one instead.
- Sending the key to the one at home as well, since it doesn't look at it anyway.
- All five tests pass, so you don't read those three lines any more.

### Explain it back

Explain it to the boss: it's all one program, so how do you make sure that customers' words don't get out? And which part can't it make sure of? Then: two services share the same API. What can still go wrong when you switch?

For the AI only: unless it's told otherwise, it only asks the one here in the clinic. If something's marked as a customer's words, the way out is closed at the door. What it can't make sure of is that whoever wrote the code marked it correctly. So in the part that reads the messages, nothing that goes outside may be written at all, and somebody else looks at every change. As for switching, the request shape may match, but options can be ignored silently, limits can have different names, and long input may be cut. The model is different too, so I run a few probes first, then the full test set again.

### Next

Ours is a four-bit one. Some people download eight bits, and some download two. What do those bits save, and what do they throw away? Squeeze one yourself and see.
