---
name: What a design system is, beyond a component library
line: Three people made three sign-up buttons, and each says theirs is the right one.
need: Writing simple React components and CSS
time: 35 min
out: A list of what’s different about the buttons, and a small plan for which three things to do first
where: react-signup
checked: 2026-12-26
---
## Explanation

The building’s got new doors. They’re the same on every floor, from the same factory, with the same handle.

The next day somebody still walked into the one on level three.

The door on level two is a push. The one on level three is a pull.

### The same parts, and still a bump

Make a new empty folder, save this as `doors.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Two floors</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; }
  .ask { width: 260px; padding: 16px; border: 1px solid #75828e; }
  .ask + .ask { margin-top: 16px; }
  button { min-height: 44px; padding: 0 20px; font: inherit; }
</style>
<div class="ask">
  <p>Save before you leave?</p>
  <button>Save</button> <button>Don't save</button>
</div>
<div class="ask">
  <p>Save before you close?</p>
  <button>Don't save</button> <button>Save</button>
</div>
</html>
```

Four buttons, and the height, the font and the corners are identical, because they share one set of styles. In the top box, the one on the left is “Save”. In the bottom box, the one on the left is “Don’t save”.

Anyone who’s got used to the first is quicker with their hand than with their eye by the time they reach the second. There goes a whole afternoon’s writing.

There’s nothing wrong with the buttons. What’s wrong is that nobody ever said which side “Save” goes on.

### The factory doesn’t care where the doors go

A folder with a finished `Button`, `Dialog` and `Input` in it, ready to pick up and use, is called a component library. It’s like a truckload of doors from the factory.

It saves a lot of work. Everybody used to knock up their own, one opening the wrong way and another letting in the draught. Now they all come off the truck.

But there are things the truck doesn’t tell you:

- Office doors open inwards and fire doors open outwards, and why.
- Don’t use a glass door for the toilet.
- Level three wants a blue one. Who do they ask?

Settle those as well, write them down, and put them together with the truckload of doors. That’s a design system.

### Four things

Take it apart and there are roughly four:

- **Values.** Which grey the doors are painted, how far the handle is from the floor. In code that’s colours, spacing and type sizes.
- **Components.** The truckload of doors.
- **Guidance.** Which one to use where, where you should never use it, and why.
- **Agreements.** Who may change it, and how everyone gets to hear when it’s changed.

The first two you can see, and take a screenshot of, so when people talk about it that’s what they talk about. The other two are words, and often nobody writes them. When somebody walks into a door, that’s usually where it went wrong.

For those boxes just now, what’s missing is a single sentence: “Save” always goes on the left. Add the reason too, or somebody new will turn up in six months, think it looks better on the right, and move it back.

Left or right, either would do, as it happens. There are people who do it each way, and it works for both. What matters is that it’s the same all through the building.

### No need to put up a tower first

You can find the design systems of plenty of big companies online, with hundreds of pages, dozens of components and lovely pictures. It’s easy to come away thinking you need one like it before you can start.

Those were written down one line at a time, by hundreds of people who’d been walking into things for years. A small site with two people doesn’t have that many doors.

Walk round it first and see where people have bumped into something. Where the same thing turns up in three versions, pull it out, settle on one, and write down why. With that one done you’ve already got a very small design system, and it counts even if it’s on a sheet of paper.

The rest can wait until the next person walks into it.

### Doors change too

One day somebody comes from the fire brigade and says the door on level three has to open outwards.

If every door was knocked up by hand, you have to go and look at each one. If they all came off the truck, you change it in one place and the whole building follows. That’s a good thing, and people still have to be told, or the next morning it’s thump, thump, thump all over again.

So the fourth is the easiest to forget, and the one that’s most about people. When you’ve changed it, tell everyone.

## Topic · What a design system is, beyond a component library

### Before we start

1. Have you seen two buttons in the same app that look different and do the same thing? What did you think at the time?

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

`src/App.jsx`:

```jsx
import './ui.css';

function signUp(name) {
  console.log('Signed up: ' + name);
}

export default function App() {
  return (
    <main>
      <h1>Weekend courses</h1>
      <h2>English</h2>
      <button className="btn-a" onClick={() => signUp('English')}>Sign up</button>
      <h2>Maths</h2>
      <button className="btn-b" onClick={() => signUp('Maths')}>Join now</button>
      <h2>Physics</h2>
      <div className="btn-c" onClick={() => signUp('Physics')}>Count me in</div>
    </main>
  );
}
```

`src/ui.css`:

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; }

