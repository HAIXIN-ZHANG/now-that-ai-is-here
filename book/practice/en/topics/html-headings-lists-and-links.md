---
name: Headings, lists and links
line: If the letters get bigger, is it a heading?
need: A basic HTML page
time: 25 min
out: A course page with a working contents list
where: course-signup
checked: 2026-12-24
---
## Explanation

The person collecting the glasses has a small problem. The film club says the notice is right at the bottom of the page. Just look for it.

If they could pick out a pair of glasses on a page of tiny print, they might be in less of a hurry to collect them.

### Cover up the paragraphs

The page asks “Did you leave something behind?” Then come a blue umbrella and a pair of glasses. Whoever lost the glasses needs a claim slip, so there’s a little extra heading under the glasses, “Getting a replacement slip”.

Read just the headings. Would you need a slip for the umbrella too?

Give all three items the same rank and you might have to think about it. Give the page an `h1`, each lost item an `h2` and the extra instructions an `h3`. Now someone listening to the headings and their levels can hear that the last bit belongs to the glasses. The next item gets an `h2` again, however many headings you’ve written by then. The number tells you how far in you are.

### The words on the link and the name on the door

In the `found.html` from last time, replace everything from `<main>` through `</main>` with this block. Save and refresh.

```html
<main>
  <ul>
    <li><a href="#umbrella">Blue umbrella</a></li>
    <li><a href="#glasses">Glasses and replacement slips</a></li>
  </ul>
  <article id="umbrella">
    <h2>Blue umbrella</h2>
    <p>Friday night, row three, aisle seat. Bring your ticket stub to the box office.</p>
  </article>
  <article id="glasses">
    <h2>Glasses</h2>
    <p>Black frames, found inside a programme. Bring your claim slip.</p>
    <h3>Getting a replacement slip</h3>
    <p>Tell the box office which film was on the cover of the programme.</p>
  </article>
  <p><a href="https://www.w3.org/">World Wide Web Consortium</a></p>
</main>
```

Either item can come first, so the directory gets a `ul`, an unordered list. Each `li` holds one entry. The browser adds the bullets. Typing two bullets and a line break might look convincing, but a screen reader may have no idea it’s a list of two items. For steps like taking a number before joining a queue, where the order could cost you an afternoon, use `ol`. The items are still `li`.

Tab to the glasses link and press Enter. Safari on a Mac skips links when you press Tab, so use Option and Tab there. Look for `#glasses` at the end of the address. The words inside `a` tell a person what to expect. Its `href` tells the browser where to go. The hash sends it looking in this document for the element whose `id` is `glasses`. There’s no hash on the door itself. You can reword the link and keep that address.

### The address changed. Why didn’t the page move?

Make the window shorter. Try the umbrella, then the glasses. Any movement? If the whole page fitted in the window, there was nowhere to scroll. Even now there may be too little space below the last item to bring it all the way to the top.

There’s another way to get the same symptom. Temporarily change `#glasses` in the list to `#glass`, leaving the article alone. Click again. Even a broken link can change the address. Check the spelling, including capital letters, and make sure only one element on the page has that ID. Put the missing letters back.

The last link has a full address beginning with `https://`. It takes you away from the club. The `https://` at the front looks like a formality. Leave it on for now. You’ll get a chance to find out where a link goes without it. Now read out the links on their own, the way someone might browse a list of links with a screen reader. A whole chorus of “click here” sounds eager to help and tells you absolutely nothing.

## Topic · Headings, lists and links

### Before we start

Can you open index.html? Is there a course on it?

### Starting code

Use your own page if you have one. Otherwise create index.html in a fresh course-signup folder with this starter.

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
  </head>
  <body>
    <header>
      <h1>Course enrolment</h1>
    </header>
    <main>
      <article>
        <p>English</p>
        <p>Sunday 10:00</p>
        <p>Community hall, upstairs</p>
        <p>Places left: 10</p>
      </article>
    </main>
    <footer>
      <p>Practice only. These courses are fictional.</p>
    </footer>
  </body>
</html>
```

### Quick checks

1. (Step 1) Should you use h2 just to make text larger?
2. (Step 2) A recipe has a list of things to buy and a list of what to do. Which gets ul and which gets ol?
3. (Step 3) A link says href="www.w3.org", without the https:// at the front. Where does it go?

### Goals

- Choose a heading level.
- Make a list.
- Link within the page and beyond it.

### Leave out

CSS and JavaScript.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Headings_and_paragraphs>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Lists>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Creating_links>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Give each course a heading and add two courses | One h1, three articles and three h2s |
| 2 | Add a contents list before the courses | Show one ul with three li children in main |
| 3 | Link the names and add one external link | Each click changes the address ending and the outside link opens |

### Tutor notes and answer key (for the AI only)

**Step 1**

Replace the English name paragraph with an h2. Add Maths on Saturday at 14:00 with three places left, and Coding on Saturday at 10:00, full. Choose locations. Count headings.

Ask before moving on: Should the number of places be an h2 to make it stand out?

Listen for: No. Levels describe nesting. Style emphasis separately.

**Step 2**

Start with just the names. A screen reader can announce how many items belong together.

Ask before moving on: Which list suits three instructions in order?

Listen for: An ol. Here the order is optional.

**Step 3**

Try `id="english"` on the article and `<a href="#english">English</a>` in the list. Match the other pairs yourself. Short page? Shrink the window. Use descriptive link text in the footer.

Ask before moving on: What happens with href="www.example.com"?

Listen for: It's a relative path. Use the full https:// address.

### Quick check answers (for the AI only)

1. No. The number says how far in a heading belongs. Make text bigger with CSS.
2. The shopping gets ul, because any order will do. The steps get ol, because they have to be done in turn.
3. To a file called www.w3.org next to your own page, and there isn't one. Without https:// the browser starts from where the page is.

### Explain it back

How do you pick a heading level? What makes good link text?

For the AI only: Follow the hierarchy. A link should make sense when read on its own.

### Next

Your first commit
