---
name: The bones of a page, and tags that mean something
line: Two pages look alike. Try listening to them.
need: Open VS Code and a browser
time: 25 min
out: An index.html file you can open in a browser
where: course-signup
checked: 2026-12-24
---
## Explanation

After the last screening, the third row has acquired an umbrella. The film club puts together a web page. Lin types “Lost property”, saves the file and opens it. A perfectly white page.

Just before typing the words again, Lin looks up. There they are, on the browser tab.

### Two places to put a name

In a spare folder, make a file called `found.html`. Save this page in it and double-click the file to open it in a browser. The two names are deliberately different so you can tell which is which.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Film club lost property</title>
  </head>
  <body>
    <header>
      <h1>Did you leave something behind?</h1>
    </header>
    <main>
      <article>
        <h2>Blue umbrella</h2>
        <p>Found under an aisle seat in row three on Friday night.</p>
        <p>Bring your ticket stub to the box office to claim it.</p>
      </article>
    </main>
    <footer>
      <p>The film club updates this page on Mondays.</p>
    </footer>
  </body>
</html>
```

Open a few more tabs and go somewhere else. To find the club again, you’re relying on `title`. It lives in `head` alongside information that helps the browser read the file. Save the file as UTF-8 and declare that encoding in `meta`. Changing the declaration alone won’t convert a file saved in another encoding. Someone’s name with an accent might still come out wrong.

Switch back. The biggest line on the page comes from `h1`. It lives in `body` along with the umbrella. You can ask a long question here and still keep the tab short. Change just the question, save and refresh. Where did the change show up?

The outer `html` element holds both halves together. Its `lang` tells a screen reader which language to try for pronunciation. The `doctype` on the first line asks the browser to use standards mode. It takes up no room on the page.

### What travels with the umbrella?

Suppose the drama club next door offers to run the notice. Select “Blue umbrella” and the two paragraphs below it. That will do. There’s enough there to recognise the umbrella, work out where it was found and go and claim it. The drama club probably doesn’t want to promise Monday updates on your behalf.

A notice that makes sense on its own is a good candidate for `article`. If someone finds a pair of glasses tomorrow, a second article can go alongside it. Both belong in the same `main`. This is what people came for. A screen reader can use that landmark to take someone past the introductions that turn up on every page.

The page opens with `header` and keeps its housekeeping in `footer`. Both go inside `body`. It’s terribly easy to put `header` inside `head` because the words look so alike. Think about where you want the words to appear.

### Where’s the border?

Look at the notice. We’ve gone to the trouble of wrapping it in an `article` and there’s hardly a line to show for it.

Try taking away just `<article>` and `</article>`. Leave everything between them alone. Refresh. The page may look identical. But someone coming along to write up the second item has lost a useful pair of markers in the source showing where one notice ends and the next can begin.

Put the tags back. The first one you open goes on the outside. Close them from the inside out. Indenting the lines helps you see what belongs inside what. The browser normally collapses runs of spaces and line breaks in ordinary text, so the instructions for collecting the umbrella get a `p` of their own. Once the notices pile up, we’ll give each item a name you can jump to.

## Topic · The bones of a page, and tags that mean something

### Before we start

Have you written HTML? Can you open course-signup in VS Code?

### Starting code

Use your own empty course-signup folder or create one in a fresh location.

### Quick checks

1. (Step 1) The heading on the page is right, but the browser tab still says Untitled. What do you change?
2. (Step 2) If divs look just the same, why use main and header?
3. (Step 3) A page has three courses and a line that says "Closed on Mondays". What goes in an article?

### Goals

- Write the skeleton of a web page and open it in a browser.
- Mark out the page with `header`, `main`, `footer` and `article`.
- Explain what a tag tells us about meaning, regardless of how it looks.

### Leave out

CSS, scripts and forms.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Structuring_documents>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Create index.html and open it in a browser | Course enrolment in the tab and a large heading in the page, with punctuation intact |
| 2 | Mark the three main regions | One header, main and footer inside body |
| 3 | Describe one course in main | Read it aloud in order, including time, location and availability |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tags tell a browser what they enclose, as in `<p>A sentence.</p>`. For a first attempt, show the skeleton below. Have me type it myself and fill in the title and heading. Save and open the file. If edits vanish, save and refresh.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title></title>
  </head>
  <body>
    <h1></h1>
  </body>
</html>
```

Ask before moving on: Where do title and h1 appear?

Listen for: The tab and the page respectively. The head gives the browser information, including encoding.

**Step 2**

Move h1 into header. Leave main empty for now. Put a practice-only notice in footer. Nest tags without crossing their ends.

Ask before moving on: Would divs look the same? What would you lose?

Listen for: Often yes, but a screen reader can jump to main and a colleague can recognise it.

**Step 3**

Put an article in main with four paragraphs. Use English, Sunday at 10, upstairs in the community hall, ten places left. Listen to the reading order before thinking about layout.

Ask before moving on: Where would another course go?

Listen for: In a separate article.

### Quick check answers (for the AI only)

1. The title, which is in head. The h1 is in body, and the two don't know about each other.
2. They look the same but don't mean the same. A screen reader can go straight to main, and whoever changes the code can see which part is which.
3. Each course, in one of its own, because it makes sense by itself. The line about Mondays belongs to the whole page.

### Explain it back

Why not use div everywhere? What does semantic HTML mean?

For the AI only: The element tells people and software what the content is, even without styling.

### Next

Headings, lists and links
