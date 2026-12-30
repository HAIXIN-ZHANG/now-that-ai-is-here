---
name: Load balancing and scaling: just the idea
line: When it gets busy, it adds more by itself. By the time they’re ready, everybody’s gone home.
need: Know that several copies of one back end can run at the same time, and can run a file with Node.js
time: 45 min, no account, costs nothing
out: A table that compares four ways of doing it, and a few lines on “how we should set it”
checked: 2026-12-31
---
## Explanation

On the day of the show, the cars park down on the footy oval, and three minibuses take people up to the gate. Bev’s in charge of them, from a folding chair.

A family comes along, and she points: that one. The next lot come along, and she points at the next one. Nobody asks why. They get on and off they go.

Then the middle bus starts to overheat. The driver doesn’t say so. He winds the window down and drives on as if it were nothing. Bev doesn’t ask, either. Every so often she calls out to each of them. If the middle one doesn’t answer, she makes a note of it. If he doesn’t answer the second time, she stops pointing that way.

There was one lot that day who got on between the first time and the second.

### The one who points

If there are three copies of the same back end, somebody has to stand in front and share out the requests. That’s load balancing, and the thing that does it is a load balancer. People outside only know its one address. How many there are behind it, and which ones have been swapped, they never find out.

The kind AWS has for web pages and APIs is called an Application Load Balancer, or ALB for short. Normally it takes them in turn.

It calls out as well, and that’s a health check. Every so often it knocks on one address on each copy. If the answer’s wrong several times in a row, it stops sending anything there, and once it’s right again it starts again.

Save this as `shuttle.mjs` and run it with `node shuttle.mjs`. When the fifth lot turn up, the blue bus has only just started to overheat:

```js
const buses = ['white', 'blue', 'red'].map((name) => ({ name, cool: true, silent: 0 }));
let turn = 0;
const trips = [];

for (let group = 1; group <= 9; group += 1) {
  if (group === 5) buses[1].cool = false;
  for (const bus of buses) bus.silent = bus.cool ? 0 : bus.silent + 1;
  const fit = buses.filter((bus) => bus.silent < 2);
  const bus = fit[turn % fit.length];
  turn += 1;
  trips.push(`${group} ${bus.name}${bus.cool ? '' : ' (hot)'}`);
}
console.log(trips.join(', '));
```

It prints:

```text
1 white, 2 blue, 3 red, 4 white, 5 blue (hot), 6 red, 7 white, 8 red, 9 white
```

The fifth lot spent a while at the side of the road. It takes two silences before a bus counts as broken, and between the two, people are still getting on. If Bev calls more often and waits for fewer silences, she finds out sooner. But if she takes a good bus off because of one shout she didn’t hear, that’s no use either. So when one breaks, it isn’t true that nobody notices. It’s just that not many do.

There’s one thing that’s easy to get backwards. When all three say nothing, an ALB doesn’t stop letting people on. It goes on sharing them out between the three. If they’ve all broken at once, the thinking goes, it’s more likely that there’s something wrong with the shouting.

### Which door to knock on

The address it knocks on only has to answer “Is this copy all right?” Some people are thorough and have it look in the database while it’s there. Then the database is slow for a few seconds, all the copies go quiet at once, and pages that would still have worked are caught up in it too.

### More buses, and the time it takes to get them

A few more when it’s busy and a few fewer when it isn’t: that’s auto scaling. One common way works like an air conditioner. You give it a figure, such as “keep each one about 60% busy”. Above that it adds some, and below that it takes some away. You also give it two limits, the fewest and the most. The most is there to hold the bill down.

What it looks at is the last few minutes, so it’s always a step behind. A new copy has to start up and get warm before it can take anybody. If they all come at once, half of them have gone by the time it’s ready.

If you know when they’re coming, don’t wait for it to notice. When places open at nine on Saturday, raise the fewest at ten to nine. Take them away again slowly, in case people come back.

### When more doesn’t help

Behind every copy there’s the same database. Go from two copies to twenty, and there are ten times as many hands knocking on it. It couldn’t keep up as it was, and now it falls over.

So before you add any, look at where it’s slow. If it’s slow because it’s busy working things out itself, more copies help. If it’s slow because it’s waiting for something else, all you’ve added is more of them waiting.

And any copy may be taken away at any time. If it keeps sign-ins in its own memory or files on its own disk, the next copy won’t know anything about them. Those have to go somewhere outside, where they can all get at them.

With Lambda you don’t say how many copies there are. One comes, one starts. But it has a limit too: in one account, in one Region, a thousand at the same time unless you ask for more. And behind them there’s the same database.

When the last bus was in, Bev folded up her chair and put it in the back of the car. Then she took it out again. The show’s on tomorrow too.

## Topic · Load balancing and scaling: just the idea

### Before we start

1. For a back end you've worked on, how many copies run at the same time? It's fine if I'm not sure.
2. Have you seen a system that's always slow at a certain hour? What was done about it?
3. Is this for an interview, or has it come up at work? Which side do you want to practise more?

