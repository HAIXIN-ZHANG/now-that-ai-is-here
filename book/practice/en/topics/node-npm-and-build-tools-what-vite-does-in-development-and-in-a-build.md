---
name: What Vite does: development and build
line: Double-click the page and it’s empty. Type npm run dev and it’s fine. What happened in between?
need: Writing a web page, using import, and having installed a package
time: 40 min
out: A small project you can watch as you change it, and bundle when it’s ready
checked: 2026-12-25
---
## Explanation

Saturday market, half past seven. You ask for an orange juice, and the woman at the stall takes two oranges out of the crate and squeezes them there and then.

The person behind you wants carrot, so she reaches for the carrots. Nobody asks for beetroot, and the beetroot sits in its box all morning.

### Not squeezed until it’s asked for

Browsers drink juice. They don’t eat fruit. A TypeScript file still has the peel on, all those bits about types, and a browser can’t get its teeth into that.

`npm run dev` sets up a stall on your computer. Whichever file the browser asks for, Vite squeezes that one on the spot and hands it over. What nobody wants stays in the box.

You can build a tiny one out of what comes with Node.js. Save this as `squeeze.mjs`. It needs 22.18 or newer:

```js
import http from 'node:http';
import { stripTypeScriptTypes } from 'node:module';

const crate = {
  '/orange.ts': 'const cups: number = 2;',
  '/beetroot.ts': 'const lid: string = "blue";',
};

const stall = http.createServer((req, res) => {
  console.log('Squeezing', req.url);
  res.end(stripTypeScriptTypes(crate[req.url]));
});
await new Promise((ok) => {
  stall.listen(0, '127.0.0.1', ok);
});

const { port } = stall.address();
const url = `http://127.0.0.1:${port}`;
const cup = await fetch(url + '/orange.ts');
console.log(await cup.text());
stall.close();
```

It prints:

```text
Squeezing /orange.ts
const cups         = 2;
```

The terminal also shows an `ExperimentalWarning`, saying this function is still being tried out. It does no harm.

There’s a gap after `cups` where `: number` used to be. That’s the peel gone. Vite uses other tools and makes a tidier job of it, but it comes to the same thing.

The other file was never mentioned from start to finish. So when a project has grown to hundreds of files, the stall still opens in a moment, because it doesn’t have to squeeze the whole crate first.

### Change the recipe, and the next cup’s different

While the stall’s open, Vite keeps an eye on your files. The moment you save, it tells the browser which one changed and to come and get it again.

Styles it swaps in directly, without reloading the page. That’s called hot module replacement. The form you’d half filled in is still there.

It’s also why the terminal just sits there and won’t let you type the next command. It hasn’t frozen. That’s the woman standing at her stall. To pack up, press Ctrl and C.

### To sell interstate, you have to bottle it

Somebody wants a thousand bottles sent to Tasmania. You can’t have a thousand people standing in a car park while you squeeze them a cup each.

`npm run build` is the bottling. Everything’s squeezed beforehand, dozens of small files become a few, what isn’t used gets tipped out, long variable names are shortened, the lids go on, and it’s all stacked in `dist`.

| | `npm run dev` | `npm run build` |
|---|---|---|
| Who it’s for | You | The people who visit the site |
| When it’s squeezed | When somebody asks | All of it, beforehand |
| What it’s good for | Change a line, see it at once | Few files, quick to deliver |
| Afterwards | The stall stays open | The command finishes by itself |

### The batch number on the lid

The files in `dist` have odd names, with a string of letters and digits on the end. Here’s the same idea in miniature. Save it as `bottle.mjs`:

```js
import { createHash } from 'node:crypto';

function bottle(juice) {
  const mark = createHash('sha256')
    .update(juice)
    .digest('hex')
    .slice(0, 6);
  return `juice-${mark}.js`;
}

console.log(bottle('cups=2'));
console.log(bottle('cups=2'));
console.log(bottle('cups=3'));
```

It prints:

```text
juice-b0f4d9.js
juice-b0f4d9.js
juice-0ef380.js
```

Three bottles, two batch numbers. The string is worked out from what’s inside. Nobody makes it up.

Why go to the trouble? Why not call them all `juice.js`? Think about the customer in Hobart, who’s still got one of last month’s in the fridge.

### The label and the recipe

Whoever buys the bottle can read what’s printed on it.

Vite can print things from `.env` on the bottle too, as long as the name starts with `VITE_`. The address of an API or the name of a city, say. Nobody minds those being on there. Names that start any other way, it doesn’t print.

If you gave a secret key a name that starts with `VITE_`, you’d have put Grandma’s recipe on the label and sent out a thousand of them. You can get the bottles back. You can’t get it back from the people who’ve read it, so there’s nothing for it but a new recipe.

### Before you pack up

| What’s happened | Most likely |
|---|---|
| You sent a friend a `localhost` address and it won’t open | That’s the `localhost` on their own computer. Your stall’s in your street. |
| You changed the code and the live site’s the same | The site has last time’s bottles. Build again and put the new ones up. |
| You changed `.env` and nothing happened on the page | It’s read only when the stall opens. Stop it and run `npm run dev` again. |

## Topic · What Vite does: development and build

### Before we start

1. Have you used `npm run dev`? What do you think it does?

### Starting code

This is a small separate exercise. `cd` to wherever you keep your practice folders first, and don't put it inside `course-signup`.

It needs the internet. Have me run:

```bash
mkdir vite-signup &&
cd vite-signup &&
npm init -y &&
npm pkg set type=module scripts.dev=vite scripts.build="vite build" scripts.preview="vite preview" &&
npm install --save-dev vite &&
mkdir src
```

Open it in VS Code and create four files. In the `.ts` files, what comes after a colon is a type. It doesn't matter if you haven't learned TypeScript.

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Course sign-up</title>
  </head>
  <body>
    <h1>Course sign-up</h1>
    <p id="left"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

`src/seats.ts`:

```ts
export function seatsLeft(seats: number, signed: number): number {
  return seats - signed;
}
```

`src/main.ts`:

```ts
import './style.css';
import { seatsLeft } from './seats.ts';

