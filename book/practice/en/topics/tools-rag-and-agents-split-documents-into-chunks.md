---
name: Split documents into chunks
line: One cut in the wrong place, and nobody knows what half back is half of.
need: Can use `split` and loops
time: 40 min
out: A small program that cuts by headings and sentences
checked: 2026-12-30
---
## Explanation

Nan’s recipes are in an old exercise book. One winter the roof leaked, the glue gave up, and now it’s a pile of single pages.

You pick one up. “Add two more spoons, put the lid on, low heat for forty minutes.”

Two spoons of what? What’s in the pot? That’s all on some other page.

### Why cut it up at all?

If an AI is to answer from your documents, someone has to find the right bits first and put them in front of it. And finding needs a unit. You can’t have every search come back with the whole book.

So you cut the material into small pieces beforehand, which are called chunks, and store them. When a question comes in, you compare it with them and take out the few that are most like it.

If there isn’t much, you needn’t cut at all. An article of Anthropic’s from 2024 says that below two hundred thousand tokens, about five hundred pages, you can just hand over the lot. Only then it reads five hundred pages every time, which is slow and dear, and the article says you’ll want caching for that. If what you’ve got is a notice of two pages, leave the scissors in the drawer.

### Cutting by length is what the leak did

The least trouble is to count letters and cut whenever you’ve got enough. Watch where that lands:

```js
const book = `Beef stew: brown the beef. Add two spoons of flour and a cup of stock, low heat for two hours.

Cucumber salad: slice the cucumbers. Add two spoons of vinegar and half a spoon of sugar, eat at once.`;

for (let i = 0; i < book.length; i += 70) console.log('[' + book.slice(i, i + 70).replaceAll('\n', ' ') + ']');
```

It prints:

```text
[Beef stew: brown the beef. Add two spoons of flour and a cup of stock,]
[ low heat for two hours.  Cucumber salad: slice the cucumbers. Add two]
[ spoons of vinegar and half a spoon of sugar, eat at once.]
```

How much vinegar goes in the cucumber salad? The answer’s in the third piece, and that piece never mentions a cucumber. It’s the same with how long the stew takes. The name’s in the first piece and the time’s in the second, sharing a room with the cucumbers.

No letters were lost. What got lost is which of them belong together.

### Cut along the seams that are there

Whoever wrote it has already divided it up for you. If there are headings, go by the headings. If not, look for blank lines, and failing that, full stops.

There’s a blank line between those two recipes. Cut there and you’ve got one dish per piece, nice and clean.

What if a piece is too long? Say there are ten dishes in a chapter. Somebody asks about cucumbers, and nine dishes that have nothing to do with it come along as well. The one line that matters drowns, and comparing gets less accurate too. So look for the next seam down. Put sentences in one at a time, and when the next won’t fit, start a new piece. Don’t cut a sentence in half just so that they’re all the same size.

There’s no size that’s right for everyone. When somebody says five hundred words is best, that’s their documents and their questions.

### Every piece says who it is

If each of Nan’s loose pages had “Beef stew, page 2” along the top, nothing would have been lost.

So put where it came from at the start of every piece you cut:

```text
Beef stew (Nan’s recipes, page 2, changed in 2019)
Add two more spoons of flour, put the lid on, low heat for forty minutes.
```

With the heading it makes sense by itself, and it’s easier to find as well. The name of the file, the page and the date are for the answer, so it can say where it got that from.

And a number. If the recipe’s changed from forty minutes to fifty, you have to find the old piece, take it away and put in the new one. Without a number they’re both still there. Some people will get a forty-minute stew and some a fifty, and it’s all down to luck.

### Should they overlap a bit?

Sometimes one thing falls right across two pieces. So some people have the second piece repeat the last sentence of the first, and then it joins up.

What that costs is more material. The same sentence gets found twice and takes up two places. So don’t repeat anything to begin with. Try it with questions, and if an answer really is stuck in a gap, then do it.

### How do you know you’ve cut it well?

Don’t look at how many pieces there are. Look at this. Write down a few questions that people really would ask, find the piece with the answer, and **cover up all the others. Can you answer it from this one alone?**

If you can’t, see what’s missing. If it’s the name of the dish, add the heading. If it’s the second half of a sentence, move the cut. If three different things are mixed up in there, cut it finer.

Then read through them one by one. A lot of people skip that. Twenty pieces take five minutes, and quite often you’ll come across one that’s nothing but a heading, with nothing at all underneath.

## Topic · Split documents into chunks

### Before we start

1. Do you know that RAG looks things up first and answers after that?
2. If you could only show an AI two short passages, how would you cut up a handbook?

### Starting code

Have me make a new folder called split-doc, or another name if there is one already, open it in VS Code and create split.mjs:

```js
const doc = `# Cancellations
Cancel 6 hours or more before the start and you get a full refund. With less than 6 hours to go, you get half back. If you don't come and don't tell us, there's no refund.
# Parking
There are two spaces at the front door, first come, first served. On Sundays the school oval behind us is open too, and it's free.
# What to know
Please come 10 minutes early. Bring your book and your worksheets. Phones have to be on silent. Handouts and laptops are here for you to use. Your teacher marks the tests, and you can pick yours up about a week later. Bring the name you enrolled under. If a test isn't picked up within two months, it goes straight into the recycling.`;

const chunks = [];
for (let i = 0; i < doc.length; i += 90) chunks.push(doc.slice(i, i + 90));
console.log(chunks);
```

Run it with `node split.mjs`.

### Quick checks

1. (Step 1) Why not give it the whole handbook every time?
2. (Step 2) What's the biggest trouble with cutting at a fixed length?
3. (Step 4) Besides the text itself, what else should each chunk carry?

### Goals

- Cut by the shape of the content, and say why I cut it like that.
- Use a few questions to check whether it's cut well.

### Leave out

Having a model do the cutting, how to cut code and tables, and storing it in a database.

### References

<https://www.anthropic.com/research/contextual-retrieval>
<https://developers.openai.com/api/docs/guides/embeddings>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once. Write three questions people would ask and see which chunk could answer each by itself | Next to each of the three it says “it can” or what's missing |
| 2 | Cut by headings instead | There are three chunks, and “half back” and “less than 6 hours” are in the same one |
| 3 | Cut the longest one again by sentences, with at most 160 characters to a chunk | No sentence is cut in two, and no chunk has more than 160 characters |
| 4 | Put the heading in front of each chunk, and store a number and the section it came from | I take out the last chunk and know what it's about without looking at the others |
| 5 | Go through the three questions from step 1 again and decide whether neighbouring chunks should share a sentence | All three can be answered, and I can say what an overlap brings and what it costs |

### Tutor notes and answer key (for the AI only)

**Step 1**

For one question, only the few chunks that fit best are given to the model. Chunks are those cut-up slips of paper, and a good one makes sense by itself. Hints: Write the questions the way real people would, such as “I'm two months late, have you still got my test?” Find the chunk with the answer. Looking at that one alone, can you answer it?

Ask before moving on: Context windows are big these days. Why not hand over everything?

Listen for: When there's a lot it won't fit, reading all of it every time is slow and dear, and what matters gets lost in it. For something as small as this one, handing over all of it would actually be fine.

**Step 2**

Whoever wrote it has already divided it up with headings, so follow those first. How to cut depends on what the file looks like. If it has headings, use them. If not, look at paragraphs and then sentences. Hints: A heading line begins with `# `. `doc.split(/^# /m)` cuts before every heading. The first item is empty, so drop it with `filter(Boolean)`.

Ask before moving on: Are the three about the same length now? What's the trouble with the long one?

Listen for: No. “What to know” mixes books, tests and several other things, so searching gets less accurate.

**Step 3**

Too long, and several things are mixed up in it. Too short, and it has no beginning and no end. Cut it into sentences first and put them in one by one, starting a new chunk when the next won't fit. 160 is a number for practice. For real work, try it with questions. Hints: Separate the heading from the text first. Sentences: `body.match(/[^.]+\./g)`, and trim each one. If the current chunk plus this sentence is more than 160, put the chunk away and start again from this sentence.

Ask before moving on: What does your program do with a single sentence that's longer than 160?

Listen for: That depends on how I wrote it. A sensible way is to let it be a chunk of its own and not force a cut.

**Step 4**

Once it's cut, “two spaces at the front door” no longer says what kind of spaces. Put the heading back in front of every chunk. Store a number, the section and the date of the last change as well, so an answer can say what it's based on. Hints: Store each as `{ id, title, text }`. In text write “What to know: …”. The limit on length can go by the text alone.

Ask before moving on: The rules change. What happens to the old chunks?

Listen for: If I can find which section they came from, I can delete the whole section and put in the new one. Without that, old and new get found together.

**Step 5**

Sometimes the answer falls right between two chunks, so some people have the next one repeat the last sentence of the one before. An overlap makes more material, and the same thing gets found twice. Look at the questions first and add it only if it's needed. Hints: Go through the three questions once more. Find a question whose answer needs two sentences in a row. Are those two in the same chunk now?

Ask before moving on: Somebody says 500 words per chunk is best. What do you do?

Listen for: Take it as a starting point and try it with my own files and questions.

Quick checks: 1. It's slow and dear, and with more material it won't fit. 2. It cuts sentences in two and separates the condition from what follows. 3. The heading, where it came from and a number, and best of all the date it was last changed.

Watch for looking only at the number of chunks without reading them one by one, for forgetting to put away the last few sentences, so a piece of the material is missing, and for a heading that ended up as a chunk of its own with nothing in it.

### Explain it back

How do you know you've cut it well? And how do you decide where to split a document?

For the AI only: Try it with real questions and see whether the chunk with the answer is enough by itself. I follow the document's own structure first, headings and then sentences, and I check that each chunk makes sense by itself.

### Next

Build a tiny RAG, with sources
