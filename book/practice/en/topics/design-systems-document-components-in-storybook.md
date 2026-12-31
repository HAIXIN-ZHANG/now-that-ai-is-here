---
name: Document components in Storybook
line: The button was finished long ago, and somebody new has just written another one.
need: Writing React components with props, and installing things with npm
time: 45 min
out: A page about your button that people can look at and click, and that says when not to use it
where: react-signup
checked: 2026-12-26
---
## Explanation

Before they colour your hair at the salon, they bring out a metal ring with little tufts of hair tied to it.

Chestnut, honey, ash brown. Under each one hangs a small tag.

Without the ring, two people can only stand there describing “not too yellow” to each other in the air.

### Make a ring first

Components need somewhere like that too. You don’t open the whole site, you don’t sign in, you don’t click through to page three. You see every look it has in one go.

You can make one without installing anything. Make a new empty folder, save this as `ring.html` and open it in the browser:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Samples</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; }
  .tag {
    display: inline-block; height: 28px; width: 120px;
    padding: 0 12px; line-height: 28px;
    border-radius: 14px; background: #e9dfd3; color: #4a3526;
  }
</style>
<h1>Hair colour tags</h1>
<h2>Ordinary</h2>
<span class="tag">Chestnut</span>
<h2>A very long name</h2>
<span class="tag">Deep chestnut with a hint of red when the sun's on it</span>
<h2>No name</h2>
<span class="tag"></span>
</html>
```

The first looks good. In the second the words fall out of the tag. The third is a bare strip of colour, and there’s no telling what it is.

Anybody would try the first one. The other two you’d normally only meet on the site, on the day there really was a colour like that, and somebody really did forget to fill in the name. Put them here and you’ve seen them today.

Change `height` to `min-height` and `width` to `max-width`, refresh, and the long one gets taller by itself. After every change, run your eye down from top to bottom. Whether anything’s broken, it’s all on this one page.

### Storybook is a bigger ring

[Storybook](https://storybook.js.org/docs/writing-stories) does just this. It runs by itself at an address of its own. On the left there’s a list of names. Click one, and there’s that tuft on the right. Each look is called a story.

Written down it’s something like this. It only runs once Storybook’s installed, and how to do that is in the exercise:

```js not-run
import { Tag } from './Tag.jsx';

export default { component: Tag };

export const Plain = {
  args: { children: 'Chestnut' },
};
export const VeryLong = {
  args: { children: "Deep chestnut with a hint of red when the sun's on it" },
};
```

`export default` says who this page is about. Below that, each `export` ties one more tuft to the ring. `args` are the props handed to the component.

What makes it better than the page you wrote yourself? Those props turn into a row of controls. Change a word and the right side changes on the spot, so people who don’t write code can play with it too. It’ll also lay out the notes and the ways to use it on one page.

The way you write it differs a bit from version to version. Once it’s installed, copying the examples that come with it is safest.

### What to write on the tag

The least useful kind of ring has nothing but a number under each tuft.

“7.35”. And?

Somebody who does this for a living knows that you won’t see this colour on black hair unless it’s bleached first. That isn’t in the number, and you can’t see it in the colour. Somebody has to write it on.

It’s the same with components. What looks there are and what they’re called, a tool can list for you. When to use one, it doesn’t know. Often the most valuable sentence is the one the other way round: don’t use this here, use that. Write down why, and when somebody comes across a case you never wrote about, they can work it out for themselves.

### You don’t have to tie on every hair

Three variants, three sizes, disabled or not. That’s eighteen combinations. Hang them all up and nobody will get to the end.

Hang the ones people will really use, and add a few ugly ones: a very long one, an empty one, one with only a symbol. The ugly ones are what you’ll come back to look at next time you change the code.

The worst thing is a ring that’s still hanging there when the salon stopped stocking the colour ages ago. The customer points and says, that one, and the person behind the chair goes quiet. After that’s happened twice, nobody looks at the ring again. When you change a component, change its tuft too, while you’ve still got the scissors in your hand.

## Topic · Document components in Storybook

### Before we start

1. How do you find out which components a project already has? Do you go through the folders, or ask someone?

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

This topic needs two files. Look at `src/Button.jsx` and `src/ui.css` first, and if there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose one that isn't, for example `cp src/Button.jsx src/Button-1.jsx`. Go on once the new file is there. Make any file that isn't there yet. `src/App.jsx` stays as it is.

`src/Button.jsx`:

```jsx
const VARIANTS = ['primary', 'secondary', 'danger'];
const SIZES = ['small', 'medium', 'big'];

