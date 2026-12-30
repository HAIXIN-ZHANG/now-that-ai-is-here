---
name: Redis and caching: what to keep, and for how long
line: The page is a hundred times faster, and it’s showing yesterday’s places.
need: Have written some Express, have Docker installed, and know about environment variables
time: 50 min
out: An endpoint that remembers its answers, and knows when to forget them
where: signup-api
checked: 2026-12-30
---
## Explanation

Deb at work has an amazing memory. When’s the meeting room taken, where’s the paper for the printer? Ask Deb. She’ll tell you on the spot, without looking anything up.

Then the time for the meeting room changed and nobody told her. She still tells you on the spot. She’s very sure.

That day there are two lots of people standing at the door of the same meeting room.

### Ask Deb first, then look it up

Some answers take a lot of work. You have to go through five tables, or do sums, or ask somebody else’s service. And in one minute eight hundred people ask for the same one, and the answer’s the same every time.

Caching is writing the answer down somewhere you can get at it quickly. When the next person comes, see whether you’ve got it. If you have, hand it over. If you haven’t, go and ask the database, and write it down on the way back.

This way of doing it, writing it down on the way back, is the usual one. It’s called cache-aside.

```js
const notes = new Map();
let trips = 0;
const lookUp = (room) => { trips += 1; return room + ': taken at three'; };

function ask(room) {
  if (notes.has(room)) return notes.get(room);
  const answer = lookUp(room);
  notes.set(room, answer);
  return answer;
}

ask('Big room'); ask('Big room'); ask('Small room');
console.log('Asked 3 times, looked it up ' + trips + ' times');
```

It prints:

```text
Asked 3 times, looked it up 2 times
```

### Why Redis?

That `Map` lives in the program’s own head. Restart the program and it’s forgotten the lot. If the back end’s running in four copies, that’s four heads, each with its own notes. Change one and the other three don’t know.

Redis is a separate program that’s always running. It keeps things in memory, and all four copies go and ask it. It mainly does one thing. Give it a name and it stores a value. Give it the name again and you get the value back. It’s quick because it’s in memory, and also because what it does is simple.

What it stores is text, so an object goes through `JSON.stringify` first, and through `JSON.parse` when it comes out. You make up the names yourself. People usually put colons in them, as in `room:12`, so you can see at a glance what it is.

### Write on everything how long it’s good for

When you store something, give it a time limit.

```js not-run
await redis.set('room:12', JSON.stringify(room), { EX: 60 });
```

`EX: 60` means that in sixty seconds it disappears by itself. The time limit’s called a TTL, for time to live.

How long is right? You only need to ask one thing. **How old can this answer get before somebody’s worse off?**

| What it is | If it’s a bit old | Roughly |
|---|---|---|
| A list of cities | Nobody notices | A day |
| Popular articles on the home page | Nobody minds | A few minutes |
| How many places are left | Somebody’s pleased for nothing | A few seconds, or delete it when it changes |
| How much money is in an account | There’ll be a row | Don’t cache it |

With no time limit it’s remembered for good, until somebody deletes it or the memory’s full.

### Delete it when it changes

If you only wait for it to run out, it’s old in the meantime. So when you change the data, delete that entry while you’re there. The next person who comes will go and get the new one.

The order is change the database first, then delete from the cache. The other way round, you’ve just deleted it when somebody comes asking. The old answer gets written down again, and only then do you make the change.

Why delete it, and not write the new one in? Two people change it at the same time. Whoever writes to the cache last may not be the one who changed the database last. Deleting saves you all that.

Even so, there’s still a very small gap. Somebody happened to read the old one just before your change, and writes it down after your delete. Or Redis can’t be reached at that very moment, and the delete doesn’t happen. So you want both. Delete it when it changes, and have a time limit to catch what gets through. At worst it’s wrong for that little while.

There’s an old line of Phil Karlton’s that there are only two hard things in computing, making a cache forget and naming things.

### When it’s gone, the page should still be there

A cache is there to be quick, not to be right. If Redis stops, the page should get slower. It shouldn’t stop opening.

