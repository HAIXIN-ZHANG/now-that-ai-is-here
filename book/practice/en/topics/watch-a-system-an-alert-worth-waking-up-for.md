---
name: An alert worth waking up for: thirty nights, and twenty-nine of them for nothing
line: The bell rings at minus three. By then it’s too late to turn on the water.
need: Have done “Which numbers to measure”, and can read arrays and functions in JavaScript
time: 60 min
out: A rule that’s been tried on thirty nights, and a sentence that makes sense at three in the morning
where: courts-alerts
checked: 2026-12-31
---
## Explanation

The Pascoes grow apricots up the valley, and what they’re afraid of is a cold snap in September. The blossom’s out, there’s one night of frost, and that’s the year gone.

They hung a thermometer at the lowest spot in the orchard, ran a wire up to the house, and put a bell on the end of it, next to the bed.

The first year, the bell was set to ring at minus three.

### Too late

It did ring. Ray ran out in his pyjamas, and the blossom had already gone see-through.

Minus three’s what it looks like when it’s happened, not when it’s going to. Getting the sprinklers going takes forty minutes. So the bell has to ring while there’s still time, early enough to get that done.

When you set up an alert, the first question isn’t at how many degrees. First ask, when it rings, what am I going to do, and how long does that take? If you can’t answer, don’t run the wire. Waking up in the middle of the night, sitting on the edge of the bed, and there’s nothing you can do. You’d be better off asleep.

### Too often

The second year they set it to ring as soon as it got to two.

The wind comes and goes in September. Two degrees, three, two again. It rang nine times in one night. By the fourth night Ray had a pillow over the bell.

One gust doesn’t count. Below two for ten minutes running, that counts. And one more thing, only if it’s still falling. You find out ten minutes later that way. What you get for it is that when it does ring, he really gets up.

When there isn’t much of something, shares can fool you too. Two trees in a yard, one gets frosted, and that’s half of them. In the middle of the night a site gets two people a minute, one can’t get through, and that’s fifty per cent failing as well. So what share it is isn’t enough. You also have to say at least how many.

And one quick rule isn’t enough. You need a slow one with it. There’s a sort of cold that doesn’t get down to two. It’s three, but it’s three all night, and the blossom’s hurt just the same. The quick one looks at ten minutes, and rings when it’s dropped a lot. The slow one looks at an hour, and rings when it hasn’t dropped much but hasn’t come back up either.

### The night it didn’t ring

The third year, the bell didn’t ring once. Ray slept beautifully. In the morning the whole orchard was white.

A possum had chewed through the wire.

When it doesn’t ring, that can mean two things. Nothing’s wrong, or the bell’s broken. They look the same. So now in the evening he goes and gives the wire a shake, and listens for the bell. It’s the same with a site. When nobody at all can get in, nothing ever fails, and you count up a lovely round nought. Somebody has to come and knock from outside every few minutes.

### Look at the blossom, not the windmill

Next door’s alarm is wired to the windmill, and it rings when there’s a lot of wind. On windy nights there’s mostly no frost. It’s the still nights that have it.

A processor that’s ninety per cent busy is a windmill too. When it’s busy, it’s most likely the backup running. Whether the blossom’s frozen is what matters: can customers book, and how long do they wait? Keep the numbers from inside the machine to look at once you’re up. They’re for finding out why. They’re not for waking anybody.

### The note stuck on the bell

There’s a note stuck under the bell. Ray wrote it himself, in very big letters.

Two degrees, ten minutes now. Look at the third row on the east side first. The pump’s to the left of the shed. Ring Danny, he lives closest.

In the first few minutes after you wake up, none of that comes to you. When it rings it should bring three things with it: what’s happened, where to look first, and who to get hold of if you can’t find anybody.

After writing the note, he took out two more wires. One was for when the soil’s too dry, and one was for when the trough’s full. Both of those can wait till morning.

That September the bell rang twice. The first time there really was frost, and the second time there wasn’t. Ray stood in the orchard for a bit and looked up. Oh well, he said, and had a look at the stars.

