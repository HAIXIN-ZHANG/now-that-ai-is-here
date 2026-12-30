---
name: From Figma to code: keep them matching
line: The designer says the corners have changed. The developer says they changed ages ago. They don’t mean the same corners.
need: Using CSS variables
time: 40 min
out: A comparison table, styles put right, and a list of questions for the designer
where: react-signup
checked: 2026-12-26
---
## Explanation

The curtains go up, and they’re five centimetres short.

I measured, says the person who ordered them. Two metres forty. So did I, says the person who made them. Two metres forty.

Neither of them is lying. One measured from the rail, and the other from the bottom of the hooks.

### Two hundred, from where to where?

In the design a card says 200 wide, with 20 of space inside. Write it just like that. Make a new empty folder, save this as `curtain.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Curtains</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; }
  .card { width: 200px; padding: 20px; background: #e4ebe0; }
  h2 { margin: 0; font-size: 20px; line-height: 1.5; }
</style>
<div class="card"><h2>Linen</h2></div>
<pre></pre>
<script>
  const size = (what) => {
    const box = document.querySelector(what).getBoundingClientRect();
    return what + ' is ' + box.width + ' wide, ' + box.height + ' high';
  };
  document.querySelector('pre').textContent =
    size('.card') + '\n' + size('h2');
</script>
</html>
```

The page says:

```text
.card is 240 wide, 70 high
h2 is 200 wide, 30 high
```

It’s 200 in the design and 240 here. Nobody wrote the wrong number. Normally `width` in CSS only measures the content inside, and the space on both sides is counted separately. The design measures the whole card, from edge to edge.

Add a line, `* { box-sizing: border-box; }`, and you’ve agreed with the browser that everyone measures from the rail. Refresh, and the card is 200 wide and the `h2` becomes 160.

A lot of projects have a line like that at the start, but don’t count on it being there.

### There’s cloth above and below the words that you can’t see

Look at the `h2` again. The type size is 20, and it’s 30 high. That’s because the line height is 1.5, which pads a bit above and below the words. You can’t see it, and it still takes up room.

The design says “heading to the line below it, 8”. Is that from the feet of the letters, or from the edge of the padding you can’t see? They’re a good few pixels apart. Somebody holds a ruler to a screenshot, gets 13, and writes 13 in the code. The next person changes the line height, and it’s wrong again.

So don’t measure the picture. Read the numbers. In Figma, click that layer, and on the right are its width and height, type size, line height and spacing. On your side, click the same thing in Inspect and look at Computed. Put the two columns side by side and go down them one at a time. If you blow up a screenshot all you can see is that something looks a bit off, and not what.

### Call the cloth by the same name

Matching the numbers only takes care of today’s version.

After a while the designer says, make the main colour a bit darker. In the design that colour is called `color/linen`, and in the code it’s `--main-bg-2`. Somebody at this end has to guess which one is meant. They guess right nine times, and the tenth time the curtains are short.

Give it the same name on both sides, and more than half of that goes away. It can be written differently. The design uses slashes to divide it up, and a CSS variable can’t simply have a slash in its name, so use a hyphen: `--color-linen`. Anyone can see it’s the same cloth.

### In the design it’s always sunny outside

In a design the curtains have always just been ironed, and the sun’s coming in nicely. The heading’s neither too long nor too short. It fits on one line.

Hang them up for real, and there’s more to it. The fabric’s called “Belgian linen blend, stone-washed, faded finish”, the screen’s only as wide as a phone, and this one has sold out. Not being in the design doesn’t mean it won’t happen. Mostly it means nobody’s thought of it yet.

When you come across one, don’t settle it quietly by yourself, and don’t just toss over “this isn’t drawn”. Think of a way first, and send it along with the question. “For the ones that have sold out, I’m planning to make the colour paler and write ‘Out of stock’. Is that all right?” They only have to answer “yes”, and you don’t have to sit there waiting.

### Whose tape measure counts?

You’ve found a place that doesn’t match, and your hand’s already on its way to the code. Stop for a moment.

Perhaps last week two people agreed in the corridor to make it 6. The code’s been changed, and the design hasn’t yet. Now you change the code back to 8. What will those two say, the next time they meet in the corridor?

