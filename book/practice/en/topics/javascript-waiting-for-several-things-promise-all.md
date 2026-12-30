---
name: Waiting for several things at once: Promise.all
line: Three jobs, a second each. Does that have to be three seconds?
need: await
time: 25 min
out: A program that goes from three seconds to one
checked: 2026-12-24
---
## Explanation

The film starts in ten minutes. Three of you are standing outside the shopping centre dividing up the jobs. One collects the tickets, one buys the popcorn and one parks the car.

Nobody says, I’ll go for the popcorn once the tickets are back.

Yet that’s how the code is often written.

### All off at once

`go` pretends to send someone out, and a little later they come back with something. Save this as `cinema.mjs` and run `node cinema.mjs`.

```js
const go = (what, ms) => new Promise((back) => {
  setTimeout(() => back(what), ms);
});

const start = Date.now();
const got = await Promise.all([
  go('tickets', 300),
  go('popcorn', 200),
  go('parking', 100),
]);
console.log(got);
console.log('Under half a second:', Date.now() - start < 500);
```

It prints:

```text
[ 'tickets', 'popcorn', 'parking' ]
Under half a second: true
```

The three trips add up to 600 milliseconds, and the whole thing took a little over 300. You only wait for the slowest.

`Promise.all` takes a row of promises and gives you back one. It’s ready when they’re all back. What you get is an array, in the order you sent them out. The car was parked first and still sits in third place, so you can safely go by position.

```js continues
const [tickets, corn] = got;
console.log(tickets, '+', corn);
```

It prints:

```text
tickets + popcorn
```

### When did they actually leave?

They set out the moment `go(…)` was called. `await` had nothing to do with that. It only stands at the door and waits.

So `Promise.all` doesn’t make anybody run faster, and it doesn’t send anyone out. What put all three on the road together was calling all three without stopping in between. Write it like this and you’re back in a queue.

```js continues
const again = Date.now();
await Promise.all([
  await go('tickets', 300),
  await go('popcorn', 200),
  await go('parking', 100),
]);
console.log('Under half a second:', Date.now() - again < 500);
```

It prints:

```text
Under half a second: false
```

Each `await` in the array wants somebody back before it’ll let the next one leave. By the time `Promise.all` takes over, all three things are sitting on the table.

### Some things do have to queue

To collect the tickets you need the booking code, and that’s on a friend’s phone, so you have to ask for it first. Those two can’t go at the same time. The second needs what the first brings back.

Popcorn doesn’t need a code. It needn’t wait with them.

```js continues
const getTickets = async () => {
  const code = await go('8817', 100);
  return go(`tickets ${code}`, 100);
};
const pair = await Promise.all([
  getTickets(),
  go('popcorn', 200),
]);
console.log(pair);
```

It prints:

```text
[ 'tickets 8817', 'popcorn' ]
```

Gather the steps that must go in order into one `async` function and let them queue among themselves. Then send several of those functions off together. To see whether some code could be quicker, stop at every `await` and ask. Does the next job really use what this one brings back?

### Somebody comes back with nothing

If the tickets have sold out, there’s no film. It doesn’t matter how good the popcorn is or where you parked. `Promise.all` sees things the same way. One failure and the whole lot has failed.

```js
const go = (what, ms) => new Promise((back) => {
  setTimeout(() => back(what), ms);
});
const tickets = async () => {
  throw new Error('sold out');
};
const park = async () => {
  await go('parking', 100);
  console.log('The car is parked');
};

try {
  await Promise.all([tickets(), park()]);
} catch (error) {
  console.log(error.message);
}
```

It prints:

```text
sold out
The car is parked
```

Look at the second line. As soon as `await` heard about the tickets it threw an error and stopped waiting for anyone else. But whoever went to park the car doesn’t know that, and parks it anyway. When one fails, the others aren’t cancelled. If one of them is charging a card, the card still gets charged.

What if the popcorn machine is broken? You’d still see the film. Then use `Promise.allSettled`. It waits for everybody, whatever they’re carrying or not carrying, and tells you about them one by one.

```js
const go = (what, ms) => new Promise((back) => {
  setTimeout(() => back(what), ms);
});
const popcorn = async () => {
  throw new Error('machine broken');
};
const all = await Promise.allSettled([
  go('tickets', 50), popcorn(),
]);
for (const one of all) {
  const news = one.value ?? one.reason.message;
  console.log(one.status, '|', news);
}
```