## Topic · An alert worth waking up for: thirty nights, and twenty-nine of them for nothing

### Before we start

1. Has my phone ever woken me in the middle of the night because of work? What did I do once I was up?
2. Is there a notification on my phone I've turned off? Why did I?
3. Can I write things like `filter` and `reduce`?

It's all on my own computer. There's nothing to pay, and nobody really gets a message. Step 4 uses the image `prom/prometheus`. If I haven't got it, it has to be downloaded first, over 300 MB.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Priti: I was on nights last month. It woke me thirty times, and
twenty-nine of them there was nothing wrong.

Lou: on nights 4, 17 and 26 something really was, and it didn't wake
you once. On night 11 it did, two hours after it broke, by luck.

Priti: so what's that rule for?
```

The rule there is now: if the processor goes over 80%, wake somebody.

`cd` to wherever you keep your practice folders and make a folder called `courts-alerts`. If there's one already, look at what's in it first and don't overwrite it. Three files go in it.

Last month's thirty nights are in `nights.mjs`:

```js
// Thirty nights, from nine in the evening to six in the morning, one row a minute. The numbers are made up, and the same every time
let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const clock = (m) => String((21 + Math.floor(m / 60)) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

// The four times something really was wrong: which night, from which minute to which
export const troubles = [
  { night: 4, from: 310, to: 345, what: 'database connections all taken' },
  { night: 11, from: 180, to: 360, what: 'one machine broken, a few people never got through' },
  { night: 17, from: 360, to: 430, what: 'the site would not open, nobody could get in' },
  { night: 26, from: 90, to: 110, what: 'the payment company did not answer' },
];
const during = (night, m) => troubles.findIndex((t) => t.night === night && m >= t.from && m < t.to);

export const nights = Array.from({ length: 30 }, (_, i) => {
  const night = i + 1;
  const blip = night % 3 === 0 ? 340 + Math.floor(random() * 60) : -1; // the minute or two when the site restarts
  return Array.from({ length: 540 }, (_, m) => {
    const busy = m < 150 ? 40 : m < 210 ? 15 : m < 450 ? 4 : 12; // fewer and fewer people as the night goes on
    let requests = Math.round(busy * (0.6 + random() * 0.8));
    let share = random() < 0.012 ? 0.4 : 0.002;
    let door = 1;
    const cpu = m >= 300 && m < 322 ? 90 + random() * 8 : 15 + random() * 20; // the backup at two
    if (m === blip || m === blip + 1) { share = 0.9; door = 0; }
    const t = during(night, m);
    if (t === 0) share = 0.5;
    if (t === 1) share = 0.2;
    if (t === 2) { requests = 0; door = 0; }
    if (t === 3) share = 0.95;
    let failed = 0;
    for (let n = 0; n < requests; n += 1) if (random() < share) failed += 1;
    // door: open the site from outside. 1 means it opened
    return { time: clock(m), cpu: Math.round(cpu), requests, failed, door };
  });
});
```

This one plays the thirty nights again and shows when your rule would wake somebody, `replay.mjs`:

```js
import { nights, troubles } from './nights.mjs';
import { wake } from './rule.mjs';

const show = process.argv.includes('all');
let rings = 0;
let empty = 0;
const first = new Map();
nights.forEach((minutes, i) => {
  let quiet = 15;
  for (let m = 60; m < minutes.length; m += 1) { // The night duty starts at ten
    const now = Boolean(wake(minutes.slice(m - 59, m + 1))); // It only sees the last hour, and the last row is this minute
    if (now && quiet >= 15) { // After it rings, it is only over when a quarter of an hour goes by with nothing
      rings += 1;
      const t = troubles.find((one) => one.night === i + 1 && m >= one.from && m < one.to + 5);
      if (t && !first.has(t)) first.set(t, m - t.from);
      if (!t) empty += 1;
      if (show) console.log('night ' + (i + 1) + ' ' + minutes[m].time + (t ? '  ' + t.what : '  for nothing'));
    }
    quiet = now ? 0 : quiet + 1;
  }
});
console.log('Thirty nights. Woken: ' + rings + '. For nothing: ' + empty);
for (const t of troubles) console.log((first.has(t) ? 'woken after ' + String(first.get(t)).padStart(3) + ' min' : 'not woken          ') + '  night ' + t.night + ', ' + t.what);
```

And the only one you change is `rule.mjs`:

```js
// last is the most recent sixty minutes, and the last row is this minute. Each row has time, cpu, requests, failed and door
export const wake = (last) => last.at(-1).cpu > 80;
```

Run `node replay.mjs`, and thirty nights are over in a few seconds. To see what time each one was, run `node replay.mjs all`.

### Quick checks

1. (Step 1) An alert says “the disk is 70% full”. At the rate it's going, that's another four months. Should it wake somebody at night?
2. (Step 2) At four in the morning, 1 person comes in a minute, and it doesn't work. That's a hundred per cent failing. Do you wake somebody?
3. (Step 3) A whole night without one failure written down. Can you relax?

### Goals

- Write down what you'd do when it rings, and only then decide whether to have it.
- Write a rule that looks at customers, over a stretch of time, and at how many there were, and try it on nights that have already been.
- Say what it costs to be woken for nothing and what it costs to be missed, and why that number's where it is.

### Leave out

Taking turns on duty, connecting a service that sends to phones, SLOs and error budgets (one of the references goes into them properly), and setting it up on AWS (that's in the topic about CloudWatch).

### References

<https://sre.google/sre-book/monitoring-distributed-systems/>
<https://sre.google/workbook/alerting-on-slos/>
<https://prometheus.io/docs/practices/alerting/>
<https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/>
<https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Play it as it is, and see what time it woke people. Then write down which kinds of thing are really worth getting up for | You can say who was behind those thirty calls, and you've written three kinds or fewer |
| 2 | Change it to look at customers: what share can't book. First at this one minute, then over a stretch of time, and with at least so many people | No more than two calls for nothing, and nights 4 and 26 both within ten minutes |
| 3 | On night 11 only a small part's broken, and on night 17 nobody can get in at all. Add a rule for each | All four nights wake somebody, and still no more than two for nothing |
| 4 | Write them as Prometheus rules, with a message that makes sense at three in the morning, and test them with `promtool`. Answer Priti | The test passes. Break something on purpose, and it goes red |

### Clean-up

It costs nothing, and nothing's running. The image stays. If you don't want it any more, run `docker rmi prom/prometheus:v3.17.0`.

### Tutor notes and answer key (for the AI only)

**All the way through**

- After every change, have me guess how often it'll ring before we play it again.
- Don't let me fiddle until there are exactly 0 for nothing and be happy with that. We already know the answers for these thirty nights. Next month's different, so leave a bit of room.
- `nights.mjs` says which nights had trouble. It doesn't matter if I've seen that, but a rule can't go by which night it is.

**Step 1**

Say first: see first what it's ringing for now.

I should see: 30 times, 29 of them for nothing, every night at 02:00. That's the backup at two, so of course the processor's busy. Only night 11 happened to fall on it, 120 minutes late.

The three kinds I write are roughly: a lot of people can't book, some of the people can't book the whole time, and the site won't open. A busy processor and a disk that's seventy per cent full can both wait till morning.

Hints in order: run `node replay.mjs all` and look at the times. For every kind you write, add “once I'm up, first I'll …”. If you can't finish it, cross it out.

Ask before moving on: If you change 80 to 98, doesn't that stop the calls for nothing?

Listen for: It does. It doesn't ring once in thirty nights, and not for those four either. It's looking at the windmill, and no number's going to be right.

**Step 2**

Say first: write the most direct one first, see where it goes wrong, and add to it.

I should see:

- Only this one minute, and ring when it's over one in ten: 194 times, 192 for nothing. For night 4 it says not woken, of all things. It had just rung for nothing a little before, so when the real one came nobody took it for a new one
- Ten minutes, over one in ten: 24 times, 21 for nothing
- Ten minutes, over three in ten, and at least 8 people: 5 times, 0 for nothing. Night 4 is 6 minutes late, and night 26 is 3 minutes late

Hints in order: write a `sum(rows, key)` first that adds up one thing over several rows. The share's one sum divided by the other, and not the average of every minute's share. Every third night the site restarts and is broken for a minute or two, and nobody needs waking for that. The three in ten and the eight were found by trying. Have me say what happens if each goes up, and if it goes down.

I'll see that night 11 rings too now, but 39 minutes late. That's luck. It gets looked after properly in the next step.

Ask before moving on: It's 6 minutes late, and in those 6 minutes people couldn't book. Is that worth it?

Listen for: Here it is, because what we get for it is no calls for nothing. If you can't even wait one minute, then you can't rely on waking a person. The program has to go back by itself.

**Step 3**

Say first: we've got the quick one. Now we need a slow one, and one for the door.

The slow one: look at the whole sixty minutes, more than five in a hundred, and at least 25 people. Night 11 goes from 39 minutes late to around 17.

The one for the door: `door` means opening the site from outside. It rings when it's been 0 for five minutes running. On night 17 that's after 4 minutes.

I should see: all four nights ring, around five times altogether, with around one for nothing.

Hints in order: on night 17, `failed` and `requests` are both 0. Nought divided by nought isn't bigger than anything, so the first two will never ring. Why shouldn't the one for the door ring the first time? In those two minutes of restarting, it doesn't open either.

Ask before moving on: Could the slow one be set to one per cent?

Listen for: It'd ring more. There's always the odd failure, and there's the restart every third night. First ask, if one per cent of people can't book all night, what could you do once you're up? If there isn't anything, look at it in the morning.

And what if the one that knocks on the door breaks? Somebody has to keep an eye on that too. The simplest is one that rings at the same time every day, in daylight. If it doesn't ring, go and see.

**Step 4**

Say first: we write those three in another way and hand them to a real tool. What matters is the sentence at the end.

There are two files to make. `rules.yml`:

```yaml
groups:
  - name: courts
    rules:
      - alert: CourtsBookingFailing
        expr: |
          sum(rate(courts_requests_total{route="POST /book",result="busy"}[10m]))
            / sum(rate(courts_requests_total{route="POST /book"}[10m])) > 0.3
          and sum(increase(courts_requests_total{route="POST /book",result="busy"}[10m])) >= 8
        labels:
          wake: "yes"
        annotations:
          say: More than three in ten couldn't book in the last ten minutes. First see whether the database connections are all taken, then what was changed tonight.
      - alert: CourtsNotAnswering
        expr: up{job="courts"} == 0
        for: 5m
        labels:
          wake: "yes"
        annotations:
          say: The site hasn't answered the door for five minutes. First open it on your own phone.
```

`for: 5m` means that it only counts when it's been like that for five minutes running.

Have me write the first test in `rules.test.yml` myself, and help me with the layout:

```yaml
rule_files: [rules.yml]
evaluation_interval: 1m
tests:
  # Four people a minute, and from minute thirty half of them fail
  - interval: 1m
    input_series:
      - series: 'courts_requests_total{job="courts",route="POST /book",result="ok"}'
        values: '0+4x30 122+2x30'
      - series: 'courts_requests_total{job="courts",route="POST /book",result="busy"}'
        values: '0x30 2+2x30'
    alert_rule_test:
      - eval_time: 30m
        alertname: CourtsBookingFailing
        exp_alerts: []
      - eval_time: 45m
        alertname: CourtsBookingFailing
        exp_alerts:
          - exp_labels: { wake: "yes" }
            exp_annotations: { say: "More than three in ten couldn't book in the last ten minutes. First see whether the database connections are all taken, then what was changed tonight." }
  # Two minutes of restarting, no call. No answer at all, a call in the fifth minute
  - interval: 1m
    input_series:
      - series: 'up{job="courts"}'
        values: '1x10 0x1 1x10 0x20'
    alert_rule_test:
      - eval_time: 12m
        alertname: CourtsNotAnswering
        exp_alerts: []
      - eval_time: 30m
        alertname: CourtsNotAnswering
        exp_alerts:
          - exp_labels: { wake: "yes", job: courts }
            exp_annotations: { say: "The site hasn't answered the door for five minutes. First open it on your own phone." }
```

`0+4x30` starts at 0 and adds 4 each time, 30 times. `0x30` is 0, and 30 more times 0.

Run it: `docker run --rm -v "$PWD:/work:ro" -w /work --entrypoint promtool prom/prometheus:v3.17.0 test rules rules.test.yml`, and it says `SUCCESS`. Change `for: 5m` to `1m` and run it again. It goes red, and says it rang at minute 12 when it shouldn't have. Change it back when you've seen it.

Hints in order: YAML goes by how far things are indented. One space out and it can't read it, so run `check rules rules.yml` first. If a test's red, see first whether it's the rule that's wrong or what you expected. For it to really get to a phone, you'd still have to connect Alertmanager or some other service. That isn't done here.

Have me read the message aloud and imagine it's three in the morning: what's happened, and where do I look first? If it says “CPU anomaly detected”, have me write it again.

For Priti, something like: “The one for the processor's gone. It rang at two every night along with the backup. There are three now, and they all look at customers: more than three in ten can't book for ten minutes, more than five in a hundred can't book over a whole hour, and the site won't open for five minutes. I played last month's thirty nights again. It rang 5 times, 4 of them real and 1 for nothing, and the slowest was 17 minutes late. Only the first one and the one for the door are in Prometheus so far. The slow one isn't written there yet, and nothing's connected to a phone. Let's look at it together in two weeks, and change whatever rang for nothing.”

Ask before moving on: The tests are all green. Does that mean that if something happens tonight, it's sure to wake Priti?

Listen for: No. It only says that this rule's written right. Between the rule and the pillow there's a fair bit more: whether anybody's reading the numbers, whether the service that sends messages is working, whether the phone's on silent. It really has to ring once, all the way through.

### Quick check answers (for the AI only)

1. No. There's time to look at it in the morning. Put it on the list.
2. If it's only this one, no. If several come one after another and none of them works, then yes.
3. No. Maybe nobody could get in at all, or maybe nobody was measuring.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `rule.mjs`:

```js
const sum = (rows, key) => rows.reduce((n, row) => n + row[key], 0);

export function wake(last) {
  const ten = last.slice(-10);
  const fast = sum(ten, 'failed') >= 8 && sum(ten, 'failed') / sum(ten, 'requests') > 0.3;
  const slow = sum(last, 'failed') >= 25 && sum(last, 'failed') / sum(last, 'requests') > 0.05;
  const shut = last.slice(-5).every((row) => row.door === 0);
  return fast || slow || shut;
}
```

### Common mistakes (for the AI only)

- Averaging every minute's share of failures. A minute with two people then counts for as much as one with forty.
- Only adding the time and not how many people, and it still rings all night.
- Setting the number very high so there's nothing for nothing, and then it doesn't ring for the real ones either.
- Writing a time into the rule, “from two to half past doesn't count”. The backup moves, and it starts ringing again.
- A message that's only numbers, and doesn't say where to look first.

### Explain it back

1. Tell Priti: the processor's ninety per cent busy. That sounds serious, so why doesn't it wake you?
2. What makes an alert worth waking someone up for?

For the AI only: It's busy because of the backup. Customers can book all the same, and there'd be nothing for you to do. Of the four times last month when something really was wrong, it wasn't busy at all in three of them. What should wake you is customers not being able to book. For the second: users are affected right now, a person has to act, and it can't wait until morning. So I alert on failed or slow requests, not on CPU. I require it to last a few minutes and to involve a minimum number of users, and the message says what's wrong and where to look first. Everything else can be a ticket.

### Next

The bell's rung and somebody's up. What comes first in the first half hour, and who does it? In the next topic you act it out.
