---
name: Turn a recording into words, then listen again
line: They were short of saws. It wrote that they were short of sores.
need: Can write a little Python. A Mac is the least trouble, and on other computers you record a bit yourself. 1 GB of free disk
time: 55 min, plus the wait for a model of about 500 MB to download
out: Meeting notes with times in them, and a list of which sentences you have to listen to again
checked: 2026-12-31
---
## Explanation

When we were small there was a song that was always on the radio, and Auntie Bev sang along to it for twenty years. There was one line in it that she sang as “take my tea, too, when you go”.

One day at somebody else’s place she saw the words written down. It was “take me, too, when you go”.

She thought about that. Well, she said, tea makes sense as well. It’s a long way.

### What it writes down is the line it sounds like

That’s how a computer turns a recording into words, too. It hears a bit of sound and writes down the words that sound most like it. Where it can’t make something out, it doesn’t leave a gap. It chooses something that makes sense, and puts that in.

So its mistakes aren’t like typing mistakes. You can see a typing mistake straight away. When this gets something wrong, the sentence runs smoothly and all the words are real words. It’s only that nobody said that.

Auntie Bev’s the same. Tea’s a real word, and she was always in tune.

### What goes wrong most easily

- **Names.** People, shops, medicines. It’s never met them, so it writes something common that sounds the same.
- **Numbers.** Fourteen and forty are only a whisker apart.
- **The short word.** Do and don’t, can and can’t. Lose one bit of sound, and it means the opposite.
- **Two people talking at once.** It often writes down only one of them. And unless you ask for more, it doesn’t tell you who said what.
- **When nobody’s talking.** In a quiet patch, some models will write down a sentence that nobody ever said.

You can show it a list first and tell it who’s going to be there. Sometimes that helps, sometimes it doesn’t, and sometimes the name comes out right and something else goes wrong. Whether it’s had the list or not, you still have to check.

Taking a bit more trouble with the recording saves far more than mending it afterwards. Put the microphone in the middle of the table, turn off the fan, and when somebody says a price or a date, ask them to say it again.

### How do you count what it got wrong?

First you need one that’s right, that you’ve listened to and written down yourself, word by word. A minute or two is enough. Then count how many words you’d have to change to get from what it wrote to the right one:

```python
def wrong(said, heard):
    said, heard = said.split(), heard.split()
    row = list(range(len(heard) + 1))
    for at, one in enumerate(said, 1):
        last, row[0] = row[0], at
        for k, two in enumerate(heard, 1):
            last, row[k] = row[k], min(row[k] + 1, row[k - 1] + 1, last + (one != two))
    return row[-1]


for heard in ("take one four times a day", "take one forty times a day", "take won for times a day"):
    print(heard, "| wrong:", wrong("take one four times a day", heard))
```

It prints:

```text
take one four times a day | wrong: 0
take one forty times a day | wrong: 1
take won for times a day | wrong: 2
```

The third has more mistakes in it, and anybody can still understand it. The second has only one word wrong, and it’ll do somebody harm. So besides counting how many are wrong, count separately whether the few that matter are right.

### Does it know how sure it is?

A lot of tools give you a number for how sure they are. That number can tell you whether a whole recording’s noisy. It can’t tell you which word’s wrong. When it hears “me” as “my tea”, it’s every bit as sure of itself.

What you can rely on a bit more is still something from outside. If there’s a name that’s certain to come up at the meeting and it isn’t in the notes, go back and listen. If there’s a number in a sentence, go back and listen to it, every time. Each sentence has a time on it, so you can go straight there, and for a meeting of thirty minutes it only takes two or three.

### Say so before you record

There are voices in a recording, and you can tell whose they are. Before you record, tell everybody what it’s for, how long you’ll keep it, and whether some outside service gets to hear it. In some places it’s against the law to record without saying so. The rules aren’t the same everywhere, so look them up first.

If your own computer does the writing down, the voices don’t have to go anywhere. The file’s still there, though. Once the notes are written and checked, delete the recording on the day you said you would.

Auntie Bev went on singing “take my tea, too”.

