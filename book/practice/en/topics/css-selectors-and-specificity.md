---
name: Selectors, and which rule wins
line: You clearly wrote green. The button is clearly not green.
need: Have made a web page and can connect style.css
time: 30 min
out: Styles that behave without !important
checked: 2026-12-25
---
## Explanation

There are three notes on the office fridge.

“If you’re hungry, help yourself.”

“If it’s got a name on it, leave it alone.”

“Shelf three, Omar’s lasagne. Really, leave it alone.”

The new person got it on day one and took a pear. Nobody had explained which note wins when they disagree, and it never crossed anyone’s mind to ask which one went up last.

### Who’s the note for?

Save this as `fridge.html`. Don’t open it yet.

```html
<!doctype html>
<meta charset="utf-8">
<style>
  li { color: green; }
  .named { color: black; }
  #shelf-3 .named { color: red; }
  li { color: blue; }
</style>
<ul id="shelf-2">
  <li>Pear</li>
  <li class="named">Aya’s yoghurt</li>
</ul>
<ul id="shelf-3">
  <li class="named">Omar’s lasagne</li>
</ul>
```

The part before the curly bracket is the selector. It says who the rule is for. `li` is for every list item. A dot in front means anything with that class name. A hash means the thing with that `id`, and a page should only have one of those.

Put a few together and it matters a great deal whether there’s a space in between.

| You write | It’s for |
|---|---|
| `#shelf-3 .named` | Things with a name on, inside shelf three. The space means “inside”, however many layers down. |
| `#shelf-3 > .named` | The same, but only the layer directly inside. |
| `li.named` | Something that’s an `li` and has a name on. No space, so it’s all about one thing. |
| `.named, .open` | Both kinds. The comma means “and also”. |

Now guess the colour of each of the three, then open the page.

### First, who’s more particular?

The pear is blue, the yoghurt’s black and the lasagne’s red.

The lasagne tells you most. All four rules apply to it and the browser follows one. For each selector it counts three things, how many `id`s, how many classes and how many tags.

| Selector | `id` | Class | Tag |
|---|---|---|---|
| `li` | 0 | 0 | 1 |
| `.named` | 0 | 1 | 0 |
| `#shelf-3 .named` | 1 | 1 | 0 |

Compare from the left. The first bigger number wins and you needn’t look at the rest. This is called specificity. Nothing carries over to the next column. Write four tags in a row, `html body ul li`, and you still lose to a single `.named`.

Only when all three numbers are the same does the order matter, and then the later one wins. That’s what settled it between the two `li` rules, which is why the pear is blue and not green. The last `li` sits right at the bottom of the styles, and all it managed to beat was the other `li`.

### A note on the shelf isn’t a note on the pear

Add another one.

```css
#shelf-2 { color: orange; }
```

It’s got an `id`. That should do it. The pear is still blue.

The rule is for shelf two. It isn’t for the pear. Text colour does get passed down from the outside in, which is called inheritance, but what you inherit only counts when you haven’t a single rule of your own. Delete both `li` rules and the pear finally turns orange. The yoghurt stays black. It’s got `.named` stuck to it.

### Louder and louder

One day you want the lasagne grey. You write `.named { color: gray; }` and nothing happens. There are two bigger megaphones within reach at this point, and neither is much good.

A `style="color: gray"` written right on the tag outranks every selector above. `!important` outranks that. Use it once and the next person who wants a change has to write `!important` too. In the end the fridge door is all large red capitals, and nobody reads it any more.

Go the other way. Say the earlier one more quietly. The rule for shelf three used an `id` it didn’t need. Make it a class.

```css
.shelf .named { color: red; }
```

Change `id="shelf-3"` to `class="shelf"` in the HTML. Not one colour changes, and the rule’s three numbers have gone from 1, 1, 0 to 0, 2, 0. If you want something different later, write another with two classes and put it further down. No need to shout.

### You wrote it and nothing happened

Right-click the thing, choose Inspect and look at Styles. Every rule that applies to it is there, with the winners at the top.

- **Yours is crossed out.** It was picked and it lost. Look up to see what’s sitting on it, and whether that one is more particular or just comes later.
- **Yours isn’t there at all.** It was never picked. A class name is one letter out, a space is missing, or you forgot to save.
- **Yours is there with a little warning beside it.** The property or the value is misspelt, for instance `colour`. That’s how we spell it, but the browser has never heard of it. It acts as if the rule weren’t there, and the yoghurt turns blue along with the pear.

