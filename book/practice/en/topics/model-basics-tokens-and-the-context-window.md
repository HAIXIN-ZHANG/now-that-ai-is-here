---
name: Tokens and the context window
line: It hasn’t got a bad memory. The desk is only so big.
need: Have used any AI chat
time: 30 min
out: A table of tokens you’ve counted yourself
checked: 2026-12-30
---
## Explanation

You’ve been chatting with an AI all afternoon. The code’s on its third version. Then, very politely, it asks whether you’re using a Mac or Windows.

You told it that two hours ago. Scroll up and there it is, every word. You can see it. It probably can’t.

### The chat is yours, the desk is its own

When a model answers, all it can look at is the pile of text that’s been put in front of it. That pile is called the **context window**. It has a size, like a desk. However much you like putting things on it, it’s only so wide.

Your conversation isn’t the only thing there. The product has already left instructions about how to behave. The files you uploaded are spread out on top. The answer it’s busy writing needs a corner as well.

The long chat on your screen is a record the product keeps for you, and you can scroll back to any day you like. The model has no such record to leaf through. The two look much alike, which is how the misunderstanding starts. You think you’re both on the same page, and it may only be holding the last few.

```picture
Only in the chat
You: I’m on a Mac.
AI: Right, noted.
—— Still on the desk ——
You: Let’s start with an enrolment page.
AI: First version’s ready.
You: The button’s too small.
AI: Third version’s ready. Are you using a Mac or Windows?
```

What happens when the desk is full depends on the product. Some take the oldest things off. Some boil them down to a summary first. Some simply say the conversation’s too long. If what went was something you mentioned right at the start, it may ask you again, and very nicely too.

### You say one thing, it reads everything

The model doesn’t remember by itself. Between two answers it keeps nothing at all. The most honest way to run a conversation goes like this. You send your second message, and the product puts everything so far back on the desk, with the new message on the end. The model reads it from the top and carries on. So the longer you talk, the heavier each message gets.

Real products have more tricks. Some shorten the old part, some bring only a bit of it along. Let’s do the sums the honest way first.

Length is counted in a unit called a **token**, which we’ll get to in a moment. Say one question and its answer come to 300, and nothing’s ever thrown away.

| By now | On the desk this time |
|---|---|
| Round 1 | 300 |
| Round 2 | 600 |
| Round 10 | 3,000 |

It feels as if ten rounds came to 3,000. But it started from the top every time, so all ten together make 16,500, counting what it read and what it wrote.

That shows why it gets heavier. It isn’t a bill. The product’s own instructions aren’t in it, and if you do pay by use, reading and writing have different prices, and some services store the repeated part and charge less for it. Cheaper or not, it still takes up the desk.

### The desk is measured in tokens

A window isn’t measured in words. Before a model reads anything, the text is cut into small pieces, and each piece is a token. It may be a whole word, part of one, or a punctuation mark.

```picture
Please| change| the| back|ground| to| dark| mode|.
A sketch. Every model cuts in its own way, and you’ll count some for yourself later.
```

Why not simply use words? Earlier translation models did. They carried a fixed list of words, and if one wasn’t on it, they had to look it up in a dictionary. In 2015 three researchers put out a draft of a paper, published the year after, that did something else. It broke unknown words into smaller pieces. A model may never have met “unfriendliest”, but it’s met “un” and “friend” and “liest”, and put together they get it somewhere.

The size of the pieces is a compromise. With whole words, no list is ever long enough, because somebody online will invent a new one tomorrow. With single letters you can write anything at all, but a short sentence turns into a very long queue. So the pieces are neither big nor small. Common words come whole, and rare ones are put together. Today’s models read more or less this way, and they write this way too. If the answer arrives in little bursts, that’s because it’s being written in them.

It also means the same text can come to a different number with a different model. In December 2026, Claude’s own glossary says its newer models cut text in a new way and get about 30 percent more tokens out of the same words than its older ones do. That’s only about theirs, and others count for themselves. The words haven’t changed. The ruler has.