const left = document.querySelector('#left');
if (left) left.textContent = `Places left: ${seatsLeft(10, 3)}`;
```

`src/style.css`:

```css
body { font-family: sans-serif; color: #1f3a5f; }
```

### Quick checks

1. (Step 1) After `npm run build`, are there any `.ts` files in `dist`?
2. (Step 2) You've stopped `npm run dev`, and the page is still open in the browser. You change a line and save. Does the page change?
3. (Step 3) Why do the file names in `dist` have a string of nonsense in them?

### Goals

- Say what Vite does during development and what it does before you go live.
- Know which folder gets put on the internet.

### Leave out

React, Vite's plugins and settings file, and how to put it online.

### References

<https://vite.dev/guide/>
<https://vite.dev/guide/why>
<https://vite.dev/guide/env-and-mode>
<https://vite.dev/guide/static-deploy>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Double-click `index.html` to open it. Then run `npm run dev`, open the address it gives you, and compare the two | The first time there's no "Places left", the second time it says "Places left: 7". In Network you can see that the `seats.ts` the browser got has no types in it |
| 2 | With the page open, take away one more in `seatsLeft` and save. Then change the colour in the styles and save | Without refreshing by hand, the number becomes 6 and the colour changes too. Change them back at the end |
| 3 | Run `npm run build`, look at what's in `dist` and compare it with `src`. Then open it with `npm run preview` | You can say how many files the three became and where it got smaller. The preview shows "Places left: 7" |
| 4 | Create `.env` with `VITE_CITY=Perth` and `PAY_SECRET=do-not-ship`. Print both in the page's code, build again, and search `dist` | One prints and the other is `undefined`. You can find `Perth` in `dist` and can't find `do-not-ship` |

### Tutor notes and answer key (for the AI only)

**Step 1**

See how the two differ first, then say why. A browser doesn't understand TypeScript, and a file opened by double-clicking isn't allowed to import other files like this either. Vite runs a small server. Whichever file the browser asks for, it translates that one on the spot and hands it over.

If I'm stuck: what does the Console say when you double-click? Press Ctrl+C to stop the server when you've finished. Click `seats.ts` in Network and look at its contents.

Ask before moving on: While `npm run dev` is going, are there any new bundled files on the computer?

Listen for: No. It hands them over as they're asked for, which is why it starts so quickly.

**Step 2**

Put the browser and the editor side by side. As soon as a file's saved, Vite tells the browser which one changed. Styles are swapped directly, which is hot module replacement (HMR). On this small page, when a `.ts` file changes it reloads the whole page by itself.

If I'm stuck: check that the server's still running. Look at the new line in the terminal. Write `seats - signed - 1`.

Ask before moving on: Get a type wrong in a `.ts` file on purpose. Does the page stop?

Listen for: No. Vite only takes the types off and doesn't check them. The red line in the editor is enough here. To check with a command, install `typescript` in the project first, which the TypeScript group covers. Without it, don't type `npx tsc`, because it'll go and download an old package with the same name.

**Step 3**

Handing files over one by one suits development and not the people who use the site, because there are a lot of files and a lot of trips. So it's bundled before going live. `npm run build` joins the code up, removes what isn't used, shortens names and puts the result in `dist`. Only `dist` goes on the internet, not `src`.

If I'm stuck: open `dist/assets`. The string in a file name changes only when the contents do, so the browser knows whether its old copy is still good. Double-clicking `dist` is empty as well, so use `npm run preview`.

Ask before moving on: Do you commit `dist` to Git?

Listen for: Generally not. It can be made again at any time, so put it in `.gitignore`.

Point out that `preview` is only for a look at the bundled result on your own computer. It isn't a server for real users.

**Step 4**

Have me guess first whether users can see what's in `.env`. Read it with `import.meta.env.VITE_CITY`. Anything starting with `VITE_` is written straight into the files users get, where anybody can see it. So a secret key never has that prefix, and never goes in the page's code either.

If I'm stuck: after changing `.env`, restart `npm run dev`. After building, search the `.js` in `dist/assets`. The key here is made up. Don't try it with a real one.

Ask before moving on: The page really does need a key to call a paid API. What do you do?

Listen for: Keep the key on your own server, and have the page ask the server to make the call.

**Watch for**

Putting the whole project folder online and not `dist`. Running `npm run dev` twice for the same project. Recent Vite says `Found another Vite dev process`, and closing the old one fixes it. Older versions give the second one another address, so don't sit there looking at the old one. Thinking the types are right because the build went through.

### Quick check answers (for the AI only)

1. No. The types have been taken off and what's left is JavaScript, because that's what a browser can run.
2. No. Nobody's watching the files any more, so nobody tells the browser. Start it again.
3. The string's worked out from the contents. When those change so does the name, and the browser can't go on using the old one it kept.

### Explain it back

1. A colleague asks, "It's fine in development and wrong once it's live." What's different between the two?
2. What does Vite do in development and in a build?

For the AI only: In development each file is translated on the spot. Live, it's the bundled and shortened version, and the environment variables may be different too. Run `build` and `preview` on your own computer first. In development it serves each file on demand and updates the page as I save. For production it bundles and minifies everything into the dist folder.

### Next

ESLint and Prettier
