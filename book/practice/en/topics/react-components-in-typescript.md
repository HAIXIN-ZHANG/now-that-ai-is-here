---
name: Components in TypeScript
line: Pass the wrong name, and it tells you the moment you save.
need: Writing types in TypeScript, and using props and useState
time: 40 min
out: A page that goes from eight errors to none
where: react-signup
checked: 2026-12-25
---
## Explanation

First night in London, and there’s four per cent left on the phone.

You go to put the charger in the wall and it won’t go. The holes are straight and your pins are slanted. You turn it round. It still won’t go.

It’s maddening, and it’s safe. If it went in any old how, that’s when you’d be in trouble.

### When it won’t go in, it’s telling you something

Components have sockets too, and they’re the props. Anyone can hand something in, and if it’s the wrong thing JavaScript doesn’t stop them. Only when the page opens and it gets to drawing that line do you see a blank or an `undefined`.

TypeScript lets you say what shape the holes are beforehand:

```tsx
type SocketProps = {
  country: 'China' | 'Australia' | 'UK';
  volts?: number;
};

export function Socket({ country, volts = 230 }: SocketProps) {
  return <p>{country} socket, {volts} volts</p>;
}
```

`SocketProps` describes two holes.

`country` only takes these three words and nothing else. That’s a good deal stricter than `string`. With `string`, “Austrailia” would go in too.

There’s a question mark after `volts`, so you can leave it out. When you do, the 230 after the equals sign fills in. Anything without a question mark has to be there.

`.tsx` is TypeScript with tags in it. The exercise installs TypeScript in the `react-signup` project and sets it up. When that’s done, save this as `src/Socket.tsx` and try it along with the one below.

### What it says when you plug in the wrong thing

Now write something that uses the socket, save it as `src/Hotel.tsx`, and get it wrong in two places on purpose:

```tsx
import { Socket } from './Socket.tsx';

export default function Hotel() {
  return (
    <main>
      <Socket country="Oz" />
      <Socket volts={110} />
    </main>
  );
}
```

Run `npx tsc`, and there are two lines about this file:

```text
src/Hotel.tsx(6,15): error TS2322: Type '"Oz"' is not assignable to type '"Australia" | "China" | "UK"'.
src/Hotel.tsx(7,8): error TS2741: Property 'country' is missing in type '{ volts: number; }' but required in type 'SocketProps'.
```

In the brackets are the line and the character. The first says that “Oz” won’t fit into those three words. The second says `country` is missing, and it has to be there.

The errors look long. Pick your way through from left to right. See which line it is first, then whether it’s `not assignable` (it won’t go in) or `missing` (there’s one short). When you’ve tried it, delete `Hotel.tsx` or put it right, or it’ll keep turning up in the checks later on.

### Some common kinds of hole

| What it should take | Write |
|---|---|
| Some text, a number, yes or no | `string`, `number`, `boolean` |
| Only one of a few words | `'small' \| 'large'` |
| A row of the same thing | `SocketProps[]`, with the type of the thing in front |
| A function that takes some text and hands nothing back | `(name: string) => void` |
| It may be given or not | A `?` after the name |

Write the props first. Most other places don’t need any. With `useState(0)` it can guess it’s a number, and with `courses.map((course) => …)` it knows what `course` is too. More types isn’t better. Write them where it can’t guess, or where you want to pin something down.

### It looks at the plug, not the power

There are two things TypeScript can’t help you with.

It looks while you’re writing the code. Once the page is running, the types are all gone. If you say the data the server sent is a `Course`, it takes your word for it, and doesn’t open it up to look.

The other’s called `any`, and it’s like bending the pins with pliers until the plug goes in. The errors do go away, but whatever’s passed on from there isn’t checked by anyone either. AI sometimes uses `as any` to make the red lines disappear. When you see it, ask what this could really be.

And the right shape doesn’t always mean it’s right. Two holes both take numbers, you swap the width and the height, and they go in just the same. Whether the light comes on, you find out by pressing the switch.

## Topic · Components in TypeScript

### Before we start

1. Have you written `type` and union types before? If not, do the first six topics in the TypeScript set before this one.

### Starting code

This group shares one project, `react-signup`. It's separate from `course-signup`, where the sign-up page is built, and the two don't affect each other. If there's already a `react-signup` on the computer, open it in VS Code, run `npm run dev` in its terminal and carry on. There's no need to build it again. If not, type `node -v` first. It has to be 22.12 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal, open it again and type `node -v` once more. Then go to wherever you keep your practice folders, not inside another project, run this and open the folder in VS Code:

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

It may ask whether to install `create-vite`. That's Vite's own, so answer `y`.

If the terminal says `File exists`, there's already a `react-signup` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls react-signup`. If it's the one from last time, open it in VS Code and carry on with it. If it isn't, choose a new name and change both places in that block that say `react-signup`.

When it's installed, run `npm run dev` and open the address it gives you in the browser. Keep the Console in the developer tools open the whole time.

This time leave `src/App.jsx` as it is. You'll need it later. `npm run dev` is using one terminal, so open another in VS Code and first run `npm install --save-dev typescript`. Then make a new file `src/App.tsx` and paste this in. Last, change `./App.jsx` in `src/main.jsx` to `./App.tsx`.