When my cousin got married, the whole table sang it along with her, and so did the bride. She thought that was how it went.

## Topic · Turn a recording into words, then listen again

### Before we start

1. Have you ever talked to your phone and had it type? Which word or name does it get wrong most often?
2. What sort of computer have you got? On a Mac, the computer can read something out by itself, and that can be our recording.
3. If you've got a real recording there, don't use it yet. This time we use one that's made up.

### Starting code

“Slow Wood” is a woodwork school, and it's made up. The ticket:

```text
WOOD-9  Notes from the weekly meeting, without losing another evening

Nina: I write up the meeting every Wednesday, and it's half past nine before I'm done.
Can't we record it and have AI write it down?
Mal: The last program we had kept putting me down as Mum.

Done means:
- a meeting of half a minute turns into words with times on them in a few seconds
- with names, dates and money, we can say which sentences to listen to again
- the recording doesn't leave this computer
```

Use Python 3.13. Make a new folder called `wood-talk`, or use another name if there's one already. On a Mac or Linux:

```bash
mkdir wood-talk && cd wood-talk && python3.13 -m venv .venv && source .venv/bin/activate && pip install faster-whisper==1.2.1 numpy
```

On Windows use PowerShell, and type these one line at a time:

```powershell
mkdir wood-talk; cd wood-talk
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install faster-whisper==1.2.1 numpy
```