### To estimate a lot, measure a little

The rulers differ, but you needn’t measure every time. Four steps will do.

1. Take a short piece of similar text and count it once, with the counter for the model you mean to use. For English measure English, and for code measure code.
2. Divide the tokens by the words, which gives you the tokens per word.
3. Multiply that by the number of words in the other text.
4. Count the other text as well and see how far off you were. If it’s a long way, try again with a sample that’s more like it.

Say your sample is 200 words and comes to 260 tokens. That’s 1.3 a word. The other piece is 650 words, so you guess 845 and then count it. Those numbers are made up to show the sums. You’ll have to measure your own.

Near enough is good enough. When there’s real money in it, go by the usage the service reports.

### What’s on the desk when it “forgets”

| What you see | What it probably is |
|---|---|
| It asks about something you’ve already said | It’s no longer on the desk, or it got lost in a summary. Now and then it’s still there and simply wasn’t used. You can’t tell which from the question. |
| In a new chat it doesn’t know you | A new chat is an empty desk, unless the product brings a few notes across for you. |
| It won’t take your big file | The file alone may be bigger than the desk. It may also be a limit on uploads, how large and how many, which each product sets for itself. See what the message says. |
| It stops halfway through a sentence | It’s reached the limit for one answer, which is counted in tokens too. Ask it to carry on. |

None of this means it’s broken. And if you get cross with it, you’ve only put one more sentence on the desk.

### Before the desk fills up

Don’t wait for it to forget. When one job’s finished, that’s a good moment to change desks. Write a little note before you go, and paste it at the start of the new chat.

```text
Working on: the enrolment page, third version
Decided: I'm on a Mac; the button goes bottom right
Still to do: show how many places are left
Tried, no good: reloading by itself, it wipes a half-filled form
```

You can have the AI write a first draft and then correct it. It can see what’s on the desk. Which of it matters, only you know.

### Tokens on a price list

When a model’s described as having “1 million tokens”, that’s the size of the desk. On the bill for an API it’s tokens as well, but there reading and writing are counted separately and paid for separately.

## Topic · Tokens and the context window

### Before we start

1. Has an AI ever forgotten something you said earlier in a long chat?
2. Have you come across the word token? What do you think it is?

### Starting code

No code needed. Have me open OpenAI's token counter at <https://developers.openai.com/api/docs/tokenizer> and get these two sentences ready. They mean the same thing:

```text
There are three seats left this Sunday at 10 a.m.
Questa domenica alle 10 ci sono ancora tre posti liberi.
```

### Quick checks

1. (Step 1) Is a token the same as a word?
2. (Step 3) What's in the context window besides the message you just sent?
3. (Step 4) When a chat gets very long, does the cost of each message change?

### Goals

- Estimate roughly how many tokens are in a piece of text.
- Explain why an AI “forgets” and know what to do about it.

### Leave out

How text is cut in detail, what goes on inside the model, and rankings of window sizes.

### References

<https://developers.openai.com/api/docs/tokenizer>
<https://platform.claude.com/docs/en/build-with-claude/context-windows>
<https://platform.claude.com/docs/en/build-with-claude/token-counting>
<https://platform.claude.com/docs/en/about-claude/glossary>
<https://platform.claude.com/docs/en/about-claude/pricing>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Paste each sentence into the counter, then some code of my own | A table with three rows, showing words and tokens |
| 2 | Guess first, then count. About how many tokens are in an article of 1,000 words or so? | Both numbers are written down and I can say why they differ |
| 3 | Draw the desk. What goes into one request? | At least four things are on it, its answer included |
| 4 | Do the sum. Each question and answer is 500 tokens together and everything's kept. How much is on the desk at round 20? | I have a rough number, and can say why it keeps growing and what this sum leaves out |
| 5 | Write three habits of my own. When do I start a new chat, and what do I bring along? | All three are definite enough to follow tomorrow |