```tsx
import { useState } from 'react';

type Course = { id: string; name: string; left: number };

const courses: Course[] = [
  { id: 'c1', name: 'English', left: 3 },
  { id: 'c2', name: 'Maths', left: 0 },
];

function CourseCard({ course, onPick }) {
  return (
    <section>
      <h2>{course.name}</h2>
      <button onClick={() => onPick(course.nmae)}>Choose this one</button>
    </section>
  );
}

function Panel({ title, children }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  const [picked, setPicked] = useState(null);

  function handleSearch(event) {
    console.log(event.target.value);
  }

  return (
    <main>
      <input onChange={handleSearch} />
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} onPick={() => setPicked(course)} />
      ))}
      <Panel title="Your choice">
        <p>{picked.name}, places left: {picked.left}</p>
      </Panel>
    </main>
  );
}
```

At the top level of the project, make a new `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "target": "esnext",
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "types": ["vite/client"]
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"]
}
```

The page is empty now. Leave that for the moment. Check the types with `npx tsc`. When you've finished, or if you want to go off and do another topic halfway, change that line in `main.jsx` back to `./App.jsx`, because the other topics still use it. If the page doesn't change, start `npm run dev` again.

### Quick checks

1. (Step 1) A file has only two functions in it that work out prices. Does it have to end in `.tsx`?
2. (Step 2) What's the type of `children`?
3. (Step 3) `useState(null)`, and later a course goes in. How do you write the type?

### Goals

- Write types for props, `children`, events and state.
- Use type errors to find where the wrong thing was passed.

### Leave out

Components that adapt to any type, and adding types to other people's components.

### References

<https://react.dev/learn/typescript>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npx tsc` and count how many there are. Write types for the two props of `CourseCard` | Those two are gone and two new ones have turned up, one of which caught the misspelled `nmae`. Once they're fixed, there are six left |
| 2 | Write types for the `title` and `children` of `Panel` | Two fewer again. Leave out `title` on purpose and there's an error |
| 3 | Write that `picked` may be a course and may be nothing, then put the page right | The page appears. It says "Nothing chosen yet" when nothing's chosen, and shows the course name when you click |
| 4 | Write a type for the `event` in `handleSearch` and get to no errors at all | `npx tsc` says nothing. When you type, it prints what's there |

### Tutor notes and answer key (for the AI only)

**Step 1**

Vite only takes the types out and doesn't check them. So you run `npx tsc` yourself, and the red lines in the editor are the same thing. Props are just an object, so write a `type` and put it after the argument: `function CourseCard({ course, onPick }: CourseCardProps)`. `onPick` is a function. If it takes nothing and gives nothing back, write `() => void`.

If I'm stuck: there are eight to begin with. There's already a type for `course`, called `Course`. The two new ones are on the same line. One says there's no `nmae` in `Course`, and the other says `onPick` doesn't take anything. Have a look at how `App` passes it. Could you simply write `onClick={onPick}` here?

Ask before moving on: With no types written, why did nobody mention `nmae`?

Listen for: `course` was `any`, and anything goes. Only once there's a type does it know what's inside.

**Step 2**

Have me guess first what `children` could be. Anything that can go on a page has the type `ReactNode`, imported from `react` as `type ReactNode`. Text, tags, arrays and nothing at all, they all count.

If I'm stuck: `{ title: string; children: ReactNode }`. The import is `import { useState, type ReactNode } from 'react';`. For one that can be left out, put a question mark after the name.

Ask before moving on: Should it be written as `React.FC`?

Listen for: No need. Putting the type straight on the argument is simplest. Just know it when you see it in older code.

**Step 3**

If all you give it is `null`, it thinks it'll always be `null`. Write `useState<Course | null>(null)`. After that it makes you check whether anything's been chosen before you read the name.

If I'm stuck: write both possibilities in the angle brackets. `picked ? … : …`. This is also exactly why the page was empty at the start.

Ask before moving on: Could you write `picked!.name` to keep it quiet?

Listen for: The type error goes, and the page still breaks. The exclamation mark is only you giving your word. It doesn't really check.

**Step 4**

Written straight into `onChange={(event) => …}`, it can guess. Written as a separate function, it can't. For a text box it's `ChangeEvent<HTMLInputElement>`, and the angle brackets say which element.

If I'm stuck: you don't need to know it by heart. Write it inline first, and hold the mouse over `event` to see what it's called. Import the type from `react`. For submitting a form it's `SubmitEvent`, also from `react`.

Ask before moving on: The code an AI gave you says `FormEvent`. What's that about?

Listen for: It's the old way. The newer types mark it as not recommended. It runs, and when you see it, change it to the more exact one.

Afterwards, remind me to change that line in `main.jsx` back to `./App.jsx`, because the next topic uses it.

**Watch for**

Writing `any` at the first red line. Writing `as Course` straight on data from a server. The type is only what you say, and nothing really checks it. Writing a type for every `useState`. With `useState('')` it can guess.

### Quick check answers (for the AI only)

1. No, `.ts` will do. `.tsx` is for files with JSX in them.
2. `ReactNode`. It covers whatever React can draw: tags, text, several things at once, or nothing at all.
3. `useState<Course | null>(null)`. From `null` by itself it can't guess that a course is coming.

### Explain it back

1. You've written types for a component. How does that help the people you work with who use it?
2. How do you type a component's props?

For the AI only: They don't have to read the code inside to know what to pass and what can be left out, and they know at once when they've passed the wrong thing. I write a type for the props object and put it on the function's parameter. For children I use ReactNode.

### Next

Find problems with React Developer Tools
