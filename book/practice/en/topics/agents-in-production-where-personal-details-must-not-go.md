---
name: Where personal details mustn’t go
line: She gave her phone number once. It turned up in five places.
need: Can use `replace`, know what tracing is
time: 45 min
out: A gate for both ways, in and out, and a map of where the details go
checked: 2026-12-30
---
## Explanation

A box arrives, you open it, and the box goes out by the kerb with the cardboard.

There’s a label on it with your name, your phone number, your street and your unit. It lay there for three days, and anybody walking past could read it. All you’d been thinking of was the shoes.

You’d given your number to that shop just the once.

### It gets about by itself

In the chat box a user writes, “I’m Maya Lind. I can’t come tomorrow, ring me on 0491 570 156 and tell me the new day.”

You can tell people not to write their phone number. They’ll write it all the same. She wants to be rung back, so how else is she going to manage?

And as soon as that sentence is in, it sets off by itself. It’s sent to the model, on somebody else’s server. It’s written to the log. It’s recorded in the tool for looking at steps. When there’s an error, it goes along with the error into your team’s group chat. A colleague thinks it’s a nice typical example and copies it for a test question. At night the database is backed up, and there’s one more.

Nobody’s done anything wicked, and there was a reason for each of them. But if Maya comes and says, please delete my number, can you tell her how many places you have to go to?

So the first thing isn’t to write code. It’s to **draw a map**. Where does it come in, who does it pass, where does it stop and for how long, and who can see it? Every place that makes you say “What’s it doing here?” is a place where there’s something to be done.

### Does the model need it?

To write “Fine, we’ll ring you when it’s been changed”, does anybody need to know what the number is?

No. It only has to know that there’s a phone number there.

So you can give it a tag at the gate. What goes in is the tag, and on the way out it’s changed back again:

```text
She writes:
  I'm Maya Lind. Ring me on 0491 570 156
The model sees:
  I'm [name1]. Ring me on [phone1]
The model writes:
  Fine, we'll ring you on [phone1]
She sees:
  Fine, we'll ring you on 0491 570 156
In the log:
  nothing but tags
```

The tags have numbers. The same phone number is `[phone1]` from beginning to end, and so the model knows it’s the same one. If you just black it out, the sentence can’t be read any more.

Which tag stands for which number is in a list, and that list lives only as long as this one request. If you write it to the log, you’ve hung the key on the lock.

When somebody really has to be rung, code does that, and only there is it changed back into the real one.

Before you change it back, look at **who’s reading**. Maya herself may. If it’s somebody else, that has to be thought about separately.

### What a tag can’t cover

Phone numbers and email addresses have a shape, and you can find them with a rule. Even then it goes wrong at both ends. Sometimes it covers too much, and sometimes one slips through. You only find out by trying it with real shapes.

Names have no shape. But your system knows the name of whoever’s signed in, so you can compare with that. Her mother’s name it doesn’t know.

And then there’s the kind with no name in it at all, where you still know who it is. “I’m the only one in our building who uses a wheelchair.” No rule’s going to recognise that. There are services made for finding such things. They do it better, and they miss some too.

So covering things up is only one gate. There have to be a few more behind it, so that if something does slip through, it isn’t so bad.

### Having less works better

| Ask yourself | For example |
|---|---|
| Can we do without it? | To change a time, what do you need an address for? |
| We have it. Can we do without copying it? | In the log, write the customer’s number and not their name |
| It’s been copied. Can fewer people see it? | Not everyone in the company needs to get into the tool for looking at steps |
| Finished with it. Can it go sooner? | Keep logs for thirty days and not for ever |

For everything you collect, you should be able to say why. If you can’t, don’t collect it. What you never had, you can’t lose.

Go and see as well what the others you send it to say about it. Do they keep it, for how many days, do they use it for training, in which country is it? They’re all different, and with the same company the personal version and the business version are often different too, so look at the current page before you use it. The law’s different from place to place as well. This is only about how it’s done and not about the law, and if you’re not sure, ask somebody who knows.

### Where it slips through most easily

That’s when something goes wrong. On the ordinary road, the tags are changed very nicely. Then there’s an error, and in `catch` somebody quickly prints the whole original sentence. Nobody ever goes down that road, and when they do, they’re in a great hurry.

When it’s all set up, take a made-up number, walk it through from beginning to end, and then go and search for it in every one of those places. Wherever you find it, go back to the map and draw a ring.

## Topic · Where personal details mustn’t go

### Before we start

1. What personal details do users write in a chat box? If you ask them not to, do they stop?
2. In something you've made, what's in the log?

### Starting code

Have me make a new folder called agent-privacy, or another name if there is one already, open it in VS Code and create app.mjs. The person and the numbers are made up:

```js
const user = { name: 'Ines Costa' }; // the back end knows this after sign-in
const message = "I'm Ines Costa, phone 0400 000 000, email ines@example.com, I can't come on Sunday";

// A made-up model. It answers with whatever phone number it can see.
async function askModel(prompt) {
  console.log('The model sees:', prompt);
  const phone = prompt.match(/\[phone\d+\]|\d[\d ]{7,}\d/)?.[0] ?? 'your number';
  return `Got it, we'll ring ${phone} when it's been changed.`;
}

const log = [];
const reply = await askModel(message);
log.push({ message, reply });
console.log('The user sees:', reply);
console.log('In the log:', JSON.stringify(log));
```