### Tutor notes and answer key (for the AI only)

**Step 1**

A model doesn't read word by word. Text is first cut into small pieces called tokens. One may be a word, half a word or a punctuation mark. Different models cut differently, so the same sentence can give different numbers. This page counts for OpenAI's models and is only a guide for others. Hints: Paste the English sentence and look at the number underneath. Then the Italian one. For the code, any ten lines I wrote will do.

Ask before moving on: Look at the colours. Is there a word that's been cut in two?

Listen for: Whatever's on my screen. Common words are often one piece, while rare and long ones are more likely to be cut.

**Step 2**

There's no need to count every time, a rough idea is enough. Estimates are only for planning, and real costs come from the usage the API returns. Hints: From the table in step 1, how many tokens is it per word on average? Multiply by 1,000. Then find an article and paste it in to check.

Ask before moving on: In your table, how many tokens per word are the English and the code? If you used the English figure for that code, how far out would you be?

Listen for: The sum done with my own numbers. The figures differ, so they can't be mixed, and with another model I'd have to measure again.

**Step 3**

The context window is a desk. The model sees only what's on it, and the desk has a fixed size. On it are the instructions the product wrote, the part of the conversation that's been kept, files that were pasted in, the message I just sent and the answer it's writing. A “memory” feature in a chat also works by putting a few notes back on the desk. Hints: Start with what you can see. Think of files you've uploaded. Its answer needs room too.

Ask before moving on: If the window's very large, should you put everything in?

Listen for: No. The more there is, the slower and dearer it gets, and the lines that matter are more easily buried.

**Step 4**

The model doesn't remember the last round by itself. The simplest way is to send the whole earlier conversation again each time, and that's what we count here. It's simplified. Many products shorten old parts, bring only some along or cache what repeats. The sum adds reading and writing together and leaves out the product's own instructions, so it isn't a bill. It shows one thing, that if the old part stays, each message gets heavier. Hints: Round 1 has 500 on the desk. Round 2 has the last round plus this one. Round 20 is about twenty lots of 500.

Ask before moving on: Take a long chat of your own. Roughly how many rounds was it and how long was each? By the same sum, how much was on the desk in the last round, and how much is it with all the rounds added up?

Listen for: My own numbers. The last round is about the rounds times the length of one. Everything added up is about the length of one times (1 up to the number of rounds). With the numbers in this step, round 20 is about 10,000 and all twenty come to about 105,000, both including what it wrote.

**Step 5**

When the desk is full, some products turn the old part into a summary and others say it won't fit. Both lose details. Writing my own note before changing chats beats filling the gaps after it's forgotten. Hints: When a job's finished is a good time to start a new chat. Bring the goal, what's decided and what's still to do. The progress line in this prompt is a note like that.

Ask before moving on: It says “I remember you told me that earlier”. How do you know it can really see it?

Listen for: Ask it to quote the exact words, then scroll up and compare.

Quick checks: 1. No. It may be a word, part of one or a punctuation mark, and each model cuts its own way. 2. The product's instructions, the earlier conversation, files and its answer. 3. If I pay by use and the old part's all kept, yes, because it's read again each time. If the product shortens or caches it, it grows more slowly. On a monthly plan I'd mostly notice my allowance going faster.

Watch for one company's counter used for another's costs, explaining the same thing over and over in one chat because “it's broken”, and thinking a new chat can still see the old one.

### Explain it back

You've been in the same chat for a long time and its answers start going wrong. What do you think has happened, and what do you do? Why can a long chat cost more per message?

For the AI only: There's probably too much on the desk, and what matters is buried or was lost in a summary. I write a note, start a new chat and see whether the answers improve. In the simplest setup every message sends the earlier conversation again, so there's more to read each time. Many products shorten or cache the older part, so the real cost can be lower.

### Next

Why models make things up