## Topic · Selectors, and which rule wins

### Before we start

Have you ever written a style that did nothing? How did you sort it out in the end?

### Starting code

Have me make a new folder called css-rules, open it in VS Code and create these two files.

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main id="courses">
      <article class="course">
        <h2>English</h2>
        <p class="note">Places left: 10</p>
        <button>Enrol</button>
      </article>
      <article class="course full">
        <h2>Coding</h2>
        <p class="note">Full</p>
        <button>Enrol</button>
      </article>
    </main>
    <p class="note">A practice page. These courses aren't real.</p>
  </body>
</html>
```

style.css

```css
#courses .course .note { color: gray; }
button { color: white; background: green; }
.full .note { color: red; }
button { background: navy; }
```

### Quick checks

1. (Step 1) A `p` is inside a `section`, and the `section` is inside `.course`. Does `.course > p` reach it? Does `.course p`?
2. (Step 2) `.card p` is higher up in the file and a plain `p` comes after it. Both give the same paragraph a colour. Which one wins?
3. (Step 3) Your rule has no effect and you're about to add `!important`. What do you do first?

### Goals

- Pick out what a rule is for with tags, classes and “inside”.
- When a style doesn't work, see which rule overrode it.

### Leave out

`@layer`, `:has()`, preprocessors and naming systems.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Basic_selectors>
<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Handling_conflicts>
<https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Add three rules, one for the course names, one for the notes inside a course, one for the button of the full course | Each changes only what it should, and the note at the bottom of the page stays the same |
| 2 | Guess the button's background and the colour of Full, then use Inspect to see who won | I can point to the winning rule and the crossed-out one, and say why |
| 3 | Make Full red without `!important` and without adding an id | Full is red and “Places left: 10” is still grey |

### Tutor notes and answer key (for the AI only)

**Step 1**

A selector says who a rule is for. `p` is for every paragraph, `.note` for everything with that class, and a space means inside. A class name takes a dot and an id takes a hash. Prefer a class, because an id can appear only once on a page and the rule can't be used elsewhere. Hint with `.course h2`, then ask how to pick only the notes inside a course when the one at the bottom is a note too, then `.full button`. Any style will do for the test, such as `font-weight: bold;`. Watch the space. `.course.full` is one thing with both classes and `.course .full` is something inside.

Ask before moving on: If you add another course later, which is less likely to hit the wrong thing, `button` or `.full button`?

Listen for: The second. It's only for the full course.

**Step 2**

When several rules set the same property on one thing, the browser follows one of them for it and doesn't blend them. The more specific wins. An id beats a class, and a class beats a tag. Only between equals does the later one win. The two button rules are equal, so look at the order. `.full .note` has two classes, while the grey rule has an id and two classes. Losing declarations are crossed out in Styles.

The button is navy and Full is grey.

Ask before moving on: If you moved `.full .note` to the end of the file, would Full turn red?

Listen for: No. Specificity is compared first, then order.

**Step 3**

There are two ways, make the red rule heavier or the grey one lighter. Keep adding weight and the next person has to add more, until nobody dares touch it. Ask first whether the earlier rule can be lighter. `!important` beats ordinary rules, so once it's used, the next change needs it too. If I'm stuck, ask why the grey rule needs `#courses` and what changes without it. As `.course .note` it has the same weight as `.full .note`, and then the order decides.

Ask before moving on: When is `!important` all right?

Listen for: To override styles I can't edit, such as somebody else's component, after trying other ways, with a comment saying why.

### Quick check answers (for the AI only)

1. The first doesn't, because it only covers the layer directly inside. The second does, however many layers down.
2. `.card p`. It's more specific, and the order only matters when they're equally specific.
3. Look in Inspect at which rule is beating it, and make that one simpler or yours as specific. After an `!important`, the next change needs one too.

### Explain it back

A style doesn't work. In what order do you look? And what is CSS specificity?

For the AI only: Was it picked at all? Is it crossed out? What beat it, something more specific or something later? Specificity is how the browser decides which rule wins. IDs beat classes, classes beat tags, and between equals the later one wins. If I tried a fix in Styles, remind me to copy it into the file.

### Next

The box model
