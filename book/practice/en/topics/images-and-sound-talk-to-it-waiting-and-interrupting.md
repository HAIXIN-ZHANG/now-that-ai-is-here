---
name: Talk to it: how long to wait, and when to stop
line: Grandpa hadn’t finished. He was looking for his glasses.
need: Can write a little Python (functions, lists, dictionaries), and a test or two
time: 60 min
out: A small program that decides how long to wait, whether to stop and how far it got, and a few phone calls it gets wrong
checked: 2026-12-31
---
## Explanation

Grandpa rang up and said, “When you come tomorrow, don’t forget to bring the…”

I said, “Bring the what?”

He said, “I hadn’t finished.”

Then we both started talking at the same time, and we both stopped at the same time. We did that three times over, until he said, “All right. You go first.”

### There’s no full stop when you talk

When you’re typing, you press send, and that means you’ve finished. There’s no key like that for talking. The other person’s gone quiet. Maybe they’ve finished, or maybe they’re thinking, or going through a notebook, or looking for their glasses.

That’s the first thing an AI you can talk to has to guess. The simplest way is to count how long it’s been quiet. After half a second with no sound, take it that they’ve finished, and start answering.

Count too short, and it cuts people off. Count too long, and there’s a big hole after every sentence, like a bad line to the other side of the world.

```python
pauses = [200, 350, 600, 900, 1500]  # five pauses in the middle of a sentence, in milliseconds

for wait in (300, 700, 1200):
    cut = sum(pause >= wait for pause in pauses)
    print(f"wait {wait}: cut-ins {cut}, gap after every sentence {wait}")
```

It prints:

```text
wait 300: cut-ins 4, gap after every sentence 300
wait 700: cut-ins 2, gap after every sentence 700
wait 1200: cut-ins 1, gap after every sentence 1200
```

There isn’t one that’s just right. With another person, or something else to talk about, it’s different again. Anybody reading out a phone number stops after every three or four figures.

### Listen to the words, not only to the quiet

How do people know that somebody hasn’t finished? They listen to the sentence. If it stops at “because”, or at “I’d like a”, or there have only been four figures of a phone number, everybody knows there’s more to come.

So you can go by both. If it sounds complete, wait a bit less. If it stops halfway, wait a bit longer. Some services do that already. OpenAI’s realtime API has both kinds, one that only counts the quiet, and one that goes by what was said as well (looked up on 31 December 2026).

It’ll get that wrong too. There are people who like to stop at “so, yeah, and”, with nothing after it. And there are people who’ve said a perfectly good sentence that sounds finished, take a breath, and go on. So cutting in isn’t the end of the world. What matters is that when they start talking again, it gives way at once.

### It’s talking, and somebody cuts in

Its answer’s a long one, and the other person got the idea a while ago. “Hang on,” she says, “I meant Sunday.”

Now it has to stop. Straight away, and not when it’s got to the end of the paragraph.

But not at every sound. If she says “mm-hm”, she’s listening, and she doesn’t want to talk. If somebody shuts a door behind her, or the dog barks, that isn’t it either. And least of all its own voice, coming out of her loudspeaker and back in at the microphone. So look at how long the sound is, whether it’s speech, and whether it’s you.

### When you’ve stopped, remember how far you got

This is the one that’s most easily forgotten.

The answer was all written, four sentences of it, and the sound had only got to the end of the first when somebody cut in. What the program has in its head by then is often “I’ve said four sentences”. So when she asks how much it is, it says, “As I mentioned.”

She never heard it. What’s been written hasn’t been said. The copy you keep has to be cut off at the point where it was really played. And if a sentence was only half played, count it as not said, and say it again. Nobody will hold that against you.

### If it takes a while, say so as well

It has to go and look something up, and after three seconds with no sound the person on the phone says, “Hello? Are you there?”

So first say “I’ll just look that up”, and then go and look. And that has to be true, it really has to be looking. Don’t fill every hole with a string of “lovely, no problem at all”.

One more thing. When it picks up the phone, the first thing it says is that it’s an AI, and if the call’s being recorded, it says that first too. If somebody wants a person, all they have to do is say so, and they’re put through.

I got better at it in the end. When Grandpa stopped, I kept quiet.

Once he stopped for a very, very long time. I could hear his television. I said, “Grandpa?”