### Starting code

There's no need to sign in to AWS, **and don't have me turn anything on either: a load balancer is charged by the hour from the moment it's made, even if nobody comes.** The price listed for `us-east-1` on 30 December 2026 for an ALB was 0.0225 dollars an hour. At 730 hours a month that's about 16.40 dollars, with the traffic and the machines behind it on top.

Find an empty folder on my own computer and make `scale.mjs`. It's a made-up morning. Normally there are forty requests a minute. In the fifth minute the rush for places begins and it goes up to four hundred, and ten minutes later it drops again. Each copy can get through fifty a minute. No real system is this tidy, and it's only for comparing a few ways of setting it:

```js
const plans = {
  'always two': { min: 2, max: 2 },
};

const busyAt = 0.6; // keep each copy about 60% busy
const startsIn = 3; // a new copy takes three minutes before it can take anybody
const calmFor = 5; // only take some away after five idle minutes in a row
const comes = (minute) => (minute >= 5 && minute < 15 ? 400 : 40);

function run({ min, max, early }) {
  const least = (minute) => (early && minute >= early.from && minute < 15 ? early.min : min);
  let ready = min;
  let starting = [];
  let waiting = 0;
  let calm = 0;
  let [longest, slowMinutes, paid] = [0, 0, 0];

  for (let minute = 0; minute < 30; minute += 1) {
    ready += starting.filter((at) => at === minute).length;
    starting = starting.filter((at) => at > minute);
    const work = waiting + comes(minute);
    const room = ready * 50;
    waiting = Math.max(0, work - room);
    longest = Math.max(longest, waiting);
    if (waiting > 0) slowMinutes += 1;
    paid += ready + starting.length;

    const have = ready + starting.length;
    const wanted = Math.ceil((ready * Math.min(1, work / room)) / busyAt);
    const next = Math.min(max, Math.max(least(minute + 1), wanted));
    calm = next < have ? calm + 1 : 0;
    if (next > have) starting.push(...Array(next - have).fill(minute + startsIn));
    if (calm >= calmFor) {
      ready = Math.max(next, 1);
      calm = 0;
    }
  }
  return { 'longest queue': longest, 'minutes with a queue': slowMinutes, 'copy minutes paid for': paid };
}

console.table(Object.fromEntries(Object.entries(plans).map(([name, plan]) => [name, run(plan)])));
```

To run it: `node scale.mjs`.

### Quick checks

1. (Step 1) There's a health check every 30 seconds, and it takes two wrong answers in a row to count as broken. One copy suddenly breaks. How long until nobody's sent there any more?
2. (Step 2) Why is scaling always a step behind?
3. (Step 3) The page is slow because the database is slow. What happens if the back end goes from two copies to ten?

### Goals

- Say what a load balancer does and what a health check does, and who notices when one copy breaks.
- Compare a fixed number, scaling, and adding early, and say what each one costs and who has to queue.
- See when adding more copies won't help.

### Leave out

How to make an ALB, certificates and domain names, how to scale in Kubernetes, sharing out between Regions, how to use load testing tools.

### References

AWS, what an Application Load Balancer is: <https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html>

AWS, health checks: <https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html>

AWS, scaling like an air conditioner: <https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html>

AWS, how ECS adds and takes away copies: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html>

AWS, how many Lambda can run at once: <https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html>

AWS, ALB prices: <https://aws.amazon.com/elasticloadbalancing/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Draw the people outside, the load balancer, three copies of the back end and one database. Mark what happens when one copy breaks | For every arrow I can say who calls whom. I can work out roughly how long people are still sent to the broken one |
| 2 | Add three more to `plans`: always eight, two to ten by itself, and by itself but raised to eight as early as the first minute. Run it and compare | There are four rows. For each I can say who's queueing, and what was paid extra |
| 3 | Look at a set of made-up figures and decide whether to add copies | I can say where it's slow, and in what way adding more would make it worse |
| 4 | Write a few lines of advice for the weekend school, and answer one review comment | It has the fewest, the most and when to raise it early. It says roughly what it would cost, and what hasn't been tried yet |

### Tutor notes and answer key (for the AI only)

**Step 1**

Only say what's needed: draw it, and then say what happens from the moment one copy breaks until nobody's sent there any more. Work it out with a check every 30 seconds and two wrong answers in a row.

If I'm stuck: if it breaks just after a check, what's the longest wait? Waiting for an answer takes time too. With one of three broken, roughly one person in how many runs into it during that time?

Ask before moving on: Should the health check's address have a quick look in the database while it's there?

Listen for: About a minute at the longest, plus the few seconds spent waiting for an answer that doesn't come. In that time it's about one person in three. Don't look in the database: when that's slow, all three count as broken together, and that's like shutting the door yourself. When an ALB finds them all broken, it goes on sending to every one of them.

**Step 2**

