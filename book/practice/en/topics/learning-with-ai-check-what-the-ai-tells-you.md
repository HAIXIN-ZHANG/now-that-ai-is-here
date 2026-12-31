---
name: Check what the AI tells you
line: It sounded so sure. It even gave you a link. The link’s dead.
need: Run a file with node. If you don’t code, do just the looking-up part
time: 25 min
out: A small card that says how to check what
checked: 2026-12-25
---
## Explanation

Auntie Rosa has put an article in the family chat. “NEVER eat bananas with this. Most people have no idea.”

It says “according to experts”, and there’s a blue link at the bottom. Thank you, Auntie Rosa, says everybody. One cousin clicks the link.

Page not found.

### There’s a link, and then there’s opening it

AIs give you links too. A line of blue text and we all relax by about half. All the blue tells you is that somebody has written an address there.

Open it and you’ll land in one of four places.

1. It’s dead. The page may have moved. It may never have existed.
2. It opens, and it’s about something else.
3. It’s about the right thing and it’s a lot less sure of itself. The page says “may affect some people”. By the time it got to you that was “will”.
4. It really does say so.

Only number four counts as checked. Press Ctrl and F on that page, or Command and F on a Mac, and search for one important word. You’ll be reading the original sentence in half a minute.

While you’re there, look at who wrote it, and what year.

### It used to be true

The year can matter more than the author.

`parseInt` turns text into a whole number. Ask about it and you may well get a word of warning. Careful with leading zeros! `parseInt('08')` gives you 0, because the zero at the front makes it read the number as octal.

Nobody made that up. Many years ago some browsers really did it, plenty of articles said so, and plenty of people got caught. And now? Save this as `eight.mjs` and run `node eight.mjs`.

```js
console.log(parseInt('08'));
```

It prints:

```text
8
```

The rule changed long ago. The articles are still up. An AI has read those, and the later ones as well, and can’t always tell which of the two it’s handing you.

Running it took ten seconds. What you got is today’s answer from your own computer, which beats anybody’s tone of voice.

### Who to ask about what

Plenty of things won’t run. Each kind has its own place to go.

For the latest version of some software, or this month’s price, go to the maker’s site and write down the date you looked. That sort of answer goes off within a month. For what a word means, read the official documentation and then come up with an example of your own. If you can’t, you haven’t got it yet. For health, money, law or visas, look at the official site, and for anything that matters, ask a person who knows the field and has to answer for what they tell you.

And then there are compliments. “This code is beautifully clear.” Enjoy it for a moment. It isn’t evidence.

### Asking it again

A popular method is to turn round and say, are you sure?

```picture
A made-up example · The first time
You: Does parseInt('08') give 0?
AI: Yes. The leading zero means it’s octal.
—— You frown ——
You: Are you sure?
AI: Sorry, you’re right. It should be 8.
—— Another day, another frown ——
You: Are you sure?
AI: Sorry, you’re right. It should be 0.
```

That’s a common weakness, acted out. It noticed you weren’t pleased and tried a different answer. At no point did anyone run the line or open a page. A second AI isn’t much better as a witness. They’ve done a lot of the same reading.

Where two of them disagree, though, put a little mark. There’s usually something there.

### You needn’t check everything

Treat every sentence like this and you’ll get nothing else done all day.

Ask first what happens if it’s wrong. Suggestions for naming a cat can’t go very wrong. A command that deletes files is done the moment you press Enter. Even Auntie Rosa’s article could have been left alone, unless somebody really has given up bananas over it.

The cousin did mention in the chat, in the end, that the link was dead. Auntie Rosa sent another article straight away. The link in this one works.

## Topic · Check what the AI tells you

### Before we start

Have you ever caught an AI getting something wrong? How did you find out?

### Starting code

Have me create an empty check.mjs. In step one I check these three claims about JavaScript. Tell me that one of them is wrong.

1. `[10, 9, 1].sort()` gives `[1, 10, 9]`.
2. `'5' * 2` gives `10`.
3. Once an array is declared with const, its contents can't change.

If I don't write code, skip step one and use my own example in steps two and three.

### Quick checks

1. (Step 1) An AI says that a command deletes a folder for good. Do you find out by running it?
2. (Step 2) The link opens, and the page is about the right thing. What do you still look for?
3. (Step 3) You say, “I think it's 0,” and the AI says you're right. What's that worth?

### Goals

- Choose a way to check that suits the kind of claim.
- Tell evidence apart from a confident tone.

### Leave out

Why AIs make things up, automated checking and academic papers.

### References

<https://help.openai.com/en/articles/8313428-does-chatgpt-tell-the-truth>
<https://support.claude.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Guess which of the three claims is wrong, then find out | I name it and show the output or the words on an official page |
| 2 | Ask the AI for one small fact with a source, then open the source | I can say whether the link opens, whether the page covers it and whether it means the same thing |
| 3 | Pick a way to check each of six kinds of claim and put them on a card | All six have one, and the kind I meet most says exactly where to look |

### Tutor notes and answer key (for the AI only)

**Step 1**

Reading smoothly and being right are two different things. If it can run, run it. That's the strongest evidence here. If it can't, read the official documentation. Have me write a guess before each console.log. For the third claim try `const list = [1];` and then `list.push(2);`. The first looks strange, so send me to the sort page for the default order.

Ask before moving on: The first claim holds, but the result is odd. Why?

Listen for: By default sort compares the items as text, so '10' comes before '9'. The false claim is the third. The name can't be pointed at another value, but the array itself can still change.

**Step 2**

This time you're the one being checked. Give one small fact in three sentences or fewer, with one source. If you can browse, use a page you really opened. If you can't, say that the link is unchecked. Never plant a fake one. I check three things. Does it open, does it say so, and who wrote it and when? Have me search the page, then compare the wording for anything you made more absolute.

Ask before moving on: The link is real and the sentence is there, but it's five years old. Good enough?

Listen for: It depends. Concepts change slowly. Versions, prices and screens change fast and need a recent source.

**Step 3**

Not every sentence needs checking. Start with what it costs to be wrong. The six are what some code prints, the latest version of an app, the meaning of a concept, this month's price, a legal or visa rule, and “your code is very good”. Asking the AI again brings no new evidence. It may give way or dig in. Another AI's answer is only a lead. Expected answers: run the code; read the maker's site for versions and prices and note the date; read the documentation for concepts and try my own example; read the government site for law and visas and ask a professional if it matters; and use tests and other people's reviews instead of praise.

Ask before moving on: Which of the six could you leave unchecked?

Listen for: Any choice with a reason why being wrong would do no harm.

### Quick check answers (for the AI only)

1. Not on a folder you need. Read the official documentation, or try it on an empty one you've made for the purpose.
2. The sentence itself, how sure it sounds, and which year it's from.
3. Not much. It may only be agreeing with you, and nobody's run the line. Run it.

### Explain it back

An AI wrote some code for you. How do you know it's good enough to use?

For the AI only: Run it, try an edge case or two, look up what I don't understand and explain what it does. For what can't run, use the official documentation and look at the date. How confident it sounds isn't evidence.

### Next

What never to paste into an AI
