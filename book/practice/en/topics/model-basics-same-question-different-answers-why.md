---
name: Same question, different answers. Why?
line: Ask it the same thing three times and you’ll get three answers.
need: Can run a file with `node` and read a loop
time: 35 min
out: A little program that rolls dice for words, and a table comparing three answers
checked: 2026-12-30
---
## Explanation

Two people on one couch, each with a phone, ask the same AI what to have for dinner. One thing only, please.

One gets curry and the other gets sushi. They look at each other’s screens, and each thinks theirs was the cleverer one.

They try again the next evening. The curry one gets dumplings.

### What it works out is a list

A model writes by adding one small piece after another. Each time, what it works out isn’t an answer. It’s a list, with every possible next piece and how likely each one is.

After “tonight we’ll have”, curry might get thirty percent, sushi twenty and dumplings fifteen, with a long queue behind them. Then one is drawn from the list. A likely one comes up easily. An unlikely one still has a chance.

So the question was the same, and the list was more or less the same, and what came out of the hat was different. It hasn’t changed its mind. It hadn’t made one up.

If you ask for the chemical formula of water, first place takes up nearly the whole list, and you can draw as often as you like and get the same. Whether the answer moves about depends first of all on how many reasonable answers there are.

### A small step at the start, a long way at the end

Once a piece is drawn, it goes on the desk, and the next list is worked out from everything that’s been written so far.

If the first word was “curry”, then rice and naan and opening a window come after it. If it was “sushi”, you’re in a different shop altogether and the weather’s changed. The two answers read as if two people had written them. Where they parted may only have been the third word.

There’s something useful in that. If it starts off in the wrong direction, you don’t have to drag it back sentence by sentence. Delete that answer and ask again. It’s often quicker.

### There’s a dial called temperature

Before the draw, the list can be turned up or down. Turn it tight and what was big gets bigger, while what was small has hardly any chance. Turn it loose and they’re all closer together, and the oddities keep popping up. The dial’s called **temperature**.

Let’s work it out for dinner. The numbers are made up and the sums are real.

```js
const menu = { curry: 0.4, sushi: 0.3, dumplings: 0.2, crickets: 0.1 };

function turn(list, temperature) {
  const raised = Object.entries(list).map(([name, chance]) => [name, chance ** (1 / temperature)]);
  const total = raised.reduce((sum, [, value]) => sum + value, 0);
  return raised.map(([name, value]) => name + ' ' + Math.round((value / total) * 100) + '%').join(', ');
}

console.log('Tight:', turn(menu, 0.3));
console.log('As it is:', turn(menu, 1));
console.log('Loose:', turn(menu, 2));
```

It prints:

```text
Tight: curry 67%, sushi 26%, dumplings 7%, crickets 1%
As it is: curry 40%, sushi 30%, dumplings 20%, crickets 10%
Loose: curry 33%, sushi 28%, dumplings 23%, crickets 16%
```

Turned tight, dinner’s nearly always curry or sushi. Turned loose, it’s crickets about one night in six.

So if you turn it all the way down, it’ll be the same every time? The official documentation is quite blunt about this. Claude’s glossary says that even at 0, the same input can get different answers (looked up on 30 December 2026). And not every model gives you the dial. Some newer ones won’t let you touch it, so look at the page for yours first. In chat websites and apps you mostly won’t see it at all.

Don’t count on one dial to nail the answer down for you.

### And some things that aren’t luck

Two answers can also differ because what’s on the desk differs.

- One was a new chat. The other had been going for an hour, and it could see all of that.
- The product remembered a few things about you and put them in at the start.
- One searched the web and the other didn’t, or they found different pages.
- The company swapped in a new version and kept the name.

If you want to compare two, make these the same first. A new chat for each, the same words and the same model.

### What has to hold still

For naming a shop, deciding on dinner or writing a birthday card, it’s good that it changes. Ask three times and take the one you like. That’s exactly where it’s more fun than a dictionary.

For copying the total off a receipt, deciding whether a letter’s urgent or working out postage, you can’t leave it to luck. A few things help then.

| What helps | How |
|---|---|
| Less room to move | Allow only three words to choose from, fix the format, give two examples |
| Don’t ask it for sums | It finds the weight on the parcel, and your code does the multiplying |
| Try more than once | Run the same thing five times. Five out of five, and it’s probably reliable |
| Check what it hands in | Is the total a number, and is it in a sensible range? |

The last matters most. When you write a program to check its answers, don’t compare the whole sentence, or it’ll be green today and red tomorrow. Compare the bit that counts. Is the total right? Is it the right day?

And if you’ve tried something once and announced that the prompt works, that’s not far from tossing a coin once and announcing that this coin always lands on heads.

## Topic · Same question, different answers. Why?

### Before we start

1. Have you ever asked the same thing twice and got two different answers?
2. What does `node -v` print?

### Starting code

Have me make a new folder called pick-word, or another name if there is one already, open it in VS Code and create pick.mjs:

```js
// So far it says "On Sunday I want to go to the". Below is how likely each next word is. The numbers are made up.
const next = { beach: 0.5, hills: 0.3, movies: 0.15, moon: 0.05 };

function pick(choices) {
  return 'beach';
}

const count = {};
for (let i = 0; i < 1000; i++) {
  const word = pick(next);
  count[word] = (count[word] ?? 0) + 1;
}
console.log(count);
```

Run it with `node pick.mjs`.

### Quick checks

1. (Step 1) Does the model work out the next word, or how likely each word is?
2. (Step 3) If you always take the likeliest, what's good and what's bad about it?
3. (Step 5) In a test, can you require an AI's answer to match word for word?

### Goals

- Use dice to explain why answers change.
- Know when I need them steady and when a bit of change is better.

### Leave out

The formulas for top-p and top-k, and how a model works out those chances.

### References

<https://platform.claude.com/docs/en/about-claude/glossary>
<https://developers.openai.com/api/docs/guides/text>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open three new chats, ask the same thing and put the three answers in a table | The table shows what's the same and what isn't |
| 2 | Change pick so it draws a word according to the chances | In 1,000 draws all four words turn up, roughly in the ratio 5, 3, 1.5 and 0.5 |
| 3 | Add a switch that always takes the likeliest | With the switch on, all 1,000 are “beach” |
| 4 | Have it draw five words in a row for one sentence, and run it three times | The three sentences differ (if they happen not to, run it again) and I can say at which word they part |
| 5 | Sort four things into “has to be steady” and “may change” | Each has a reason, and the steady ones say how I'd manage it |

### Tutor notes and answer key (for the AI only)

**Step 1**

At each point the model works out not one word but a list with a chance for every word, and then picks from it. They have to be new chats. If I ask three times in one, it can see its earlier answers and the experiment's spoiled. Hints: Ask something with room in it, such as “Name a ginger cat. Reply with the name only”. Use exactly the same words all three times. Then try one with no room, such as “What's 3 plus 4?”

Ask before moving on: Why does the name change when 3 plus 4 doesn't?

Listen for: There are many names that are about equally good, while 3 plus 4 has practically one possibility.

**Step 2**

`Math.random()` gives a number between 0 and 1, and that's our dice. To draw by chance, lay the lengths end to end in a line and see which stretch the dice falls in. Show me an example with only two words first, then let me write it for four. Hints: Roll first, `let dice = Math.random()`. Go through them with `for (const [word, chance] of Object.entries(choices))`. If the dice is smaller than chance, take that word. Otherwise subtract chance and look at the next.

Ask before moving on: “moon” has only a 5% chance. Why does it still turn up dozens of times in 1,000?

Listen for: Unlikely doesn't mean never. With enough tries you'll meet a strange answer now and then.

**Step 3**

Some APIs have a setting called temperature. Lower prefers the likely ones, higher takes more chances. It differs by model. Some new ones don't let you change it, so look at the official page first. Even at the lowest setting it isn't guaranteed to match word for word. Hints: Give pick a second parameter called steady. When steady is true, find the likeliest one. `Object.entries(choices).sort((a, b) => b[1] - a[1])[0][0]`.

Ask before moving on: If taking the likeliest is steadiest, why not always do it?

Listen for: It gets stiff and repeats itself. For names and ideas, some change is better.

**Step 4**

For one sentence a real model chooses like this many times, and what it chose earlier affects what comes later. If one early word differs, everything after it may go somewhere else. Hints: Keep it simple, with an array holding five lists. Draw one word from each and put them together with `join(' ')`. Run it three times and circle the first word that differs.

Ask before moving on: So if two answers are very different, must it have changed its mind?

Listen for: No. One earlier word may just have been drawn differently.

**Step 5**

Changing isn't a fault, it's how it works. Where I need it steady, I hold it in place some other way. The four things are naming a cat, taking the date out of an email, writing a birthday message and deciding whether a message is a complaint. Hints: If a mistake causes trouble, it has to be steady. Detailed instructions and a fixed format reduce the changes. What ordinary code can do, don't ask a model.

Ask before moving on: For “take the date out of an email”, how would you check the answer without expecting it word for word?

Listen for: Turn what came out into a date and compare that, or check the format and range, not the whole sentence.

Quick checks: 1. How likely each word is, and then it picks one. 2. Steady, but stiff and repetitive. 3. Usually not. Check the main points, the format or the numbers.

Watch for a dice that doesn't have the earlier lengths subtracted, so later words come up too often (look there if the counts are off), for rolling again at every word when it should be rolled once, and for calling a prompt good or bad after one try.

### Explain it back

A colleague says “it was right yesterday and wrong today, the AI's broken”. How do you explain it? Why can the same prompt give different answers?

For the AI only: The model picks each word from several likely ones, so the result can change. It may have drawn the right one yesterday and not today. I test it several times and look at how often it's right, then make the instructions more precise. The provider may also have updated the model, so I'd check the release notes.

### Next

Choosing a model: quality, speed and price