Run it with just the two copies first. Have me guess how long the queue gets, and then look.

Only say what's needed: add three. They're written `{ min, max }`, and for the early one there's `early: { from: 1, min: 8 }` as well.

The figures to compare with: with always two, the queue gets to 3000 and still isn't cleared after thirty minutes. With always eight there's no queue, and 240 copy minutes are paid for. For the other two rows, have me read out what I got and compare it with the table in "What it looks like when it's done".

If I'm stuck: when it scales by itself, in which minute is the first extra copy ready? Once it's 100% busy that's as far as it goes, so it can't see how many times too many there are and has to add in rounds. With always eight, how many have nothing to do on a normal day?

Ask before moving on: Change `startsIn` from 3 to 1. Which row changes the most?

Listen for: The one that scales by itself. Those few minutes are just what it's short of. So starting quickly and starting early do more good than adjusting the 60%.

**Step 3**

Give me these figures, and say they're made up: each copy of the back end only uses 12% of its CPU. The database's CPU is at 96%. One request takes 2.4 seconds on average, and 2.2 of those are spent waiting for the database. There are two copies of the back end now, each can take up to 20 database connections, and the database gives out 60 in all.

Then ask just one thing: my manager says let's go up to ten copies first. What do I say?

If I'm stuck: is the back end busy? With ten copies, how many connections could they want at most? Has anybody looked at which query is the slowest?

Ask before moving on: Would the rule that says "60% busy" add any by itself here?

Listen for: No. The back end's only at 12%, so to the rule it looks idle, and it may even want to take some away. With ten copies they could want two hundred connections, the database only gives out sixty, and there'll be errors. Look at the slowest queries first, add an index, ask less often, and keep for a while what can be kept.

**Step 4**

The situation: at the weekend school, sign-ups open at nine every Saturday. The rest of the time there's hardly anybody, and the rush lasts about a quarter of an hour. There are two developers, the back end runs in containers, and there's one Postgres.

Only say what's needed: one paragraph for a manager to read. The fewest copies, the most, when to raise it early and when to bring it back down. Roughly what it costs a month. What has to be checked about the database first. What hasn't been tried yet.

The review comment: "Just run ten all the time, and we needn't think about it." Have me answer it.

If I'm stuck: it's busy for a quarter of an hour a week, so how long is it idle? The load balancer itself is about 16.40 dollars a month, however many copies there are. How many database connections do ten copies need?

Ask before moving on: How do you know these figures are right?

Listen for: Normally two, so that if one breaks there's still one. At ten to nine on Saturday up to eight, and back down at half past nine. Ten at the most, which holds down the bill and protects the database too. Ten all the time would work. But there are a hundred and sixty-eight hours in a week and it's busy for less than one of them. The rest of the time eight are idle and still have to be paid for, and they hold on to database connections as well. All the figures are guesses. First try the practice environment with the kind of load there is on a Saturday, and decide when you've seen it.

### Quick check answers (for the AI only)

1. About a minute at the longest, plus the time spent waiting for an answer that doesn't come.
2. It looks at the last few minutes, and a new copy needs time to start as well.
3. More of them wait for the database together. They may also use up all the connections, and then there are errors.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The `plans` from step 2:

```js not-run
const plans = {
  'always two': { min: 2, max: 2 },
  'always eight': { min: 8, max: 8 },
  'two to ten by itself': { min: 2, max: 10 },
  'up to eight early': { min: 2, max: 10, early: { from: 1, min: 8 } },
};
```

What comes out:

| Plan | Longest queue | Minutes with a queue | Copy minutes paid for |
|---|---|---|---|
| Always two | 3000 | 25 | 60 |
| Always eight | 0 | 0 | 240 |
| Two to ten by itself | 1650 | 13 | 169 |
| Up to eight early | 0 | 0 | 202 |

With `startsIn` changed to 1, the row that scales by itself becomes 550, 8 and 163, and the other three stay the same.

### Common mistakes (for the AI only)

- Running only one copy behind a load balancer, and thinking that it can't go down any more.
- Not setting a most. Somebody floods it with requests, and the bill goes up along with them.
- Keeping sign-ins in memory. The next request goes to another copy, and people have to sign in again.
- Saying "It scales by itself, so any number of people can come." It doesn't cope well with sudden, and nor does the database behind it.
- Taking copies away too quickly, just before people come back.

### Explain it back

1. Your manager asks: if it scales by itself, why do we still have to add some early on Saturdays? What do you say?
2. When does adding more servers not help?

For the AI only: It has to see that it's busy first and then start new ones, and those need a few more minutes before they can take anybody. The rush only lasts a quarter of an hour, and the first few minutes are the worst. We know it's at nine, so we have them ready at ten to. For the second: when the servers are mostly waiting for something they share, such as the database. More servers just open more connections and make it slower. I'd find the slow query first.

### Next

To run a few containers yourself, do "Run a back end in containers". To see where it's slow first, do "Look at a query with EXPLAIN".