So wrap up the part that reads from the cache. If there’s an error, treat it as not written down and ask the database. Give it a very short time limit, too. There’s no sense in waiting ten seconds for it to save yourself four hundred milliseconds.

There’s something to think through beforehand, though. Normally ninety-five people in a hundred get their answer from the cache. When it stops, all ninety-five go to the database together. You need to know whether the database can stand that before it happens.

A smaller version of this happens every day. Something very popular has just run out, and in that instant three hundred people turn up, find nothing and all go and ask the database. The usual thing is to add a bit of random time to each limit, so that lots of entries don’t run out in the same second. For the really popular ones, let only one person go and ask, and everybody else waits for them.

### What doesn’t belong in there

- **The only copy of something.** Redis can save to disk, but how well depends on the settings, and in a power cut you’ll often lose the last little bit. The real data’s in the database. If the cache is lost, you can work it all out again. That’s what makes it a cache.
- **Something that’s different for each person, with nobody’s name on it.** Store “my signups” under `my-signups`, and the second person who opens the page sees the first person’s. The name has to say whose it is.
- **What was quick to begin with.** For a query that takes a millisecond, a trip to Redis takes about a millisecond too. And now you’ve got one more thing that can go stale.

You also have to say what happens when the memory’s full. Give it a limit, then tell it what to throw out first, such as whatever hasn’t been used for longest. If you don’t, it may refuse to take anything new.

So don’t start by adding a cache. See what’s slow first. If a query can be made quicker, do that. If there’s an index missing, add it. If you’ve done all that and it’s still slow, then go and get Deb.

It’s the same idea in FastAPI, and that package is called `redis` too. In an `async` route, use its `redis.asyncio`.

In the end they put a little screen up outside the meeting room. Everyone still asks Deb first. Hang on, she says, I’ll go and look at the screen.

## Topic · Redis and caching: what to keep, and for how long

### Before we start

1. Have you ever changed something, and the page still had the old one until you'd refreshed a few times? Where do you think that old one was kept?

### Starting code

The files for this list go in the same `signup-api` folder as the Node.js and Express ones. Each topic adds its own files there and leaves the others alone. Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one.

If you already have `signup-api`, go into it and run `npm install express redis`. Running it again does no harm. If you don't, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express redis
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the later commands ran and nothing inside has changed. Look with `ls signup-api`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

Then have a look at `package.json`. `express` should start with 5, and `type` should be `module`. The code in this list all uses `import`. If your AI or an old tutorial gives you `require`, ask for `import` instead. The two don't mix.

Now start a Redis with Docker. It has to download an image of some tens of MB first, so have the AI ask you before it does. For the version, go by what the official site says at the time.

First run `docker ps -a --filter name=signup-redis` to see whether anybody's using that name. If there's one from your own earlier practice, `docker start signup-redis` and carry on with it. If it isn't yours, or you can't be sure, don't start it and don't delete it. Choose another name and use it from here on. When you make a new one today, it prints a long ID. Write it down, because at the end that's the only one you delete.

```bash
docker run --name signup-redis -d -p 127.0.0.1:6379:6379 redis:8-alpine
```

Don't leave out `127.0.0.1`. The one we use for practice has no password, and this makes sure only your own computer can reach it. If it says the port's taken, there's already a Redis running on this computer. Don't practise on that one, since it may have something in it by the same name. The container has been made by then but it hasn't started, so delete it first with `docker rm -v` and the ID you just got. Then change the 6379 on the left to 6380 and try again.

Whether it's new or left over from last time, check two things before writing any code.

```bash
docker exec signup-redis redis-cli PING
docker port signup-redis
```

If the first answers `PONG`, it's awake. On the right of the arrow in the second is the port it's on, and that's the one the code connects to, such as `redis://127.0.0.1:6380`.

Everything you store today has a name that starts with `signup-try:`. Only read and only delete names that start with that.

Make `cache.js`. If you already have one, check whether you want to keep it. If you do, use another name. The “database” in it is a pretend one, and takes 400 milliseconds each time you ask:

```js
import express from 'express';

// Pretend this is the database. The right answers are here, and each one takes 400 milliseconds.
const courses = new Map([[1, { id: 1, name: 'English', left: 3 }], [2, { id: 2, name: 'Maths', left: 0 }]]);
let asked = 0;
async function readCourse(id) {
  asked++;
  await new Promise((resolve) => setTimeout(resolve, 400));
  return structuredClone(courses.get(id)) ?? null;
}

const app = express();

app.get('/courses/:id', async (req, res) => {
  const course = await readCourse(Number(req.params.id));
  if (!course) {
    res.status(404).json({ error: 'No such course' });
    return;
  }
  res.json(course);
});

app.post('/courses/:id/signups', async (req, res) => {
  const course = courses.get(Number(req.params.id));
  if (!course || course.left < 1) {
    res.status(409).json({ error: 'Cannot sign up' });
    return;
  }
  course.left -= 1;
  res.status(201).json({ left: course.left });
});

app.get('/asked', (req, res) => {
  res.json({ asked });
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Open: http://127.0.0.1:3000/courses/1');
});
```

Run `node cache.js` in one terminal. When you change the code you have to stop and restart it yourself. Wait for it to say “Open”. If it says `EADDRINUSE`, some other program already has port 3000. Find out whose it is first, or change the 3000 in the code and in the address below to 3005. In another terminal, this shows how long it took:

```bash
curl -s -w ' %{http_code} %{time_total}\n' http://127.0.0.1:3000/courses/1
```

The code was run against a pretend Redis, not yet against a real one (30 December 2026). If what you see is different, go by the official site.

### Quick checks

1. (Step 1) There's only one copy of the back end, and if it forgets everything on a restart it can just work it out again. Will a `Map` do for now?
2. (Step 3) You change the price of a course and delete `signup-try:course:1`. The list of courses on the home page has the price in it too. Does that change as well?
3. (Step 4) Redis was down for three days. Every page worked and nobody knew. What's missing from the code?

### Goals

- Add a cache to an endpoint, with reasons for the name and the time limit.
- When the data changes, delete it from the cache as well. If the delete fails, it's only wrong for a while.
- When Redis stops, the page only gets slower.

### Leave out

Using Redis for queues, leaderboards and locks, clusters, caching in browsers and CDNs, and passwords and memory settings in production.

### References

<https://redis.io/docs/latest/develop/clients/nodejs/>
<https://redis.io/docs/latest/commands/set/>
<https://redis.io/docs/latest/commands/ttl/>
<https://redis.io/docs/latest/develop/reference/eviction/>
<https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Ask for `/courses/1` twice in a row. Then add Redis: see whether it's written down, ask if it isn't, and keep it for 30 seconds. Ask twice again | Before the change both take a bit over 0.4 seconds. After it, the second takes only a few milliseconds. `/asked` has gone up by just 1 |
| 2 | Use `redis-cli` to see what's stored and how many seconds it has left. Wait for it to run out and look again. Ask for a course that doesn't exist | I can see the piece of JSON and a number that gets smaller, and in the end `-2`. The missing course is still a 404, not a 200 |
| 3 | Ask once, sign up once and ask again straight away. Then change it to delete the entry after signing up | Before the change it's still the old number of places, for the whole 30 seconds. After it, it's right straight away. I can say why it's change first and then delete |
| 4 | Stop Redis and ask again. Change the code until it works with Redis stopped, without a long wait | With Redis stopped, looking up and signing up both work, looking up takes a bit over 0.4 seconds, and the log mentions it. Start Redis and it's fast again without restarting the back end |
| 5 | For each of these five, write a name and a time limit, or “don't cache” | All five have a reason. Where it's about a person, the name says who |

The five in step 5: the school's address, the list of courses, which changes once or twice a day, one person's signups, how many places are left, and whether a payment went through.

### Tutor notes and answer key (for the AI only)

Before downloading the image or starting a container, tell me its name and size and wait for me to say yes.

**Step 1**

Hints in order: `import { createClient } from 'redis'` and make one. It needs an `on('error', …)`, or the whole program stops when the line drops. For the address, use the one `docker port` showed, then `await redis.connect()`. The name is `signup-try:course:` plus the ID. `await redis.set(key, JSON.stringify(course), { EX: 30 })`. What comes out is text, so it needs `JSON.parse`. If there's nothing, it's `null`.