.btn-a { background: #1f5a96; color: #ffffff; border: 0; border-radius: 4px; padding: 12px 20px; font-size: 16px; }
.btn-a:hover { background: #17466f; }

.btn-b { background: #1d6fa5; color: #ffffff; border: 0; border-radius: 8px; padding: 8px 14px; font-size: 14px; outline: none; }

.btn-c { display: inline-block; background: #1f5a96; color: #ffffff; border-radius: 20px; padding: 12px 20px; font-size: 16px; }
```

### Quick checks

1. (Step 1) Apart from colour and size, how else might two buttons differ?
2. (Step 2) The shared button got taller last night, and this morning three pages look wrong. Which of the four things was missing?
3. (Step 3) The guidance says "Use the red button for deleting" and nothing more. What would you add?

### Goals

- Go through a page listing where everyone's done their own thing, and say who each one makes trouble for.
- Tell values, components, guidance and agreements apart, and pick the first few things for a small team to do.

### Leave out

How to write tokens and components, which later topics do. How to talk a company into starting such a project.

### References

<https://design-system.service.gov.uk/components/button/>
<https://carbondesignsystem.com/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at the three buttons with the mouse, the keyboard and Inspect, and put the differences in a table | There are at least five differences in the table, and at least two of them wouldn't show in a screenshot |
| 2 | Take what has to be settled "so they're the same from now on" and sort it into four piles: values, components, guidance, agreements | Each pile has at least two. You can say what's still missing when there are only components |
| 3 | Open the button page on GOV.UK and find where each of the four piles is | You can give one "when not to use it", and one thing you hadn't thought of |
| 4 | Only two people work on the course site. Write down which three things to do first and which three to leave for now | Each one has a reason, and the reason says who will use it |

### Tutor notes and answer key (for the AI only)

**Step 1**

Don't change any code yet. Be the person who checks the goods when they arrive. Differences in looks you see at a glance. Differences in use you only find by trying. Go through with the Tab key. The first has a ring round it. The second is where you are, and you can't tell. The third you can't reach at all.

If I'm stuck: look at the colour, the size, the corners and the words first. Which ones do anything when the mouse is over them? In Inspect, is the third one a `button`? In the styles of the second, has something been taken away?

Ask before moving on: Someone with a mouse sees nothing wrong with the third. Who can't use it?

Listen for: People who use a keyboard or a screen reader. It's a `div`. You can't get to it, and it isn't read out as a button.

**Step 2**

Making them the same isn't only picking the prettiest one. The four piles are: values, such as which blue and how round the corners; components, the finished `Button`; guidance, when to use it and when not to; agreements, who may change it and how everyone's told. A component library mostly has only the second pile. A design system is all four together.

If I'm stuck: which pile does "which blue the button is" go in? And "only one main button on a page"? "I want to add a green one." Who do they go to?

Ask before moving on: You only give your workmates a `Button` component. What might things look like in six months?

Listen for: Some don't know it exists, some don't know which kind to use, some can't change it and write another of their own, and in the end everyone's doing their own thing again.

**Step 3**

Look at one that's really in use. GOV.UK is for the British government's websites. It's written very plainly and it's all public. Good guidance gives reasons. Look at what it says about disabled buttons. It advises people to avoid them if they can, because they're hard to see and can confuse people.

If I'm stuck: there's how it looks and there's the code. What other parts does the page have? Look for `avoid` and `do not`. Then see what it says about warning buttons. Is red enough by itself?

Ask before moving on: Why does it say not to put several main buttons on one page?

Listen for: If they're all important then none of them is, and people don't know which to press next.

If the page is heavy going, ask me to say in my own words what one paragraph means, then help me check it.

**Step 4**

What the big companies have grew over years, with a lot of people using it. A site with two people needn't copy it. Start with what turns up again and again and is a mess now. If nobody's using it, leave it for now.

If I'm stuck: what does every page of the course site have? Which differences already confuse the people using it? Calendars, tables and so on: how many pages need one now?

Ask before moving on: When should a new component go in?

Listen for: When the same thing really has turned up two or three times, wanting much the same each time. If it's only used once, leave it on that page.

**Watch for**

Only colour and size in the table, without trying the buttons out. Starting off with a list of thirty components and nobody waiting to use one. Taking "make it look nice" as the goal.

### Quick check answers (for the AI only)

1. Whether the keyboard gets to them, whether there's a focus ring, and how they look under the mouse, while pressed and when disabled.
2. The agreements. Somebody has to decide who may change it and how everyone gets to hear.
3. When not to use it, how it works with a keyboard, and why it's red. With a reason, people can decide about cases you never wrote down.

### Explain it back

1. Use a kitchen to explain how a design system differs from a component library.
2. What is the difference between a component library and a design system?

For the AI only: A component library is the vegetables, already chopped. A design system has the recipes as well, which dish to serve when, and who to ask about changing a recipe. A component library gives you ready-made parts. A design system also has the shared values, the guidance on when to use each part, and a way to agree on changes.

### Next

Design tokens: colour, type and spacing
