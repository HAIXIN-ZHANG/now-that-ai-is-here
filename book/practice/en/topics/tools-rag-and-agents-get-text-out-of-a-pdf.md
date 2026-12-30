---
name: Get text out of a PDF
line: You see a page. The program sees a heap of loose letters.
need: Can use arrays, `split` and `join`
time: 45 min
out: Some code that tidies up messy text, and a list of pages a person should look at
checked: 2026-12-30
---
## Explanation

You copy a paragraph from a PDF and paste it into an email, and this is what you get. One line’s broken into three, there’s a page number in the middle, and two columns are tangled up together, as if somebody had torn up a newspaper and stuck it back any old how.

You look back at the PDF. There it sits, perfectly straight. Nothing to do with me, it seems to say.

### It notes down places, not sentences

A PDF’s there to look good in print. What it promises is that the letters land in the same spot whichever printer you use.

So what’s in it is often something like this. At 72 from the left and 100 from the top, draw a P. Next to it, draw an R. That these letters are one word, that this line’s a heading and that block’s a table, it’s under no obligation to tell you.

A tool that gets the text out receives just such a heap of loose pieces, each with its position, and puts them together by guessing. Pieces at about the same height make a line. Sort them from left to right. If there’s a wide gap, put a space.

Put one together yourself and you’ll see. This is a small table with its pieces out of order, as they really can be:

```js
const pieces = [
  { x: 200, y: 120, text: '15' }, { x: 40, y: 100, text: 'Price' }, { x: 40, y: 120, text: 'Child' },
  { x: 120, y: 100, text: 'Weekday' }, { x: 200, y: 100, text: 'Weekend' }, { x: 120, y: 120, text: '10' },
];

const rows = Map.groupBy(pieces, (piece) => piece.y);
for (const [, row] of [...rows].sort((a, b) => a[0] - b[0])) {
  console.log(row.sort((a, b) => a.x - b.x).map((piece) => piece.text).join(' '));
}
```

It prints:

```text
Price Weekday Weekend
Child 10 15
```

Not bad at all. But where does it say that 10 is for weekdays and 15 for weekends? That was in the x of the two numbers, which lined up with the words above. Once it’s a line of text, it’s gone. Whoever’s reading has to count: first number, first word.

In a small table you can still manage that. But suppose the weekday box for children had been empty. Then you’d get “Child 15”. Fifteen dollars, and it looks for all the world like the weekday price.

### The usual ways it breaks

| How it breaks | What it looks like | What trouble it causes |
|---|---|---|
| A sentence cut in two | The line was full, so it went on to the next | You can’t find “free parking”. It’s become “free park-” and “ing” |
| Headers and footers | The company’s name and a page number on every page | Every passage has them, so everything looks a bit like everything |
| A table that’s come apart | A string of numbers, and no telling whose | You quote the wrong price |
| Two columns | Half a sentence from the left, half from the right | It almost makes sense, which makes it the hardest to notice |
| Nothing | Not a single letter | That page is a scan, a photo |

The repairs are mostly homely little rules. If a line’s on every page, take it out. If a line’s full and has no full stop, join it to the next. For each row of a table, bring the words from the top down with it, as in “Child ticket: weekday 10, weekend 15”, so that it makes sense by itself.

The rules are made for the file you’ve got. If you have another that’s laid out differently, look again. And mind the hyphens at the ends of lines. Some are there because a word was cut in two, and some belonged there all along.

### There are no letters in a photo

With a scan, you can see the letters. All the program sees is a picture. The letters have to be recognised first, which is called OCR. Or you give the page as an image to a model that can look at pictures.

Both make mistakes. 0 and O, 1 and l, a decimal point. If it’s the amount on a contract, somebody has to check it against the original.

### Mending it isn’t what matters most

Knowing what didn’t get mended is.

If three pages out of two hundred are spoiled, never mind. Write them down and ask someone to look. The trouble starts when nobody knows. The program goes past the empty page without a sound, and when somebody asks about what was on it, the answer is that the material doesn’t say.

So every passage carries with it which file it’s from and which page. Pages that are empty, have hardly any text or are full of tables go on a list. And at the end, really do open the original and check a few spots: a piece of ordinary text, a table, and the messiest page there is.

And ask first whether there’s anything else. That PDF was most likely saved from a Word file or a web page. Find that one, and you can spare yourself all of the above.

## Topic · Get text out of a PDF

### Before we start

1. Have you copied text from a PDF and had all the line breaks come out wrong?
2. Do you have a PDF you could practise on? It's fine if you don't.

### Starting code

Have me make a new folder called pdf-text, or another name if there is one already, open it in VS Code and create pages.mjs. This is what came out of a PDF with three pages:

```js
export const pages = [
  'Blue Whale Tutoring Handbook\nCancellations\nCancel 6 hours or more before the start and you get a full\nrefund. With less than 6 hours to go you get half back.\nPage 1',
  'Blue Whale Tutoring Handbook\nPrices\nSubject single pair\nEnglish 60 110\nCoding 75 140\nPage 2',
  '',
];
```