Ask before moving on: With two copies of the back end, what would happen with a `Map`?

Listen for: Each has its own notes. One's been changed and the other's still old.

**Step 2**

`docker exec signup-redis redis-cli GET signup-try:course:1`, and `… TTL signup-try:course:1`. If I've just asked and it's empty here, most likely the code's connected to another Redis, so go back and check the port. A `TTL` of `-2` means it's gone. `-1` means it's there with no time limit. For the missing course, don't store `null` and then answer 200. The simplest way is not to write it down when there's nothing.

Ask before moving on: What if somebody keeps asking for IDs that don't exist?

Listen for: Every one goes through to the database. You could write down “there isn't one” for a few seconds too, but it has to be different from “not written down”.

**Step 3**

Hints in order: after taking the place off, `await redis.del('signup-try:course:' + course.id)`. If you delete first and then change, somebody can come in between and the old one gets written down again. Change first and then delete, and the gap's much smaller. The time limit catches the rest.

Ask before moving on: Can I look at `left` in the cache to decide whether a signup goes through?

Listen for: No. That one's for people to look at. Whether it goes through is up to the database.

**Step 4**

To stop it, `docker stop signup-redis`, and to start it, `docker start signup-redis`. Unless you say otherwise, when the line drops, commands queue up and wait for it to come back, so the page just goes round and round. Hints in order: wrap reading, writing and deleting each in a `try`. Add `disableOfflineQueue: true` when making the client, so it fails at once when it's cut off. Add `commandOptions: { timeout: 200 }` too, so it doesn't wait long when it's only slow. Don't wait on the first `connect()`. Put `.catch(() => {})` after it instead, so the back end can start without Redis. Try all three: Redis stopped before the back end starts, stopped while it's running, and started again. If somebody signs up while it's stopped, the delete doesn't happen. When Redis comes back, if the old entry's still there, that's what people get until it runs out. That's what the time limit is for.

Ask before moving on: Looking up now takes 0.4 seconds. Is that all right, then?

Listen for: For one person it is. If it's like that for everybody, the database may not cope, so measure it beforehand.

**Step 5**

For reference: the address, `school:info`, a day, deleted when it changes. The list of courses, `courses:list`, a few minutes, deleted when it changes. Somebody's signups, `user:17:signups`, very short, or don't cache them. Places left, a few seconds, and don't go by it when signing up. The payment, don't cache it.

Ask before moving on: The list of courses has the places left in it too. When somebody signs up, which names have to be deleted?

Listen for: Both the `course:` one with that ID and `courses:list`. The more cached copies something's in, the easier it is to miss one, so people often take it out and serve it separately.

To tidy up, if the container was made today, it's `docker rm -f -v` and the ID I wrote down. If it's the one from last time, only `docker stop`.

### Quick check answers (for the AI only)

1. Yes. Bring in Redis when you need several copies, or want things kept through a restart.
2. No, it's stored under another name. Delete that one too, or wait for it to run out.
3. A line in the log. When it goes round the cache it should make a note, or all anyone notices is that it's slow.

### Common mistakes (for the AI only)

- No time limit.
- Leaving out whose it is from the name, and giving one person's things to another.
- Running `KEYS *` or `FLUSHALL` in production to clear a few entries. The first holds everything up. The second empties the lot, and other programs use it too.
- The query only needed an index, and a cache was added first. What was slow is still slow, and now it's harder to find.

### Explain it back

The product person says “The page is slow. We just need to add Redis, don't we?” What do you ask first? And how do you keep a cache from showing old data?

For the AI only: Ask where it's slow, and measure which query it is. If that can be made quicker, do that first. If it really needs a cache, ask how old this number can get before it matters. I delete the cached entry right after I update the database, and I always set an expiry in case the delete fails. For things that must be right, like payments, I don't use the cache at all.

### Next

That's all of this list. If you'd like to put all of them into containers, look at the Compose topic in the Docker list.