He said, “That’s it, I’ve finished. Why aren’t you saying anything?”

## Topic · Talk to it: how long to wait, and when to stop

### Before we start

1. Have you ever dealt with a machine that talks? Did it cut you off, or keep you waiting?
2. Are you on a Mac or on Windows?

### Starting code

“Muddy Hands Pottery” is made up, and so are the phone calls. The ticket:

```text
CLAY-12  The AI on the phone keeps cutting people off

Freya, front desk: People are reading out their number, and halfway through it starts answering.
And one lady told me she'd said hang on while it was doing the prices, and it went right on to the end.
Later she asked how much it was, and it said "as I mentioned".

Done means:
- it doesn't cut in on a number, or in the middle of a sentence
- if somebody really cuts in, it stops, and if they go mm-hm, it doesn't
- it remembers how far it got
```

Type `python3 --version` first. It has to be 3.12 or newer. On Windows write `python`, here and in everything below. If you haven't got it, install it from [the official page](https://www.python.org/downloads/). There's no sound, no microphone, no network and no cost: when each bit of talking starts and stops has been written down already.

Make a new folder called `clay-phone`, or use another name if there's one already. In it make `calls.py`, and paste this in as it is. Don't look at the four in `NEW_CALLS` before step 3:

```python
"""Made-up phone calls, and an answer that's being played. All times are in milliseconds. No sound, and no network."""

CALLS = {  # each is one turn by one person: (start, end, what they said)
    1: [(0, 900, "Is there still room on Saturday")],
    2: [(0, 700, "Could I move it to"), (1500, 2300, "the three o'clock one")],
    3: [(0, 1100, "My number is 0491"), (1800, 2500, "570"), (3200, 3900, "006")],
    4: [(0, 1200, "It's the one my daughter"), (2300, 3400, "wanted to swap for pottery")],
    5: [(0, 600, "Cancel it please")],
    6: [(0, 1500, "Can I pay half first because"), (2700, 3900, "I don't get paid until next week")],
    7: [(0, 800, "Which floor are you on")],
    8: [(0, 1000, "Two of us are coming"), (1400, 2100, "both adults")],
}

NEW_CALLS = {  # only open these once the rules are written
    9: [(0, 700, "What about the"), (1500, 2300, "parking")],
    10: [(0, 900, "No thanks I was just wondering because")],
    11: [(0, 1900, "My number is 0491570156")],
    12: [(0, 800, "Two adults"), (1400, 2100, "and one child")],
}

ANSWER = [  # the answer to play, bit by bit, and how long each bit takes
    ("There are two places left in pottery at ten on Saturday, ", 2600),
    ("it's eighty-five dollars each, ", 1500),
    ("you'd have to pay by Thursday, ", 1700),
    ("and after Thursday we can't hold them for you.", 1900),
]

BUTT_IN = {  # halfway through, there's a sound at the other end: (start, end, what it is)
    "mm-hm": (1200, 1420, "mm-hm"),
    "really cuts in": (3000, 4300, "hang on, I meant Sunday"),
    "a door": (2000, 2150, ""),
    "nobody": None,
}
```

### Quick checks

1. (Step 1) There's a customer who talks slowly, and often stops for more than a second. Can we just make it wait two seconds for everybody?
2. (Step 4) It's reading out the address, and she says, “Yes, yes.” Should it stop?
3. (Step 4) It's about to say “I've cancelled that for you”, and gets cut off at “I've”. Has it been cancelled or not? Where do you look?

### Goals

- Measure how often it cuts in when it waits less and when it waits longer, and how long the gaps are.
- Decide how long to wait by whether the sentence is finished, and know where that guess goes wrong.
- Tell somebody cutting in from somebody going “mm-hm”, and stop at once when it should.
- Only write down as “said” what was really played.

### Leave out

How to connect a microphone, how to send sound back and forth, and how to take out the echo. Showing the words while the answer's still coming is in “Streaming output”.

### References