Then download the model, [faster-whisper-small](https://huggingface.co/Systran/faster-whisper-small). It's about 500 MB, and you don't have to sign in:

```bash
hf download Systran/faster-whisper-small --local-dir whisper-small
```

Make `make_talk.py`, paste this in as it is, and type `python make_talk.py`:

```python
"""Has one of the Mac's own voices read out a made-up meeting, and saves it as clean.wav. Then adds the noise of a planer and saves noisy.wav."""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SAID = """Today is Wednesday the 30th of December. Nina, Mal and Shaun are here.
First, the Saturday woodwork group goes down from 15 people to 12. We haven't got enough saws.
Second, the projector in room 3. Mal will fix it before 4 o'clock on Friday.
Third, the new fees. $90 for adults and $65 for students. We didn't settle the deposit today, so that waits until next time."""

if __name__ == "__main__":
    if Path("clean.wav").exists():
        sys.exit("There is a clean.wav already. Nothing was changed.")
    Path("said.txt").write_text(SAID, encoding="utf-8")
    subprocess.run(["say", "-v", "Karen", "-o", "talk.aiff", "-f", "said.txt"], check=True)
    subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@16000", "-c", "1", "talk.aiff", "clean.wav"], check=True)
    with wave.open("clean.wav") as talk:
        sound = np.frombuffer(talk.readframes(talk.getnframes()), np.int16)
    loud = np.random.default_rng(1).normal(0, 3300, len(sound))
    with wave.open("noisy.wav", "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(16000)
        out.writeframes(np.clip(sound + loud, -32768, 32767).astype(np.int16).tobytes())
    print(f"made clean.wav and noisy.wav, {len(sound) / 16000:.0f} seconds each")
```

If you're not on a Mac, read out what it says in `SAID` yourself, record it as `clean.wav` with 16000 hertz, one channel and 16 bits, and then add the noise. We haven't tried that on Windows or Linux.

### Quick checks

1. (Step 3) One recording has 3 words wrong and another has 10. Which do you mend first?
2. (Step 4) The tool says it's ninety-five per cent sure. The sentence is “we agree to the refund”. Do you have to listen to it again?
3. (Step 5) You recorded for an hour, and for the first twenty minutes nobody said anything. In the words you get back, will those twenty minutes be empty?

### Goals

- Turn a recording into words with times on them, on your own computer.
- Count how many words are wrong, and then look separately at the few that matter.
- Choose which sentences to listen to again from a list of names and from the numbers, not from “how sure it is”.
- Say what has to be agreed with everybody about a recording, from making it to deleting it.

### Leave out

Who said what, words that come up while somebody's still talking, and how to turn the words into proper minutes.

### References

<https://github.com/SYSTRAN/faster-whisper>
<https://github.com/openai/whisper/blob/main/model-card.md>
<https://docs.python.org/3/library/wave.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Listen to `clean.wav` and `noisy.wav`, following along in `said.txt` | I can say which words in the noisy one I couldn't make out myself |
| 2 | Write `hear.py`: read it in, turn on “skip it when nobody's talking”, and print every sentence with its time | There are words for both. I can say how many seconds it took |
| 3 | Take out the punctuation, compare it with `said.txt`, and count how many words are wrong | There's a number for each. For the clean one, I can point to the wrong words one by one |
| 4 | List the words that are certain to be said, and report the ones that aren't in the notes. Mark every sentence with a number in it “listen” | “saws” is reported. The name that's wrong shows up too |
| 5 | Go down the list, listen again, put it right, and write it up as notes. Write three lines of rules for recording, and answer a comment | Every sentence in the notes has a time. What was changed is written down |

### Tutor notes and answer key (for the AI only)

The words and numbers below come from an M4 Pro Mac with 24 GB of memory, running on the processor only (2026-12-31, faster-whisper 1.2.1, small). The voice was Karen, which comes with macOS, and she's clearer than a real person. Mine won't be the same, so go by what I get.

**Step 1**

Tell me first: a person listens first. If a person can't make it out, don't expect it to.

If `say` can't find Karen, type `say -v '?' | grep en_` and choose another voice.

Ask before moving on: How would a real meeting be different from this recording?

Listen for: There's only one voice, reading clearly, with nobody talking over it and nobody a long way from the microphone. A real one can only be harder.

**Step 2**

Tell me first: a recording's a long row of numbers, sixteen thousand for every second. Hints in order: use `wave` to read it into numbers, and divide by 32768 to get them between minus one and one. If you hand it the file's name instead, some combinations of versions give an error. The one here did, so read it in yourself. `WhisperModel("whisper-small", device="cpu", compute_type="int8")`. What `transcribe` gives you comes out while it's still listening, so it hasn't really finished until you put it in a `list`.

`vad_filter=True` is “skip it when nobody's talking”. Here we put twenty-five seconds of silence in front of the clean recording. With it turned off, the first sentence was marked as starting at 0.0 seconds, so if you went there to listen, you'd hear nothing. With it turned on, it said 24.7, which is right.

What I should see: the recording's 25 seconds long, and each one takes two to three.

Ask before moving on: In the part where nobody was talking, it didn't write anything strange here. Can you say that it won't?

Listen for: No, only that it didn't this time. Whisper's own notes say that it can write down things nobody said.

**Step 3**

Hints in order: take out the punctuation first, make everything small letters, and split it into words. Decide for yourself whether “the 30th of December” and “30 December” count as different. In `said.txt` it's the first, and it sometimes writes the second, and that counts as three words wrong here.

What I should see: 68 words in all, with 6 wrong in the clean one and 10 in the noisy one.

The six in the clean one: three are the date, which nobody minds. Two are “Shaun are here”, which turned into “Shauna here”. And one is “We haven't got enough saws”, which turned into “enough sores”.

In the noisy one, “the Saturday woodwork group” turned into “the Saturday river of food”, and “Mal will fix it before 4 o'clock” into “Mal will fix the crew for 4 o'clock”.

Ask before moving on: Only 6 wrong out of 68, and half of those are the date. Can we send it out?

Listen for: No. One of them is the saws. Whoever goes shopping from these notes will come back with ointment. And there's no Shauna.

**Step 4**

Tell me first: about the number for how sure it is. In the clean one every sentence has -0.22, and the one that's wrong has exactly the same as the ones that are right. In the noisy one they all have -0.30. All it can tell you is whether the whole recording's noisy. Hints in order: write the names as a list, and look for them one at a time, among the words and not in the whole text, because “Shaun” is inside “Shauna”. `re.search(r"\d", text)`, and any sentence with a figure in it is marked “listen”.

What I should see: in both of them “shaun” and “saws” are missing.

Marking the figures lets something through: “We haven't got enough saws” and “We didn't settle the deposit” have no figures in them, and if a “not” goes missing there, it means the opposite. Let me find that myself, and then add it.

Ask before moving on: “Saws” isn't there. Did it hear wrong, or did nobody say it at the meeting?

Listen for: We don't know, and that's why somebody has to go back and listen. The list only says where to listen. It doesn't say what the answer is.

**Step 5**

What the notes look like: the time, who's going to do what, by which day. What wasn't decided has a place of its own: “Deposit: not settled”.

The three rules should have in them: say so before you record. Once the notes have been checked, delete the recording within so many days. Don't hand it to an outside service.

Nina's comment: “If we give it the list of names first and have it go by that, we don't need to listen again, do we?”

I should come up with: we can give it to it, with `initial_prompt`, and then test it again. We tried that here. Shaun came out right, and the saws were still sores. In the noisy one, a “waits” that had been right turned into “rates”. So whether it's had the list or not, you still listen again.

### Quick check answers (for the AI only)

1. See first what's wrong. If one of the 3 is a sum of money, mend that one first.
2. Yes. It's a sentence that matters, and being sure isn't the same as being right.
3. Not necessarily. They may be empty, or there may be a few sentences nobody said. Turn on the switch that skips the quiet parts, and then listen to a bit here and there.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `hear.py`:

```python
import re
import time
import wave

import numpy as np
from faster_whisper import WhisperModel

from make_talk import SAID

MUST = ["nina", "mal", "shaun", "saws", "deposit"]  # certain to be said at this meeting


def load(name):
    with wave.open(name) as talk:
        if (talk.getframerate(), talk.getnchannels(), talk.getsampwidth()) != (16000, 1, 2):
            raise SystemExit("It has to be a wav with 16000 hertz, one channel and 16 bits")
        return np.frombuffer(talk.readframes(talk.getnframes()), np.int16).astype(np.float32) / 32768


def words(text):
    """Only words and numbers, in small letters. Punctuation doesn't count as a mistake."""
    return re.sub(r"[^\w' ]", " ", text.lower().replace("’", "'")).split()


def wrong(said, heard):
    """How many words you'd have to change to get from what it heard to what was said."""
    row = list(range(len(heard) + 1))
    for at, one in enumerate(said, 1):
        last, row[0] = row[0], at
        for k, two in enumerate(heard, 1):
            last, row[k] = row[k], min(row[k] + 1, row[k - 1] + 1, last + (one != two))
    return row[-1]


if __name__ == "__main__":
    model = WhisperModel("whisper-small", device="cpu", compute_type="int8")
    truth = words(SAID)
    for name in ("clean.wav", "noisy.wav"):
        start = time.time()
        parts = list(model.transcribe(load(name), language="en", vad_filter=True)[0])
        heard = words(" ".join(part.text for part in parts))
        print(f"== {name}: {time.time() - start:.1f} seconds, {wrong(truth, heard)} of {len(truth)} words wrong")
        for part in parts:
            mark = "listen" if re.search(r"\d", part.text) else "      "
            print(f"{part.start:5.1f} {mark} {part.avg_logprob:.2f} {part.text.strip()}")
        print("not heard:", [word for word in MUST if word not in heard])
```

### Common mistakes (for the AI only)

- It reads smoothly, so it gets sent out.
- Only saying “ninety-one per cent right”, and not which words are wrong.
- Looking for a name with `in` on the whole text. “Shaun” is in there, because it's inside “Shauna”.
- Using the number for how sure it is to choose what to listen to.
- Practising on real meetings and real customers.

### Explain it back

Explain it to Mal: why might it still put you down as Mum, and why don't you have to worry this time? And how do you check a transcript without listening to the whole recording?

For the AI only: it writes what it sounds most like, and names go wrong most easily. But we've got a list, and Mal should be on it. If Mal isn't there, that gets reported, and somebody goes back and listens to those few seconds. In general, I keep a list of names and terms that must appear, and I flag every line with a number, a date or money. Each line has a timestamp, so I replay just those few seconds. The model's confidence score doesn't tell me which word is wrong.

### Next

It listens to all of it, and then gives you the words. What if it has to answer while you're talking? First you have to know when a person's finished.