export function Button({ variant = 'secondary', size = 'medium', type = 'button', children, ...rest }) {
  if (!VARIANTS.includes(variant)) console.error('Button has no such variant: ' + variant);
  if (!SIZES.includes(size)) console.error('Button has no such size: ' + size);

  return (
    <button {...rest} type={type} className={`button button-${variant} button-${size}`}>
      {children}
    </button>
  );
}
```

`src/ui.css`:

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
.button { min-height: 44px; padding: 0 20px; border: 1px solid #75828e; border-radius: 8px; background: #ffffff; color: #1c2733; font: inherit; }
.button-primary { background: #1f5a96; color: #ffffff; }
.button-danger { background: #a3282c; color: #ffffff; }
.button-big { min-height: 56px; font-size: 1.25rem; }
.button-small { min-height: 32px; font-size: 0.875rem; }
.button:disabled { background: #ffffff; color: #1c2733; border-style: dashed; }
```

### Quick checks

1. (Step 1) A card looks different when the course is full, and today no course is. How do you look at it?
2. (Step 2) A component looks fine on the page and has no styles in Storybook. What's the most likely reason?
3. (Step 3) The page lists every prop your button has, and a colleague still uses it to go to another page. What should it have said?

### Goals

- Write several stories for a component, so that every look is on show.
- Write clearly when to use it and when not to, and then try ugly content on it.

### Leave out

Running tests automatically with Storybook, comparing screenshots, putting it online, and writing add-ons for it.

### References

<https://storybook.js.org/docs/get-started/install>
<https://storybook.js.org/docs/writing-stories>
<https://storybook.js.org/docs/writing-docs/autodocs>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Install Storybook, open the examples that come with it, and change a few values in Controls | You can see its own button in the browser, and it changes when you change a value. You can say which files are new |
| 2 | Write stories for your own `Button`: the three variants, the small one and disabled | Your button and its five looks are in the list on the left, and the styles are right |
| 3 | Open the automatic docs page and add "When to use it" and "When not to use it" | Both parts are on the docs page with at least two points each, written with examples from this site |
| 4 | Add two ugly ones, very long words and a single "×", and see what the accessibility check says | The long words haven't burst it. You've seen the check say that the button has no name, and put it right. You can say what it missed |

### Tutor notes and answer key (for the AI only)

**Step 1**

Storybook is a display shelf for components, and it runs apart from the site. Each look stands there by itself, and that's called a story. In another terminal, inside `react-signup`, run `npm create storybook@latest -- --features docs a11y`. The `--` in the middle can't be left out, because only what comes after it is handed to Storybook. It installs a fair number of things, changes `package.json`, and adds a `.storybook` folder and some examples. When it's done, run `npm run storybook` and the browser opens it. If it's already opened by itself after installing, there's no need to type that.

If I'm stuck: if it asks whether to install `create-storybook`, that's the official one, so answer `y`. If it asks whether it's your first time, either answer will do. If it asks whether to install TypeScript, choose yes. Controls and the docs page use it to read which props there are, and your code is still JavaScript. Click the Button that came with it on the left, and Controls are underneath. Look at the files in `src/stories/` with `.stories.` in the name, and match them with the list on the left.