### Quick checks

1. (Step 1) Why does a sentence get broken into two lines?
2. (Step 2) What harm does it do to keep the line that's on every page?
3. (Step 4) A page comes out empty. What does that tell you?

### Goals

- Name the common faults in text taken from a PDF and repair each of them once.
- Keep pages that came out badly from slipping into the material unnoticed.

### Leave out

Writing a PDF parser, installing OCR and what's in pictures.

### References

<https://mozilla.github.io/pdf.js/>
<https://github.com/unjs/unpdf>
<https://pypdf.readthedocs.io/en/stable/user/extract-text.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Print the three pages and mark where they differ from the sheet of paper they were | At least four places marked, and I can say which would make an AI answer wrongly |
| 2 | Take out the line that's on every page, and the page numbers | Searching what's left finds neither “Handbook” nor “Page 1” |
| 3 | Join the broken sentence, without swallowing the heading | “full refund” can be found, and “Cancellations” is still a line of its own |
| 4 | Turn the price table into sentences, and put the empty page on a list | There's “Coding: single 75, pair 140”, the list has page 3, and every passage carries its page number |
| 5 | Optional. Take a PDF of my own, get the text out with a ready-made package and check three places against the original | I've written down what came out right, what came out wrong and which pages a person should look at |

### Tutor notes and answer key (for the AI only)

**Step 1**

A PDF notes which letter is drawn where, and often doesn't note that this is a paragraph and that's a table. The order and the line breaks that come out are the tool's guesses. If the material is wrong, no search, however good, will help later. Hints: Look at what comes after “a full”. Which lines are on every page? In the price table, which column does 60 belong to? And what about page three?

Ask before moving on: Which place is the most likely to give someone a wrong price?

Listen for: The table. The numbers have been parted from the column names, and an AI has to guess.

**Step 2**

What repeats on every page is called a header or footer. If it stays, every passage has it, and everything looks alike in a search. Don't put the name itself into the code. Count which lines turn up on several pages, and it works for other files too. Hints: Look only at the pages that have text. A line is on every page if `filled.every(page => page.split('\n').includes(line))`. Recognise page numbers with `/^Page \d+$/`.

Ask before moving on: What goes wrong with this in a file of only one page?

Listen for: Every line is on every page, so all of it would be deleted. Do it only when there are at least two pages.

**Step 3**

A line only breaks in mid-sentence when it's full. If it ends before that, it's mostly a heading or a table. Here we use a simple rule: if a line has 40 characters or more and doesn't end in a full stop, join it to the next. The rule was made for this file, and another one needs another look. Hints: Use a loop and keep hold of the line you're joining to. Look at `line.length >= 40` and `!line.endsWith('.')`. Put a space in between.

Ask before moving on: What do you watch for if a line ends in a hyphen?

Listen for: Whether a word was cut in two. If so, take out the hyphen and join without a space. If the hyphen belongs there, as in “part-time”, it stays.

**Step 4**

Once a table has lost its boxes, each row has to carry the column names. If I can't mend something, writing it down honestly for a person is better than quietly putting it in. An empty page is most likely a scanned picture and needs OCR, which means recognising the letters in a picture. Hints: Split the top line at the spaces to get the column names. Split each row at the spaces and put together “Coding: single 75, pair 140”. Store each passage as `{ page, text }`, and put empty ones in needsHuman.

Ask before moving on: Why keep carrying the page number along?

Listen for: So an answer can tell people which page to check.

**Step 5**

There's no need to parse a PDF myself. There are packages. For JavaScript unpdf and PDF.js are common, for Python pypdf. Choose a public file with no personal details in it. Hints: If there's no file to hand, use the browser's print function to save a public web page as a PDF. Look at `node -v` first, since unpdf's page says 24 or later. Install it in pdf-text and follow the shortest example on its page, keeping the pages separate and not merged into one text. Choose a piece of ordinary text, a table and the most complicated page to check.

Ask before moving on: The tables keep coming out wrong. What else could you do?

Listen for: Find the original Word file or web page. Give that page as an image to a model that can read pictures, and have a person check it. Or use a document service made for it. Try any of them on a few pages first.

Quick checks: 1. A PDF notes positions, and on paper a full line goes on to the next. 2. Every passage seems to be about the same thing, which leads the search astray, and it takes up room. 3. It's probably a picture, with no text in it to take out.

Watch for calling it done because there's some text, without checking it against the original, for skipping the empty page so nobody knows there's one missing, and for a file in two columns where sentences from left and right got mixed and nobody noticed.

### Explain it back

Your boss says, “Just throw these two hundred PDFs at the AI.” What do you do first? And why is getting text out of a PDF hard?

For the AI only: Pick a few that look different and try them, to see whether tables, scanned pages and columns come out right, and then decide how to do it. A PDF stores where each character goes on the page, not what's a paragraph or a table. The tool has to guess.

### Next

Split documents into chunks