<https://developers.openai.com/api/docs/guides/realtime-vad>
<https://developers.openai.com/api/docs/guides/realtime-conversations>
<https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-50>
<https://docs.python.org/3/library/unittest.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | In `phone.py`, write `listen`: once it's been quiet long enough, they've finished. Try it with 300, 500, 800 and 1300 | It prints that it cut in 5, 4, 3 and 0 times. I can say what 1300 costs us |
| 2 | Add `unfinished`: if it stops halfway through a sentence, or the number hasn't got ten figures yet, wait longer | It doesn't cut in on any of the eight, and after each one it only waits 500 |
| 3 | Open `NEW_CALLS`, and test it on those without changing the rules | It cuts in twice, and once it waits for nothing. I can say why for each of them |
| 4 | Write `play`: tell an “mm-hm” from somebody cutting in, stop if somebody does, and return the bits that were heard all the way through | It doesn't stop for “mm-hm” or the door. When somebody cuts in it stops at 3400, and the price doesn't count as said |
| 5 | Write five tests. Write four lines on the ticket, and answer a comment | All five pass. The ticket says where it'll still cut in |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: each of them is one turn by one person. The gaps in the middle are pauses, not the end. Hints in order: the start of the next bit minus the end of this one is how long they stopped. If they stopped for longer than `wait`, it's cut in, and it never heard the rest. When the last bit's done, it still has to wait `wait` before it answers.

What I should see: it cuts in 5, 4, 3 and 0 times. With 1300 it never cuts in, but after three words, “Cancel it please”, there's also a gap of 1.3 seconds.

Ask before moving on: Why don't we record more calls and find the number that works best?

Listen for: We could find one that's a bit better, but not one that suits them all. The pauses in number 3 are somebody reading out a phone number, and in number 5 there aren't any. They need different things.

**Step 2**

Hints in order: look at everything that's been heard so far, not only the last bit. For the phone number: they've said “number”, and there aren't ten figures yet. If it isn't finished, wait 1300. If it is, wait 500.

Ten is how long phone numbers are here. In another country it isn't.

What I should see: it doesn't cut in on any of the eight, and after each one it only waits 500.

Ask before moving on: Full marks. Pleased?

Listen for: Not yet. We wrote the rules while looking at these eight.

**Step 3**

Tell me first: you only find out whether it can do it from ones it hasn't seen.

What I should see: number 9 stops at “What about the”, and it cut in. Number 12, “Two adults”, already sounds complete, and it cut in there too. Number 10, “No thanks I was just wondering because”, really was finished, and it waited longer than it had to. There's nothing wrong with number 11.

Be sure to say: no matter how many words you add, you won't cure number 12, because “Two adults” really can be a whole answer. What you can do is give way at once after cutting in: if there's another sound from them it stops, and takes the two bits together.

Ask before moving on: If you put “the” on the list as well, number 9's fine. Would you?

Listen for: You can, and then find a few new ones to test it on. Don't keep adding until these four have full marks.

**Step 4**

Tell me first: whether it stops depends on whether the sound's long enough. Here we use 400 milliseconds. Hints in order: if a sound's shorter than 400, treat it as if you hadn't heard it. If it's long enough, stop 400 after it began. Add up how long each bit takes, and only count the ones that were played right to the end.

What I should see: she cuts in at 3000, and it stops at 3400. Only the first bit was heard all the way through. “It's eighty-five dollars each” was only half played, so it doesn't count.

You can't tell everything by how long it is. If a dog barks for long enough, it stops. If somebody says a short “stop”, it doesn't hear it. Real services also look at whether it's a voice, and at what was said.

Ask before moving on: In the history that the model sees next time, what should it say?

Listen for: Only the first bit, and then one line, “was interrupted while giving the price”.

**Step 5**

The five tests: it doesn't cut in halfway through a phone number. It doesn't cut in halfway through a sentence. It doesn't stop for “mm-hm”. It does stop when somebody cuts in. After that, the price isn't among what's been said.

The four lines should have in them: what's been changed. With the four it hadn't seen, it still cuts in twice. This was tried with times that were written down beforehand, and not on a real phone. When it picks up, it says first that it's an AI and that you can ask for a person.

Freya's comment: “So why don't we just have it never stop, and listen when it's done? Then it can't get mixed up, can it?”

I should come up with: that takes us back to that lady. She said “hang on” because what she was hearing wasn't what she wanted. She can only tell us what she does want if it can stop. And with something that matters, like the price, just say it again afterwards.

### Quick check answers (for the AI only)

1. Not a good idea. Then everybody else has a gap of two seconds after every sentence. Only wait longer when it sounds unfinished, or remember that this customer talks slowly.
2. No. She's telling it she's following. If she says “Yes, but”, then she wants to talk.
3. Look at the booking, and whether it's really been changed, not at how many words it got out. Whether it was said and whether it was done are two different things.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `phone.py`:

```python
from calls import ANSWER, BUTT_IN, CALLS, NEW_CALLS

MORE = ("because", "and", "so", "to", "i'd like", "my daughter")


def unfinished(text):
    """Sounds as if there's more to come: it stops halfway, or the number hasn't got ten figures yet."""
    digits = "".join(one for one in text if one.isdigit())
    return text.lower().endswith(tuple(" " + word for word in MORE)) or ("number" in text and len(digits) < 10)


def listen(pieces, wait, longer=None):
    """How long is quiet enough. Returns what it heard, and how long it waited after they'd finished. If it cut in, that's None."""
    heard = ""
    for at, (_, end, text) in enumerate(pieces):
        heard = f"{heard} {text}".strip()
        limit = longer if longer and unfinished(heard) else wait
        after = pieces[at + 1][0] - end if at + 1 < len(pieces) else None
        if after is None:
            return heard, limit
        if after >= limit:
            return heard, None


def play(answer, noise, sure=400):
    """Plays the answer. It only counts as cutting in after `sure` milliseconds. Returns when it stopped, and the bits that were heard to the end."""
    total = sum(long for _, long in answer)
    stop = noise[0] + sure if noise and noise[1] - noise[0] >= sure else total
    stop = min(stop, total)
    heard, at = [], 0
    for text, long in answer:
        at += long
        if at <= stop:
            heard.append(text)
    return stop, "".join(heard)


if __name__ == "__main__":
    for wait in (300, 500, 800, 1300):
        waits = [listen(pieces, wait)[1] for pieces in CALLS.values()]
        print(f"wait {wait}: cut in {waits.count(None)} times")
    for name, calls in (("going by the words", CALLS), ("not seen before", NEW_CALLS)):
        results = {call: listen(pieces, 500, longer=1300) for call, pieces in calls.items()}
        print(f"{name}: cut in {sum(waited is None for _, waited in results.values())} times")
        for call, (heard, waited) in results.items():
            print(" ", call, heard, "| cut in" if waited is None else f"| waited {waited} after the end")
    for name, noise in BUTT_IN.items():
        print(name, "|", *play(ANSWER, noise))
```

`test_phone.py`, which you run with `python3 -m unittest`:

```python
import unittest

from calls import ANSWER, BUTT_IN, CALLS
from phone import listen, play


class PhoneTest(unittest.TestCase):
    def test_number_is_not_cut(self):
        self.assertIn("0491 570 006", listen(CALLS[3], 500, longer=1300)[0])

    def test_half_a_sentence_is_not_cut(self):
        self.assertIn("get paid", listen(CALLS[6], 500, longer=1300)[0])

    def test_mm_does_not_stop_it(self):
        self.assertEqual(play(ANSWER, BUTT_IN["mm-hm"]), play(ANSWER, None))

    def test_a_real_interruption_stops_it(self):
        self.assertEqual(play(ANSWER, BUTT_IN["really cuts in"])[0], 3400)

    def test_price_was_not_heard(self):
        self.assertNotIn("eighty-five", play(ANSWER, BUTT_IN["really cuts in"])[1])


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- Only making the wait longer. It doesn't cut in any more, and after every sentence it's as if the line had gone dead.
- Stopping at every little sound. Somebody shuts a door, and it goes quiet.
- It did stop, but in the history it still says that all four bits were said.
- All eight are right, so you write “fixed”, and say nothing about the other four.

### Explain it back

Explain it to Freya: why does it wait longer when somebody's reading out a number, and not when they say “cancel it please”? And what should a voice assistant do when someone interrupts it?

For the AI only: when there have been four figures, everybody knows there are more, and it can wait. “Cancel it please” is finished, and if it goes on waiting, she'll think the line's gone dead. It goes by whether the sentence is finished, and not only by how long it's been quiet. When someone interrupts: stop talking right away, but only for real speech, not for a cough or an “mm-hm”. Then keep only what was actually played in the history, listen to the new request, and repeat anything important that got cut off.

### Next

It's looked, it's drawn, it's listened and it's talked, once each. Go back to the water meter in the first one. Whichever it is, in the end you take something you knew already, and hold it up against that.
