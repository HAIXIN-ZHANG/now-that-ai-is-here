---
name: What to say when the answer isn’t there
line: “I couldn’t find it” is a good answer too.
need: Have built a tiny RAG
time: 40 min
out: A small helper that knows when not to answer, and a count of two kinds of mistake
paid: ai
checked: 2026-12-30
---
## Explanation

When you ask the way in a town you don’t know, the worst that can happen isn’t meeting someone who doesn’t know it either.

It’s meeting someone very obliging, who isn’t sure and doesn’t like to say so. He thinks for a moment and points left. “Should be down there, just a bit of a walk.”

You thank him, and walk for twenty minutes.

### It’ll always find something

A helper that answers from your material starts by searching. And the trouble with that is that **a search always comes up with something.**

You ask whether dogs are allowed at the local pool, and there isn’t a word about dogs anywhere in the rules. The search doesn’t say so. It brings what’s most like it: “No running at the poolside.” The model sees a passage, and somebody waiting, and goes along with it: “Yes, they are! Please make sure your dog doesn’t run.”

So thoughtful. And not a word of it is based on anything.

It needs stopping, then, and in two places.

### The first gate: if it isn’t like it, don’t show it

Every passage that’s found comes with a number that says how alike it is. Draw a line. Below it, don’t ask the model at all and just say you didn’t find anything. That saves money, and it’s one chance fewer to talk nonsense.

Where does the line go? Take some real questions and see. Here are seven, and the material has nothing at all on three of them:

```js
const asked = [
  { score: 0.88, inDocs: true }, { score: 0.79, inDocs: true }, { score: 0.71, inDocs: false }, { score: 0.63, inDocs: true },
  { score: 0.55, inDocs: true }, { score: 0.47, inDocs: false }, { score: 0.33, inDocs: false },
];

for (const line of [0.3, 0.5, 0.75]) {
  const madeUp = asked.filter((q) => q.score >= line && !q.inDocs).length;
  const missed = asked.filter((q) => q.score < line && q.inDocs).length;
  console.log(`line at ${line}: ${madeUp} answered from nothing, ${missed} left unanswered`);
}
```

It prints:

```text
line at 0.3: 3 answered from nothing, 0 left unanswered
line at 0.5: 1 answered from nothing, 0 left unanswered
line at 0.75: 0 answered from nothing, 2 left unanswered
```

See how it goes? When one kind goes down, the other goes up. Move the line higher and there’s less nonsense, and questions it could have answered are shut out too. And then there’s the one at 0.71. It’s very much alike, and there’s simply no answer. It’s higher than 0.63, so no line in the world will separate those two.

That’s why the two kinds of mistake have to be **counted separately**. If all you watch is “no nonsense”, the safest thing is never to answer anything, and then the helper may as well go home.

If you change the model that does the searching, all these numbers change, and you have to draw the line again.

### The second gate: allow it to say no

The one that was so much alike has got through and is in front of the model. So the instructions need to say it plainly. Answer only from these passages. If it isn’t in them, say it isn’t.

Agree on the exact words too, for instance just `NOT_FOUND`. Then the program can recognise it, swap it for a kinder sentence, and count how often it happens. When you check, look for whether it’s in there, not for an exact match. It may throw in a full stop for good measure.

If you don’t write that, it’ll mostly answer regardless. If you do, it’s a lot better, and it still won’t listen every time. That’s why there are two gates, and why a person looks at whatever really matters.

Sometimes the material has half of it. “When do you open on Sunday, and can I bring the dog?” The opening time’s in there. So give that half first and then say you couldn’t find the other. It’d be a pity to answer none of it.

### How to say no

“I’m sorry, I’m unable to answer your question.”

It’s very polite, and it shuts the door. The person asking really has got a dog.

A better way of putting it brings three things along: where you looked, what you didn’t find, and what to do now.

```text
The pool rules have the opening hours and what to wear, but nothing about pets.
You could ring the front desk. The number’s on the sign at the entrance.
```