## Topic · From Figma to code: keep them matching

### Before we start

1. When you're given a design, what do you look at first? Have you ever finished and only then found something that wasn't drawn?

### Starting code

This group carries on with the project from the React group, `react-signup`. It's separate from `course-signup`, where the sign-up page is built, and the two don't affect each other. If there's already a `react-signup` on the computer, open it in VS Code, run `npm run dev` in its terminal and carry on. There's no need to build it again. If not, type `node -v` first. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then go to wherever you keep your practice folders, not inside another project, run this and open the folder in VS Code:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, open it in VS Code and carry on with it. If it isn't, choose a new name and change both places in that block that say `react-signup`.

When it's installed, run `npm run dev` and open the address it gives you in the browser. Keep the Console in the developer tools open the whole time.

Look at `src/App.jsx` and `src/ui.css` first. The second may not be there yet. If there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/App.jsx src/App-1.jsx`. Go on once the new files are there. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`.

Then open `src/main.jsx` and delete the line `import './index.css'`. If it's already gone, there's nothing to do. Those are the styles that came with the project, and if they stay they'll get mixed in. Then write the files below, making any that aren't there yet.

You don't need a Figma account. Treat the table below as the notes the designer wrote. If you have a design of your own, take one card from it afterwards and go through this again.

| Where | Name of the variable in Figma | Value |
|---|---|---|
| The space inside the card, all round | `space/4` | 16 |
| Between the course name and the time, and between the time and the button | `space/2` | 8 |
| The type size of the course name | `font/title` | 20 |
| The colour of the time | `color/text-quiet` | #55636f |
| The height of the button | `size/control` | 44 |
| The corners of the button | `radius/control` | 8 |
| The background of the button | `color/action` | #1f5a96 |

`src/App.jsx`:

```jsx
import './ui.css';

const courses = [
  { id: 'c1', name: 'English', when: 'Saturday 10:00', left: 3 },
  { id: 'c2', name: 'Maths', when: 'Sunday 14:00', left: 5 },
];

export default function App() {
  return (
    <main>
      {courses.map((course) => (
        <section className="card" key={course.id}>
          <h2>{course.name}</h2>
          <p>{course.when}, places left: {course.left}</p>
          <button>Sign up</button>
        </section>
      ))}
    </main>
  );
}
```

`src/ui.css`:

```css
:root {
  --primary: #1d6fa5;
  --gray: #55636f;
}
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
main { display: flex; gap: 16px; }
.card { flex: 1; padding: 18px; border: 1px solid #c9d3dd; border-radius: 8px; }
.card h2 { margin: 0; font-size: 19px; }
.card p { margin: 10px 0; font-size: 14px; color: var(--gray); }
.card button { width: 100%; height: 40px; border: 0; border-radius: 6px; background: var(--primary); color: #ffffff; font: inherit; }
```

### Quick checks

1. (Step 1) The corners are 8 in the design and 6 in the code. Which side do you change first?
2. (Step 2) The designer makes `color/action` darker. The code has `--primary` and `--link`, and today they're the same blue. What now?
3. (Step 3) The heading in the design fits on one line. On a phone the real one takes three. What do you send the designer?

### Goals

- Compare a design with the code one item at a time, without guessing by eye.
- List what isn't in the design, and take it to the designer with suggestions.

### Leave out

How to draw in Figma, what Figma costs and its seats, and turning designs into code automatically.

### References

<https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma>
<https://help.figma.com/hc/en-us/articles/15145852043927-Create-and-manage-variables-and-collections>
<https://help.figma.com/hc/en-us/articles/360039832014-Design-prototype-and-explore-layer-properties-in-the-right-sidebar>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Follow the design notes and compare them with `ui.css` one item at a time, in a table | All seven have been compared, and you've found six that differ, with the value on each side written down |
| 2 | Give the names in the code the same names as in Figma, then put the values right | There's no `--primary` in `ui.css`. All seven match the notes in Inspect |
| 3 | Try a very long course name, 0 places and a phone's width, and list what isn't in the design | At least four questions, each with a suggestion of your own |
| 4 | The designer says to make the corners 4. Change them, then write a short change note | You changed only one place and the buttons changed. The note says what changed, why, and what it affects |