Ask before moving on: Do these stories go out to users with the site?

Listen for: No. They're for the people building it, and they aren't included when the site's built.

By default it sends anonymous usage figures. If you don't want that, add `--disable-telemetry` to the end of the command. For the options, go by the installation page in the references, and if they've changed, follow the new ones.

**Step 2**

One file for each component, and every `export` in it is one look. Make a new `src/Button.stories.jsx` and copy the way the examples that came with it are written, because it differs with the version. In version 11 they mostly look like this:

```jsx
import preview from '../.storybook/preview';
import { Button } from './Button.jsx';

const meta = preview.meta({ component: Button });

export const Primary = meta.story({
  args: { variant: 'primary', children: 'Sign up' },
});
```

If its examples have `export default`, write yours that way. That works too, but don't mix the two in one file. `args` are the props passed to the component.

If I'm stuck: use names that start with a capital letter: `Primary`, `Secondary`, `Danger`, `Small`, `Disabled`. No styles on the button? Who was importing them before, and does `Button.jsx` import them itself? Add `import './ui.css';` at the very top of `Button.jsx`.

Ask before moving on: You never noticed this fault on the site, and in Storybook you did. Why?

Listen for: On the site it was `App` that imported the styles, and the button had been living off that. Only when you take it out by itself can you see that it doesn't bring its own.

**Step 3**

The looks are on show, and one thing's still missing: whether to use it at all. See first whether there's an automatic docs page, called Docs in the list. If there isn't, add `tags: ['autodocs']` in `meta`. Write the notes in `Button.jsx`, in a `/** … */` comment above `Button`. They get carried over by themselves, and you can use Markdown.

If I'm stuck: for when to use it, think where on the course site it should be the primary one. For when not to, should going to another page be a button or a link? And what about three primary ones on a page? Give a reason with each, not only "don't".

Ask before moving on: Why write "when not to use it"?

Listen for: When to use it, people can mostly guess. Where it's wrong they can't, and by the time anyone sees it, it's live.

**Step 4**

In the examples all the words are short and fit nicely. Real content isn't that well behaved. Write a few ugly stories specially. Whoever changes the button later can take one look here and know whether it's broken. The accessibility check is under Accessibility at the bottom. It can find some things, such as a missing name or too little contrast. It can't find out whether it's pleasant to use.

If I'm stuck: `LongText`: put in a sentence of a dozen words or more and make the window narrow. `IconOnly`: `children` is `×`. See whether the check says anything. Then change it to `<span aria-hidden="true">×</span>`, which means don't read this symbol out, and look again. Last, add `'aria-label': 'Stop showing English'`. For whatever's under Violations, say what the problem is before you fix it.

Ask before moving on: The check is all green. Can you say that anyone can use this button?

Listen for: No. It can't tell whether people understand when "×" is read out, and it won't go through it with a keyboard for you.

With only "×" it doesn't report a thing, because "×" counts as text. Only when the symbol isn't read out does it say the button has no name. Nobody would understand either button by listening, and it found just one of them, so the check alone isn't enough.

**Watch for**

Installing `storybook` in some other folder. Type `pwd` and look first. Writing a story for every combination of props, dozens of them, which nobody looks at. Write only the useful ones. Changing the component and not the notes, after which nobody believes them.

### Quick check answers (for the AI only)

1. Write a story and hand the card what it would get on a full day. There's no need to wait for one.
2. The styles come in through a file that the page imports and the component doesn't. Import that file in Storybook's preview as well.
3. When not to use it, and why. For going somewhere, use a link.

### Explain it back

1. How would you get someone new to look here first, and not write another one of their own?
2. What is a story in Storybook?

For the AI only: Put it somewhere easy to find, say when to use it, let people copy the code straight from it, and when reviewing code remind them there already is one. A story shows one component in one state, like a disabled button. I write a story for each useful state, so people can see it and reuse it.

### Next

Use ready-made unstyled components