Now they know there’s no point in asking the same thing three different ways, and they know where to go next. You needn’t apologise at length. And don’t make up a phone number while you’re at it. Making up phone numbers is what it’s best at.

### Keep the ones it couldn’t answer

Every `NOT_FOUND` is somebody who really wanted to know something you hadn’t written down.

Collect them for a week and read through them. If thirty people asked about dogs, find out, and put that sentence in the rules. Next week it’ll know. Sometimes the helper isn’t being dim. It’s that when the rules were written, it never crossed anyone’s mind that a dog might turn up.

Some people think that saying “I don’t know” all the time doesn’t look very clever. But people have a long memory for who gave them directions. The one who says, “Sorry, I’m not from here either, but there’s a newsagent up ahead, ask in there”, you’re grateful to. You remember the one who pointed left as well.

## Topic · What to say when the answer isn’t there

### Before we start

1. Someone at a help desk says they're not sure about something. How do they have to say it for you to be fine with it?
2. Which is worse, not answering something it should, or answering something it shouldn't?

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real call in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses fake answers and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the fake answers and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

Have me make a new folder called no-answer, or another name if there is one already, open it in VS Code and create two files.

data.mjs:

```js
// found is the first passage that was found, score is how alike it is, answer is what the material really says.
export const questions = [
  { text: 'How much is refunded if I cancel 4 hours before?', found: 'Cancel within 6 hours of the start and half is refunded', score: 0.82, answer: 'Half is refunded.' },
  { text: 'When can I pick up my test?', found: 'Pick up marked tests about a week later', score: 0.74, answer: 'In about a week.' },
  { text: 'Does parking cost anything on Sundays?', found: 'On Sundays the school oval is open too, for free', score: 0.58, answer: 'On Sundays you can park on the oval for free.' },
  { text: 'If I cancel, can I give my place to a friend?', found: 'Cancel within 6 hours of the start and half is refunded', score: 0.66 },
  { text: 'Is there anything for children?', found: 'Please come 10 minutes early', score: 0.41 },
  { text: 'Can I get a tax invoice?', found: 'Bring the name you enrolled under', score: 0.38 },
];

// A fake model that costs nothing. If it isn't allowed to say no, it answers regardless.
export async function askModel(question, { mayRefuse = false } = {}) {
  if (question.answer) return question.answer;
  return mayRefuse ? 'NOT_IN_NOTES' : 'Yes, no problem at all.';
}
```

answer.mjs:

```js
import { questions, askModel } from './data.mjs';

for (const question of questions) {
  console.log(question.text, '→', await askModel(question));
}
```

Run it with `node answer.mjs`.

### Quick checks

1. (Step 2) You draw a line for the score and don't answer below it. Does that take care of all the made-up answers?
2. (Step 3) How do you get a model to say that it isn't there?
3. (Step 4) What's missing if it only says “Sorry, I don't know”?

### Goals

- Stop answers that aren't based on anything with two gates, and know what each lets through.
- Write a “couldn't find it” that's of some use.

### Leave out

Checking every sentence automatically, follow-up questions and handing over to a person.

### References

<https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations>
<https://developers.openai.com/api/docs/guides/evaluation-best-practices>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once and mark the answers that aren't based on anything. Count both kinds of mistake | All 3 that should be answered were. So were all 3 that shouldn't be |
| 2 | The first gate: below a certain score, don't ask the model | Only 1 that shouldn't be answered still gets through, and none that should be is lost. I can say where the line is and why |
| 3 | The second gate: allow it to say it isn't in the notes | The one that got through is stopped too, and both counts are 0 |
| 4 | Turn that into a sentence that's useful | Each of the three has one that says what was looked at, what wasn't found and who to ask |
| 5 | Optional, costs a little. Run the six questions with a real model | Both counts are written down. If something's wrong, I can say which gate to change |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Stop any program that's still running.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it this time. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. Older or borrowed keys stay, because another program may be using them.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.

### Tutor notes and answer key (for the AI only)