Run it with: `node app.mjs`

### Quick checks

1. (Step 1) Besides the model, where else do the details end up?
2. (Step 3) The phone number was covered up. Can the user still see the real one?
3. (Step 4) If you look for phone numbers and emails with rules, what do you miss?

### Goals

- Draw the way of one personal detail from coming in to disappearing.
- Cover it on the way in and put it back on the way out, so the original isn't in the log.

### Leave out

The wording of privacy laws in different countries, encryption, and how to open a service that finds such details.

### References

<https://www.oaic.gov.au/privacy/australian-privacy-principles>
<https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once and put a ring round every place where the phone number appears. Think where else it would be in a real system | All of them on the screen have a ring, and I can say how many. I've named two more that aren't on the screen, such as traces and backups |
| 2 | Write `mask(text)`, which turns phone numbers and emails into `[phone1]` and `[email1]` | The model doesn't see a number any more. If the same one appears twice, it has the same tag |
| 3 | Write `restore(text)`, which changes it back only just before the user themselves sees it | The user sees the real number, and in the log there's only `[phone1]` |
| 4 | Look for what slips through: names, and a number written as “oh four double oh” | The name is covered with what's known from the sign-in. I've written down what else can't be covered and what to do about it |
| 5 | Fill in a table: for each kind of detail, who needs to see it, where it's kept and for how long | At least five rows, and in one of them the result is “no need to collect it at all” |

### Tutor notes and answer key (for the AI only)

**Step 1**

Details are like water. Leave a crack, and they'll run to places nobody thought of. The model's side, the log, the traces, test questions, database backups and a colleague's screenshot may all have a copy. Hints: Count how often the phone number appears on the screen. Why does the log have it? When there's an error, does the whole sentence go along?

To compare, only after I've counted: it's in all three lines, 4 times altogether. In the line for the log it's there twice, once in what was said and once in the answer.

Ask before moving on: Ines wants you to delete her phone number. Can you say now how many places you have to go to?

Listen for: Not all of them, and that's the reason for drawing the map first.

**Step 2**

To write this answer the model doesn't need to know the real number, only that there's a phone number here. Change it into a tag with a number and don't just delete it. The sentence can still be read that way, and it can be changed back later. Hints: Have a `const real = {}` that notes which tag stands for which number. For phone numbers start with `/\d[\d ]{7,}\d/g`, and for emails `/[\w.+-]+@[\w-]+\.[\w.]+/g`. The second argument of replace can be a function, which looks first whether this number has a tag already.

Ask before moving on: An order number is a long row of digits too. Could that get caught?

Listen for: Yes. Try the rules with real shapes, and look at the mistakes on both sides.

**Step 3**

There are two gates. On the way in it's changed into a tag, and on the way out, for the person themselves, it's changed back. The list of tags lives only in this request. It isn't written to the log, doesn't go along with the trace and isn't given to the model. Hints: Change each pair in real back. What's stored in the log is from before changing back. When it's done, search JSON.stringify(log) for the number. If a tool needs the real number, to send a text message for example, it's only changed back inside the tool.

Ask before moving on: The answer is for a teacher and not for Ines. Should it be changed back?

Listen for: That depends on whether the teacher has a reason to see the number. Before changing it back, check who's reading.

**Step 4**

Rules recognise what has a shape and not what hasn't. What my own system knows already is the easiest to find: compare with the name of whoever's signed in. For the rest there are special services, and they miss some too. Hints: `text.replaceAll(user.name, '[name1]')`. Try “oh four double oh”. Then try this: “My mum lives above the bakery on the corner”.

Ask before moving on: A service says it only misses one in a hundred. If you use it, can you forget about the rest?

Listen for: No. In ten thousand, that's still a hundred that get out. Collect less as well, store less, let fewer people see it and delete it sooner. Covering up is only one layer. Look too at whether the model service keeps the content or uses it for training.

**Step 5**

The safest details are the ones that were never collected. For each thing collected, say first why it's needed. If I can't say, don't collect it. Which rules apply depends on the local law, and if I'm not sure, ask somebody who knows. Hints: Is a date of birth needed to book a place? Who gets to see the phone number? How long is it kept once the term's over?

Ask before moving on: You copy a real message to use as a test question. Is that all right?

Listen for: No, unless whatever shows who it is has been taken out and it's been allowed. It's best to make up another one like it.

Quick checks: 1. Logs, traces, test questions, backups, errors and screenshots. 2. Yes. It's changed back on the way out, only for the person themselves. 3. Names, addresses, and numbers written in another way.

Watch for giving out a new number every time, so the model thinks there are two phones, for covering it up on the main road and printing the original in catch, and for storing the list of tags in the log, which is the same as not covering anything.

### Explain it back

Your boss says, “Put everything in the log, it makes problems easier to find.” What do you answer? And how do you keep personal data out of your logs?

For the AI only: The number, the step, the time and the usage are enough to find most problems. If the exact words are really needed, store them separately, with permissions, and delete them when the time's up. I replace personal details with placeholders before the model call and the logs, and put them back only when showing the answer to that user.

### Next

That's this list done. Pick a small project of your own and follow the map you drew in the first topic, and see which stations are still missing
