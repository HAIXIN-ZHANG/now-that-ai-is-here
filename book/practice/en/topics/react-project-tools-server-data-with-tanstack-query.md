---
name: Server data with TanStack Query
line: You’ve taken the last place, and the top of the page still says two courses have room.
need: Fetching data with useEffect, and having dealt with loading and failure
time: 45 min
out: A page that shares one list, and updates it by itself after a sign-up
where: react-signup
checked: 2026-12-25
---
## Explanation

“Is there any barramundi left?”

The waiter says one moment, pushes through the swing door to the kitchen, comes back and says yes. The next table has just sat down and asks the same. Through the door goes the waiter again. Then the table by the window asks.

On the third trip somebody in the kitchen looks up. “Are you here to work, or are you out for a walk?”

The next day the waiter brings a little notebook.

### The same question, one trip

A page has several tables too. The top has to show how many courses still have room, and the middle has to list them. Two components, each with its own `useEffect`, each going off to the server, for the same list.

Here’s how the notebook works. Save it as `waiter.mjs` and type `node waiter.mjs`:

```js
async function kitchen(dish) {
  console.log('through the door, asking about', dish);
  return dish === 'barramundi' ? 'yes' : 'sold out';
}

const notebook = new Map();

function ask(dish) {
  if (!notebook.has(dish)) notebook.set(dish, kitchen(dish));
  return notebook.get(dish);
}

const answers = await Promise.all([
  ask('barramundi'), ask('barramundi'), ask('pavlova'), ask('barramundi'),
]);
console.log(answers.join(', '));
```

It prints:

```text
through the door, asking about barramundi
through the door, asking about pavlova
yes, yes, sold out, yes
```

Four tables asked, and it took two trips. What’s written in the notebook isn’t “yes”. It’s the trip itself. The waiter isn’t back yet, and everyone who asks after that is waiting on the same trip.

The notebook goes by the name of the dish. If it’s written under the same name, it’s the same question.

### What’s in the notebook gets old

It’s eight in the evening and the notebook says “barramundi, yes”. That was at six.

Read it out as it stands and it may be wrong. Go and ask every time and there was no point bringing a notebook. A waiter who’s been at it a while says, “Should be. I’ll just make sure.” You get an answer straight away, and they’re already on the way to the kitchen. If it really has sold out, they come back and tell you.

Data on the server is only a copy by the time it’s on the page. Other people are signing up and changing it as well, and yours can go out of date at any moment. It isn’t the same kind of thing as the words in a text box, or whether the menu’s open. Those are yours, and what you say goes.

### Somebody makes these notebooks

TanStack Query is one. Give it a name, and a way of going to ask:

```js not-run
const fish = useQuery({
  queryKey: ['dish', 'barramundi'],
  queryFn: () => kitchen('barramundi'),
});
```

These lines won’t run until it’s installed. You’ll do that in Step 2 of the exercise, so for now just see what it looks like. `queryKey` is the name in the notebook, and `queryFn` is the trip through the door. The `fish` you get back has the answer in it, and also things like “still asking” and “couldn’t find out”, so you don’t have to keep track of them one by one.

It has a few habits. They’re in the official documentation, and they often give people a fright the first time:

| It does this | Because |
|---|---|
| By default it treats everything it’s got as possibly old | It’d rather make one trip too many than take something old for the truth |
| When another place starts using it, when you come back to this window, or when the connection drops and returns, it quietly asks again | Those are the times it’s most likely to be old |
| If asking fails, it tries three more times by itself, waiting longer each time | Often the network only hiccuped |
| A page nobody’s using gets torn out after five minutes | So the notebook doesn’t get thicker and thicker |

So when you see in Network that it’s gone to ask again, don’t decide straight away that you’ve written something wrong. By then it’s usually put the old answer on the page already, and nobody has to wait.

### Once somebody orders, the notebook needs changing

The table by the window has just ordered the last barramundi. The notebook still says “yes”.

Who knows best, at that moment, that it’s out of date? Whoever’s just taken the order in. They ought to turn round and say that the barramundi page no longer counts. If it’s lying open on a table now, go and ask again now. If nobody’s looking at it, wait until the next time somebody asks. How you say that in TanStack Query is in Step 4 of the exercise.

Still, however diligently the notebook’s kept, if two tables want the last one at the same time, it’s the kitchen that decides who gets it. “Places left: 1” on the page is only what the waiter heard. The place itself has to be guarded by the server.

### Do you need a notebook?

One page, one lot of data, used once: just fetch it yourself. If several places use the same data, if you don’t want to wait again every time you switch back and forth, if a change in one place has to show in the others, that’s when to bring one. If the project you’ve taken over already has one, use that, and don’t write another of your own.

## Topic · Server data with TanStack Query