**Step 1**

A search always comes up with a passage, even one that has nothing to do with it. The model sees a passage and easily goes along with it. Count the two kinds of mistake separately, answered when it shouldn't be and not answered when it should. If I look at only one, the other easily gets worse. Hints: Compare with found. Which answers can be backed up? Those with an answer are the ones that should be answered. Write two counters.

Ask before moving on: Someone is told they can give their place to a friend. What happens?

Listen for: The friend turns up and nobody knows anything about it. A made-up answer does more harm than none.

**Step 2**

If it isn't even alike, there's no need to ask the model. That saves money and one chance to make something up. The line has to come from my own questions, and with another embedding model it has to be drawn again. Hints: Write down the six scores from high to low first. What's the lowest among those that should be answered? Put the line a little below it, at 0.5, say.

Ask before moving on: With the line at 0.7, the question about the friend would be stopped. Why not do that?

Listen for: Parking is at 0.58. It could be answered and would be stopped as well. 0.66 is higher than 0.58, so one line can't separate the two.

**Step 3**

“Give my place to a friend” is very much like the rule on cancelling, but the rule doesn't say whether that's allowed. Alike doesn't mean there's an answer. Say plainly that it may decline, and agree on the exact words, so the program can recognise them. Hints: Add `{ mayRefuse: true }` to the call. With a real model, that means writing in the instructions: if the answer isn't in the material, reply only NOT_IN_NOTES. When the program sees those words, it counts as not answered.

Ask before moving on: It's in the instructions. Does a real model always listen?

Listen for: Not always. There'll be a lot fewer, but not none. So it still has to be measured with questions.

**Step 4**

People ask because they need to get something done. If all they hear is that we don't know, they're still stuck. Three things: what I looked at, what I didn't find, and what they can do now. If half of it can be answered, give that half first. Hints: For example, “The rule on cancelling only covers refunds. It doesn't say whether you can pass your place on. Best to ask the front desk.” Don't turn it into a long apology. If a phone number or a time isn't in the material, don't make one up.

Ask before moving on: What else are the questions it couldn't answer good for?

Listen for: Write them down. The ones that keep coming up belong in the material.

**Step 5**

Six questions mean at most six calls, and those stopped at the first gate needn't be asked. If a wrong one gets run twice more, count that in beforehand, two extra for each. The official package tries again after a failure, so multiply each call by its number of tries. Tell me the total and call only when I say yes. A real model varies, so run a wrong one twice more before drawing a conclusion. Hints: Three lines in the instructions: use only this passage, if it isn't there reply only with those words, don't guess. Send found along with the question. Count the way you did in step 1.

The key doesn't go into the code and needn't be copied. Use the .env in the folder from “Your first call”. If the two folders sit side by side, run `node --env-file=../ai-first-call/.env answer.mjs`. If it's somewhere else or has another name, run pwd in that folder first, then `node --env-file="the/path/it/printed/.env" answer.mjs`. The official package has to be installed in this folder as well. If I deleted the key last time, I go back to step 2 of that topic and make a new one.

Ask before moving on: It's started to say “not in the notes” to everything. What do you do?

Listen for: See whether the passage it found is enough, and then add an example to the instructions where part of the answer is there.

Quick checks: 1. No. Some are very much alike and there's still no answer. 2. Say plainly that it may, and give it fixed words for it. 3. It doesn't say what was looked at, or who to ask now.

Watch for measuring only made-up answers and moving the line so high that nothing gets answered, and then thinking it's improved, for checking the refusal with an exact match, which one extra full stop defeats, and for a phone number in the reply that doesn't exist.

### Explain it back

Your boss says, “Don't let it say it doesn't know, that looks stupid.” What do you say? And what should the assistant do when it can't find an answer?

For the AI only: One made-up answer and people stop trusting it. Saying what was looked at and who to ask makes it look reliable. It should say what it looked for, say the answer isn't there, and point to someone who can help.

### Next

What an agent is, and when you don't need one
