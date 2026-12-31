---
name: Ask a question someone can answer
line: “My code doesn’t work.” All anyone can do with that is guess.
need: Have used any AI chat
time: 25 min
out: A question template you’ll actually use
checked: 2026-12-25
---
## Explanation

Someone rings the nursery. “It’s about my pothos. I don’t think it’s very happy.”

The man at the nursery holds the phone and waits for the rest. There is no rest.

### Everything he had to ask

Not happy how? The leaves are going yellow. Which ones, top or bottom? Bottom. Three of them. Where does it live? On a windowsill, facing north. Has anything changed lately? It got a bigger pot last week. And how often do you water it?

“Every day. If it looks unhappy I give it a bit extra.”

Ah, says the man at the nursery.

That took five minutes, and the answer was in the last sentence. If the first one had carried all of it, he could have helped on the spot.

An AI that gets “my code doesn’t work” is slightly worse off than the nursery. It isn’t much of a one for asking back. Quite often it just guesses, and explains its guess beautifully. Off you go to change the soil. You change it three times. It was the water.

### Say it in one breath

Put what came out of that phone call in order. The same things work for code.

- **What you’re after.** A healthy plant.
- **Where it’s happening.** A north-facing windowsill, a new pot. For code, which computer and which versions.
- **What you did.** Watered it once a day.
- **What you saw.** Three yellow leaves at the bottom. If it’s an error, copy the whole thing. Don’t retell it.
- **What you thought would happen.** More water, faster recovery.

The last one gets left out most, and it’s a little embarrassing to say aloud. It’s also the one that got the “ah”. Your idea and the facts part ways somewhere, and nobody else can see where until you tell them what the idea was.

### Take in a leaf, not the balcony

When it’s time to paste some code, people turn generous. Here, have all three hundred lines.

Say you’ve written a small program that works out the next day to water things, and it comes back with something odd. Save it as `water.mjs` and run `node water.mjs`.

```js
const plants = [
  { name: 'Pothos', every: '3 days', light: 'north' },
  { name: 'Mint', every: '1 day', light: 'east' },
];

function nextDay(plant, today) {
  const gap = Number(plant.every);
  return today + gap;
}

for (const plant of plants) {
  console.log(`${plant.name}: day ${nextDay(plant, 10)}`);
}
```

It prints:

```text
Pothos: day NaN
Mint: day NaN
```

`NaN` means that whatever came out of the sum isn’t a number.

Don’t paste it anywhere yet. Start cutting. Take out the mint and you still get `NaN`. Take out north and east. Still there. Drop the loop and work out the pothos by itself. Still there. Keep going and you end up with one line, which you can save as `leaf.mjs`.

```js
console.log(Number('3 days'));
```

It prints:

```text
NaN
```

By now you may not need to ask anyone. `Number` won’t have anything to do with a string that has “days” in it.

Cutting has one rule. After every cut, run it again and see whether the problem’s still there. If a cut makes it vanish, don’t celebrate. Put that piece back. It’s the interesting one.

And if you do end up asking, this is about how much to paste. It takes one look to read, and there’s nobody’s name or password tucked in the middle.

### How much help would you like?

You’ve given the whole story. There’s one thing left to say, which is how far you want the other person to go.

You might want to be told what to do. You might want to hear why leaves go yellow, and then go home and look for yourself. Or you might want them to say nothing yet and just point at the place to check. All three are perfectly good requests. They take different amounts of time, and they leave different things behind in your hands.

An AI can’t tell which one you’re after, so what turns up is usually the answer. The nursery’s no different. Say nothing, and he’ll assume you’d like a green one.

## Topic · Ask a question someone can answer

### Before we start

Think of the last time you had to go back and forth with an AI before it understood. What were you asking?

### Starting code

Nothing to prepare. Ask me for a real question I got stuck on lately, about code, an app or homework. If I can't think of one, use this.

> My program has an error. What do I do?

The facts behind it: Lin is on a Mac, running seats.mjs with Node.js to print how many places are left. The output is `ReferenceError: left is not defined`. Lin has checked that the file is saved.

### Quick checks

1. (Step 1) “On my Mac, with Node.js 24, I ran node app.js and got this error.” The whole error is there. What's still missing?
2. (Step 2) You cut ten lines at once, and now there's a different error. What do you do?
3. (Step 3) How do you ask an AI when you want to learn, not just get the answer?

### Goals

- Turn a vague question into one somebody can act on.
- Ask for a hint, an explanation or the answer, whichever I need.

### Leave out

Tricks for particular AI products, role play and long prompt templates.

### References

<https://stackoverflow.com/help/how-to-ask>
<https://stackoverflow.com/help/minimal-reproducible-example>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Rewrite my question as five sentences | Aim, setup, what I did, what I saw and what I expected are all there |
| 2 | Cut what I'd paste to the minimum, then check it for things that shouldn't be shared | I can say why each line stays, and there are no passwords, names or company material |
| 3 | Write the same question three ways, asking for a hint, an explanation and the answer | All three are written and I can say which one suits this time |

### Tutor notes and answer key (for the AI only)

**Step 1**

An AI can't see my screen and doesn't know what I've tried. It fills the gaps with convincing guesses. The five parts are the aim, the computer and versions, what I did, what I saw with any error copied word for word, and what I expected. If I'm stuck, have me write only what I saw first. Afterwards play a stranger and ask one thing you still don't know. If I only ask about my own workaround, such as how to reinstall Node.js, get me to add the problem that led there.

Ask before moving on: Which of the five do you usually leave out?

Listen for: Any specific one. Expectation is the most common, and it shows where my idea and the facts part.

**Step 2**

The more I paste, the harder it is to know where to look, and cutting often turns up the cause. The example is small enough when removing one more line makes the problem disappear. Take out unrelated features, run again, swap in made-up names and look for passwords, keys, other people's details and company code. Watch for screenshots showing other windows, names and addresses. With Lin's example, have me write three lines or fewer that give the same error.

Ask before moving on: You remove a piece and the problem goes away. What does that tell you?

Listen for: That piece is involved. Put it back and start looking there.

**Step 3**

“Fix this for me” gets it fixed, and the skill stays with the AI. To learn, ask for a hint and try. If that isn't enough, ask for an explanation. Ask for the answer when time is short, and redo it alone later. If I need a pattern, offer “Don't give me code yet, tell me which line to look at”, or “Explain it with a different example, then let me fix mine”, or “Give me the corrected code and say what you changed and why”.

Ask before moving on: Which would you use the night before an interview, and which for everyday practice?

Listen for: Any choice with a reason. In an interview I have to explain it myself, so a pasted answer won't help much.

### Quick check answers (for the AI only)

1. What you're trying to do, and what you thought would happen.
2. Put them back and cut fewer. The new error may come from the cutting.
3. Say so. No code yet, one hint at a time, and let me try after each.

### Explain it back

What changed between your first question and the last one? Try this with your real problem: I'm trying to __, but __. I expected __. What should I check first?

For the AI only: The reader of the new one can start work without asking back. Look for the aim, the observation and the expectation. Leave small grammar slips alone. Template too long to use again? Shorten it.

### Next

Check what the AI tells you