### Before we start

1. The page says there's one place left. Is that number sure to be right?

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

Look at `src/App.jsx` and `src/api.js` first. The second may not be there yet. If there's anything of yours in them you want to keep, copy each one. `npm run dev` is using one terminal, so open another in VS Code, type `ls src` to see which names are taken, and choose ones that aren't, for example `cp src/App.jsx src/App-1.jsx` and `cp src/api.js src/api-1.js`. Go on once the new files are there. If the page doesn't change afterwards, see whether `src/main.jsx` is importing `./App.jsx`.

Make `src/api.js` say this, and create it if it isn't there. It pretends to be the server. The React group used a file by this name too, when it fetched data:

```js
// Pretends to be the server: the list lives here, and every request takes a while
const courses = [
  { id: 'c1', name: 'English', left: 3 },
  { id: 'c2', name: 'Maths', left: 0 },
  { id: 'c3', name: 'Physics', left: 1 },
];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getCourses() {
  console.log('Going to the server for the list');
  await wait(800);
  return structuredClone(courses);
}

export async function getCourse(id) {
  console.log(`Going to the server for ${id}`);
  await wait(800);
  const course = courses.find((item) => item.id === id);
  if (!course) throw new Error('No answer from the server');
  return structuredClone(course);
}

export async function signUp(id) {
  await wait(500);
  const course = courses.find((item) => item.id === id);
  if (!course) throw new Error('There is no such course');
  if (course.left <= 0) throw new Error('No places left');
  course.left -= 1;
}
```

Replace the whole of `src/App.jsx` with:

```jsx
import { useEffect, useState } from 'react';
import { getCourses, signUp } from './api.js';

function Summary() {
  const [courses, setCourses] = useState([]);
  useEffect(() => {
    getCourses().then(setCourses);
  }, []);
  return <p>Courses with room: {courses.filter((course) => course.left > 0).length}</p>;
}

function CourseList() {
  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState('');
  useEffect(() => {
    getCourses().then(setCourses);
  }, []);

  async function handleSignUp(id) {
    try {
      await signUp(id);
      setMessage('That last click worked. The place is yours.');
    } catch {
      setMessage("That last click didn't work. The course may be full.");
    }
    setCourses(await getCourses());
  }

  return (
    <section>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            {course.name}, places left: {course.left}
            <button disabled={course.left <= 0} onClick={() => handleSignUp(course.id)}>
              Sign up
            </button>
          </li>
        ))}
      </ul>
      <p>{message}</p>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <Summary />
      <CourseList />
    </main>
  );
}
```

The `src/main.jsx` that came with the project has `<StrictMode>` in it. During development it makes Effects run one extra time, so one place that fetches data prints twice. That's normal. If you've taken it out, it prints only once. When several identical lines come in a row, Chrome may fold them into one with a number beside it, and that's how many there were.

### Quick checks

1. (Step 1) Two components each fetched their own list. You sign up in one of them and it takes 1 off. What does the other one show?
2. (Step 2) One place writes `['courses', 'maths']` and another writes `['courses', 'art']`. Do they share one trip?
3. (Step 4) After a sign-up works, how do you get the list fetched again?

### Goals

- Share one lot of server data by using the same `queryKey`.
- Say when it goes and fetches again, and how to make it wait longer.

### Leave out

Changing the page before the server answers (optimistic updates), fetching more and more pages of a list, and using it with server rendering.

### References

<https://tanstack.com/query/latest/docs/framework/react/quick-start>
<https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults>
<https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Refresh and count how many times it goes to the server. Then sign up for Physics and look at the top and the list | You can say why it's four times (or two, without `<StrictMode>`). In the list Physics has 0 places, and the top still says 2 courses |
| 2 | Install TanStack Query and change both places to `useQuery` | After a refresh it prints only once. There's something to read while you wait. Press "Sign up" for Physics and it says it worked. It counts as right if the list doesn't change yet. Press it again and it says it didn't work |
| 3 | Add a "Course details" part and click back and forth between English and Maths. Then try a course that doesn't exist | Click back to English and it's there at once. For the course that doesn't exist, it's a good few seconds before it says it couldn't get it, and you can say what it was waiting for |
| 4 | Change the sign-up to `useMutation`, and have the list thrown out of date afterwards. First click Physics twice quickly. Then add "disabled while it's being sent", refresh and click just once | Two clicks: the list says 0 places, not a negative number, and the page says the last click didn't work. One click: it says it worked, the list goes to 0, and the top goes to 1 course |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me count first, then click. Each of the two components fetches once. During development, with `<StrictMode>`, each does it once more, which makes four. After the sign-up only `CourseList` fetched again, and `Summary` is still holding the old one. The page only has a copy of the server's data, and with two copies they may not match.