### Tutor notes and answer key (for the AI only)

**Step 1**

Blowing it up and comparing by eye is tiring and isn't accurate either. What you compare is values, not a feeling. The table has three columns: where, the design's value, the code's value. In a real design, click a layer and its value and variable name are on the right. Don't change anything yet. Finish comparing first.

If I'm stuck: between the course name and the time, look at the `margin` of `.card p`. For the button's background, follow `--primary` to where it's set. One of them is in fact right, so don't forget to write that down.

Ask before moving on: The code and the design differ. Does that mean the code's wrong?

Listen for: Not necessarily. It may have been talked over and changed, and the design hasn't caught up. Ask first, and don't change it quietly.

The six that differ are the space in the card, 18 and 16; the space above and below, 10 and 8; the course name, 19 and 20; the button's height, 40 and 44; the corners, 6 and 8; the background, `#1d6fa5` and `#1f5a96`. The colour of the time is right. Only its name is different.

**Step 2**

The values will go on changing. Once the names match, comparing is quick from then on. Use one set of names on both sides, written differently: Figma groups with slashes, `color/action`, and in the code that becomes `--color-action`. A Figma variable can also record what it's called in the web code. If the designer fills that in, the developers don't have to guess.

If I'm stuck: change only the names first, and the page shouldn't change. Then change the values, one at a time. When you've done it, click the button in Inspect and look at its height, corners and background in Computed.

Ask before moving on: The names on the two sides differ. Would a table matching them up do?

Listen for: It'll do in a pinch. But somebody has to keep the table up to date, and forget once and nobody trusts it. If they can be made the same, make them the same.

**Step 3**

A design shows the moment when it looks best, and real content comes in all sorts. When something isn't drawn, don't settle it quietly by yourself, and don't just say "this isn't drawn" either. Ask with a suggestion, so it's easy to answer.

If I'm stuck: change the course name "English" to `Weekend English taster for people starting from nothing at all`, and `left` to `0`. Set the width to 375 in Inspect and look at the two cards. Then think about the mouse over it, the keyboard getting there, submitting, and dark mode.

Ask before moving on: "There's no hover for the button. What should I do?" Turn that into a question a designer can answer easily.

Listen for: Something like "There's no hover drawn. I'm planning to use the blue one step darker, the same as the other buttons. Is that all right?"

Trying it, you'll see the two cards squeezed together, and on the one with the long name the button pushed a long way down, so the two buttons aren't level. With 0 places the button still says "Sign up".

**Step 4**

Designs keep changing. What matters is that both sides know when they do. Change the one place with the name first, then see what follows. Write a change note in three sentences: what changed, why, and what it affects. Later, when somebody asks why the corners are different, it can be found.

If I'm stuck: change `--radius-control` and look at how many buttons follow. Write something like "Button corners from 8 to 4. To match the new text boxes. The sign-up page and My sign-ups both change." Who gets it? The designer, and whoever uses the buttons.

Ask before moving on: If the corners had been written as `6px` on every button, how long would this change take?

Listen for: You'd have to search for every `6px`, then work out one by one whether it's a button's corners. Miss one and they don't match again.

**Watch for**

Measuring pixels on a screenshot. It's been scaled, and nothing you measure is right. Pasting in the whole block of styles that's generated for you, which is all fixed numbers. The text is 20 in the design, so the height gets fixed as well, and it's cut off as soon as there are more words.

### Quick check answers (for the AI only)

1. Neither, yet. Ask which one was decided last, then change the other to match.
2. Ask which one is meant, and don't guess. If the code called it `--color-action`, there'd be nothing to ask.
3. What it looks like now, together with what you'd do about it. Then a "yes" is all you need back.

### Explain it back

1. A designer says, "It isn't close enough to the design." How do you turn that into something you can do?
2. How do you keep designs and code in sync?

For the AI only: Ask them to point out which places, list the values on both sides, then say which side is the latest. What you match is values, not a feeling. We use the same token names in Figma and in code, so a change has one place to go. I compare values, not screenshots, and we write a short note for every change.

### Next

Go on to the next group, Accessibility, so that people who don't use a mouse or can't see the screen well can sign up too. If you've done it, go straight to Front-end testing.