It prints:

```text
fulfilled | tickets
rejected | machine broken
```

It never fails itself, so a `try…catch` around it has nothing to catch. You have to look at the `status` of each one. Forget to look, and the bad news goes by without a word.

To choose between them, ask whether the rest is still any use with one thing missing.

### Don’t send out a thousand at once

There are a thousand people on the list. `Promise.all(people.map(send))` does it in one line, and it also puts a thousand requests on the road at the same moment. The server at the other end may answer with a string of 429s, meaning you’re coming too often. If it’s less patient than that, it’ll simply stop answering.

A few at once is no trouble, and nor is a dozen. For more, go in batches. Send twenty, wait until they’re back, then send the next twenty.

```js
const people = Array.from({ length: 45 }, (_, i) => i);
const send = async (person) => person;

for (let i = 0; i < people.length; i += 20) {
  const batch = people.slice(i, i + 20);
  const done = await Promise.all(batch.map(send));
  console.log('This batch:', done.length);
}
```

It prints:

```text
This batch: 20
This batch: 20
This batch: 5
```

## Topic · Waiting for several things at once: Promise.all

### Before we start

You're boiling the kettle, cooking rice and heating soup. Would you finish one before starting the next?

### Starting code

Create a new folder, open it in VS Code and make together.mjs. Run node together.mjs.

```js
const wait = (ms, value) => new Promise((resolve) => {
  setTimeout(() => resolve(value), ms);
});

console.time('Total');
const course = await wait(1000, 'English');
const teacher = await wait(1000, 'Ms Wang');
const room = await wait(1000, 'Level 2');
console.log(course, teacher, room);
console.timeEnd('Total');
```

wait pretends to ask a server and gives back a value a little later.

### Quick checks

1. (Step 1) Three jobs take a second each and you await them one after another. How long is that?
2. (Step 2) You hand Promise.all three jobs, and the second one gives nothing back. How long is the array?
3. (Step 3) Three sign-ups go out in one Promise.all, and the second fails. Are the other two undone?

### Goals

- Spot which jobs can be waited for together.
- Say what happens when one of them fails.

### Leave out

Limiting how many run at once, cancelling, and race.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it, see how long it takes and say where the time went | About 3 seconds, because each job starts only after the last one finishes |
| 2 | Change it to wait for all three together | About 1 second, with all three printed correctly |
| 3 | Swap the teacher for one that fails: Promise.reject(new Error('Teacher not found')). Catch it, then find a way to show the other two anyway | You've run both: one where the whole thing fails, and one that shows the course and the room with To be confirmed for the teacher |

### Tutor notes and answer key (for the AI only)

**Step 1**

The time between console.time and console.timeEnd is what was spent. Hints in order: look at the seconds on the last line. When did the second job start? Did it need the first one's result?

Ask before moving on: Of these three, who has to wait for whom?

Listen for: Nobody for anybody, so they can all start together.

**Step 2**

Get all three started, then wait for them together. Only wait together for jobs that don't depend on each other. If the second needs the result of the first, they have to queue. The results come as an array in the order you put them in, not the order they finished. Hints in order: `Promise.all([ … ])` with three waits inside and no await on them. One await in front. `const [course, teacher, room] = await …`. If it still takes three seconds, look for an await inside the array.

Ask before moving on: The slowest takes 2 seconds. How long is it in total?

Listen for: About 2 seconds, the time of the slowest.

**Step 3**

Sometimes the rest is useless with one missing and sometimes it's fine. Decide which this is first. When one fails, Promise.all gives you none of the other results and await throws that error. The others don't stop. They keep running and you just can't get at their results. Hints in order: catch it with try…catch and see what you've got left. Promise.allSettled waits for all of them to finish, whether they succeed or fail. Each item has a status. For a success it's 'fulfilled' and the value is in value.

Ask before moving on: Taking a payment and checking for places. If one fails, can we shrug it off?

Listen for: No. That has to count as a failure of the whole thing, and the user has to be told.

### Quick check answers (for the AI only)

1. About three seconds. Each one only sets off when the one before is back.
2. Three, with undefined in second place. Each job keeps the place you gave it.
3. No. You get the error, but the others carry on and stay signed up.

### Explain it back

When do you use Promise.all?

For the AI only: When several tasks do not depend on each other, so I start them together and wait once.