If I'm stuck: how many components call `getCourses`? After the sign-up, who went and fetched again? Does `Summary` know somebody signed up?

Ask before moving on: Lifting the list up into `App` would solve it too. Why have a tool?

Listen for: For this page it would do. But go to another page and come back, and it has to be fetched again. Loading, failure, trying again and going out of date would all have to be written by hand, everywhere.

**Step 2**

It looks after what you get from the server, and files it by name. In another terminal, run `npm install @tanstack/react-query`. If the page still says it can't find it afterwards, start `npm run dev` again. In `src/main.jsx` make a `const queryClient = new QueryClient();` and wrap `<App />` in `<QueryClientProvider client={queryClient}>`. If there's already a `<BrowserRouter>`, keep it. In the component write `useQuery({ queryKey: ['courses'], queryFn: getCourses })`. The same `queryKey` means the same data, and if both ask at once there's only one trip.

If I'm stuck: `new QueryClient()` goes outside the components, or there's a new one every time. Write that object once as `listQuery` and use it in both places. Look at `isPending` first, then `isError`, and only then use `data`. The list isn't in `useState` any more, so `setCourses` goes too. In `handleSignUp` delete only that one line, and keep `message` and the rest. You can still sign up, and the list won't follow until Step 4.

Ask before moving on: In `Summary`, before the list arrives, what's `data`?

Listen for: `undefined`. `data.filter` straight away would go wrong. You have to say it's on its way first.

When I click Physics the second time, the list still says 1 place and the server says it didn't work. The cache isn't broken. The copy on the page is old, and whether the last place is given out is up to the server.

**Step 3**

Write a `CourseDetail({ id })` that uses `getCourse(id)`, and add a few buttons to change the `id`, one of them `c9`, which doesn't exist. Whatever changes has to go into the `queryKey`: `['courses', id]`. What's been fetched is kept, so it's there at once when you click back. But by default it thinks anything it's fetched may be out of date, so it shows the old one and goes to check at the same time. When it fails it quietly tries three more times, waiting a bit longer each time, before it says so.

If I'm stuck: `queryFn: () => getCourse(id)`. When you click back to English, look at the Console. Did it go and fetch again? Count how many times it went for the course that doesn't exist.

Ask before moving on: What if you don't want it to check every time you click back?

Listen for: Add `staleTime: 60_000`, and for one minute it counts as fresh. For something that changes often, like places, set it shorter.

**Step 4**

You get data with `useQuery` and change data with `useMutation`. The pretend server keeps its places in the page, and only a refresh takes them back to the start, so refresh before every try. After a sign-up, say "the list is out of date" and it goes and fetches it again, and every place that uses it updates together: `onSettled: () => queryClient.invalidateQueries({ queryKey: ['courses'] })`. `onSettled` runs whether it worked or not. If it didn't, most likely the list you're holding is old, which is all the more reason to fetch it again.

If I'm stuck: `const queryClient = useQueryClient();`. `mutationFn: signUp`, and on the click `signup.mutate(course.id)`. Instead of `message`, look at `signup.isSuccess` and `signup.isError`, with the same two sentences. Click Physics twice quickly first, and look at the list and the sentence. While it's being sent `signup.isPending` is true, so use that to disable the button, then refresh and click once.

With two clicks, "didn't work" is about the last one. The first in fact did. Disabling the button only stops people clicking twice so often. The server is what guards the places, because other people are signing up too, and you can't disable their buttons.

Ask before moving on: Look at the Console after a sign-up. Why were the course details fetched again as well?

Listen for: Its name is `['courses', 'c1']`. It starts the same way, so it was thrown out of date too.

**Watch for**

Leaving `id` out of the `queryKey`, so you change courses and it goes on showing the last one. Copying `data` into `useState` as well, after which it doesn't update. With a real `fetch`, not looking at `response.ok`, so a 500 counts as success. You have to throw the error yourself inside `queryFn`. Putting "is the dialog open" and the words in text boxes in there as well. It only looks after the server's data.

### Quick check answers (for the AI only)

1. The old number. It has a copy of its own, and nobody's told it.
2. No, they make one each. It goes by the whole `queryKey`, and these two aren't the same.
3. `invalidateQueries`, with the `queryKey` of that list. It counts as old from then on, and if it's on the page it's fetched again straight away.

### Explain it back

1. A workmate asks, "We've already got `useState`. Why do we need this?" What do you say?
2. How is server state different from other state?

For the AI only: Other people change the server's data too, and what the page has is only a copy. This looks after when to fetch it again, how several places share it, and what to do when it fails. The server owns it, and other people can change it. What I have is a copy that can go out of date, so I need to cache it and refresh it.

### Next

Screens for submitting, success and failure
