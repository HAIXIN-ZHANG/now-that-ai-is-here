---
name: The first half hour: decide who’s leading, then go and look
line: A child’s missing. The first thing to do isn’t for everybody to run into the sea.
need: Know what a release, a switch and a database connection are. No code to write
time: 45 min
out: Half a page to stick on the edge of your screen, and the timelines of two practice runs
where: courts-incident
checked: 2026-12-31
---
## Explanation

Four in the afternoon, and on the beach a mother gets to her feet and calls out, Ollie!

Nobody answers.

Everybody around her gets up. Some run north, some run south, and three go into the water. Five minutes later the ones from the north run into the ones from the south. They all say no, and ask, has anybody looked over there?

Don’t know.

### One of them doesn’t run

Kirra, the lifesaver, climbs up on the tower and doesn’t come down again.

I’ll lead, she says. You two, north from here, as far as the rocks. You lot, south, as far as the kiosk. Come out of the water, and two of you stay. You stick with his mum, and don’t go anywhere. Found him or not, come back and tell me.

She doesn’t run a step herself. From up there she can see where there’s somebody, and where there isn’t yet.

When something goes wrong with a program, the more people come to help, the more you need one like that. They don’t go looking and they don’t change anything. They look after three things: how it’s going, who’s doing what, and what comes next. Anybody who wants to touch something tells them first. Otherwise one person’s putting the old version back while another’s adding connections, the numbers change, and nobody can say which of the two did it.

When there aren’t many of you, one person can do it on the side. Only it has to be said aloud. I’m leading now.

### Make it stop first

What matters is the child, and not working out why he wandered off.

It’s the same with a site. Get people booking again first. The reason can wait a bit. There are a few things you can do without knowing it: put back what’s just been changed, turn off the switch that’s just been turned on, and stop whichever part doesn’t matter for now.

To choose, look at the times first. When did the first one fail, and what was touched last before that? If three things have changed, start with the one that’s closest. Touch only one thing at a time, and after that wait a bit and see whether the numbers change.

Restart it, and quite often it’s fine for a few minutes and then it breaks again. In those few good minutes it’s very easy for everybody to go home.

### Every ten minutes, say something

The one next to his mum says something every little while. They’re at the rocks on the north side, nothing. The south’s still walking. The rescue boat’s gone out.

If they haven’t found him, they say that too.

Ten minutes with nobody saying anything are the hardest. People make up an ending of their own. What you say to people outside doesn’t have to be much. Four things: what’s happened, who’s affected, what we’re doing, and when you’ll hear from us again. If you don’t know why, say you don’t know yet. Don’t say “nearly fixed”. Nobody knows how long nearly is.

It’s better if the one who talks and the one who looks aren’t the same person. Look and answer messages at once, and you do neither of them well.

### Write down the time as you go

There’s a little whiteboard next to the tower. Kirra has somebody write everything on it, with the time in front.

16:02, two gone north. 16:06, out of the water. 16:09, kiosk says they saw a boy in a yellow hat.

At the time it’s a nuisance. Twenty minutes later she looks down, and knows which part’s been searched twice already, and where nobody’s been yet. When they write up the day tomorrow, that’s all they’ll have to go on.

### Found, and still wait a bit

At 16:20 the radio goes. Round the back of the kiosk, with somebody’s kelpie.

Kirra doesn’t come down from the tower straight away. She waits until the ones who went north have walked back, and counts heads. Everybody’s there. Then she comes down.

When the number’s back to nought, look at it a bit longer too before you say it’s fixed.

Why’s everyone wet? Ollie asks his mum.

## Topic · The first half hour: decide who’s leading, then go and look

### Before we start

1. Has there ever been something urgent where several of us started on it at once, and it got worse?
2. The last time my site had trouble, who was the first to know, and what was the first thing customers heard?
3. Have I got five or six minutes when nobody will interrupt me? The practice run's on a clock.

It's all on my own computer, and there's nothing to pay. The site that breaks isn't a real one, so it doesn't matter if I break it more.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. You're on duty today. Omar at the front desk, Priti in the duty chat and the boss will all say something while it's running.

First run `node -v`. It has to be 22.18 or later. `cd` to wherever you keep your practice folders and make a folder called `courts-incident`. If there's one already, look at what's in it first and don't overwrite it. Make a file called `incident.mjs` and save this in it exactly as it is. Don't read it yet, because the answer's in there:

```js
import { writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

// A practice run. One minute in here is ten seconds outside. FAST=1 runs quicker and is only for testing
const tick = process.env.FAST ? 60 : 10_000;
let minute = 0;
let photowall = true;
let connections = 4;
let down = 0;       // minutes it still has to be down
let calm = 0;       // minutes it stays all right after a restart
let failing = 45;   // out of every hundred people, how many cannot book
let hurt = 0;
let lead = '';
let writer = '';
let lastSaid = 0;
let firstSaid = 0;
let goodSince = 0;
let longest = 0;
const later = [];
const story = [];

const clock = (m = minute) => '14:' + String(12 + m).padStart(2, '0');
const tell = (text) => { story.push(clock() + '  ' + text); console.log(clock() + '  ' + text); };
const soon = (minutes, act) => later.push({ at: minute + minutes, act });

const things = {
  rollback() {
    tell('Starting to go back to 1.7');
    soon(2, () => { down = 2; tell('The site is down while the version changes. Nobody can open it'); });
    soon(5, () => tell('Back on 1.7 now'));
  },
  restart() {
    tell('Restarting the site');
    down = 1;
    calm = 6;
  },
  connections() {
    tell('Database connections go from ' + connections + ' to 40');
    connections = 40;
  },
  photowall() {
    tell('Photo wall on the front page: off');
    soon(1, () => { photowall = false; });
  },
};

const commands = {
  look() {
    const busy = photowall && !calm;
    console.log('  About 60 bookings a minute, ' + (down ? 'the site does not answer' : failing + '% get "try again later"') + ', first failure at 14:03');
    console.log('  Database: connections ' + (busy ? connections : 1) + '/' + connections + ', queuing ' + (busy ? 21 : 0) + (connections > 4 && photowall ? ', the database processor is at 100%' : ''));
    console.log('  Holding connections the longest: ' + (photowall ? 'GET /photowall, 2.8 seconds each, 70 a minute' : 'nothing special'));
  },
  changes() {
    console.log('  13:30  Released 1.8: a new line in the footer, a slightly bigger booking button');
    console.log('  14:02  A switch was turned on in the back office: photo wall on the front page');
    console.log('  14:05  Omar changed the price list: court 6 is $2 more on weekends');
  },
  lead(name) { if (!name) return console.log('  Put a name after lead'); lead = name; tell(lead + ' is leading this one. Before you touch anything, tell ' + lead); },
  writer(name) { if (!name) return console.log('  Put a name after writer'); writer = name; tell(writer + ' does the talking to people outside, every so often'); },
  say(text) {
    if (!text) return console.log('  Put what you want to say after say');
    tell('Said outside: ' + text);
    longest = Math.max(longest, minute - lastSaid);
    lastSaid = minute;
    firstSaid ||= minute || 1;
  },
  note(text) { tell('Note: ' + text); },
  do(what) {
    if (!Object.hasOwn(things, what)) return console.log('  You can do: ' + Object.keys(things).join(', '));
    things[what]();
  },
  help() { console.log('  look: the numbers   changes: what changed today   lead NAME   writer NAME   say WORDS: tell people outside   note WORDS   do ' + Object.keys(things).join('/') + '   over: stop'); },
  over() { end(); },
};

function people() {
  if (minute === 0) tell('Omar: three people in a row have rung to say they can\'t book. It keeps saying "try again later"');
  if (minute === 3) tell('Boss: I hear the site\'s broken?');
  if (minute === 7 && !goodSince) {
    if (lead) tell('Priti: ' + lead + ', I\'d like to put the database connections up to 40. All right? (Priti won\'t touch it unless you say yes)');
    else { tell('Priti: I\'ll try putting the database connections up to 40'); if (connections === 4) things.connections(); }
  }
  if (minute === 10 && !goodSince) tell('Omar: there are six people standing at the desk. What do I tell them?');
  if (minute - lastSaid === 12 && !goodSince) tell('Boss: can anybody tell me how it\'s going?');
}

function world() {
  for (const one of later.filter((l) => l.at === minute)) one.act();
  if (down) { failing = 100; down -= 1; } else if (!photowall) failing = 0;
  else if (calm) { calm -= 1; failing = 5 + (6 - calm) * 5; } else failing = connections > 4 ? 70 : 45;
  hurt += Math.round(60 * failing / 100);
  if (failing === 0 && !goodSince) { goodSince = minute; tell('Failures are back to 0'); }
}

function end() {
  clearInterval(timer);
  longest = Math.max(longest, minute - lastSaid);
  const last = [
    minute + ' minutes altogether, ' + hurt + ' bookings failed',
    goodSince ? 'It stopped in minute ' + goodSince : 'It never stopped',
    firstSaid ? 'First word outside in minute ' + firstSaid + ', longest silence ' + longest + ' minutes' : 'Nobody outside was told anything',
    lead ? 'Leading: ' + lead : 'Nobody said they were leading',
  ];
  console.log('\n' + last.join('\n'));
  writeFileSync('timeline.md', '# Timeline\n\n' + story.map((l) => '- ' + l).join('\n') + '\n\n' + last.map((l) => '- ' + l).join('\n') + '\n');
  console.log('It\'s all in timeline.md');
  process.exit(0);
}

console.log('Type help to see the commands. One minute in here is ten seconds outside.\n');
people();
const timer = setInterval(() => {
  minute += 1;
  world();
  people();
  if (minute >= 40) end();
}, tick);
createInterface({ input: process.stdin }).on('line', (line) => {
  const [name, ...rest] = line.trim().split(' ');
  if (!name) return;
  if (Object.hasOwn(commands, name)) commands[name](rest.join(' ').trim());
  else console.log('  No such command. Type help');
});
```

Run `node incident.mjs`, and it starts. One minute in there is ten seconds outside, and it lasts forty minutes at most. Type `help` to see the commands, and `over` when you want to stop. Every run writes a `timeline.md`, and the new one writes over the old one, so rename any you want to keep.

### Quick checks

1. (Step 1) Three people are fixing a site at the same time. Each changes one thing, and the site's fine again. Do you know which one fixed it? Does it matter?
2. (Step 2) It's been fifteen minutes, and you still don't know why. Do you say anything to customers?
3. (Step 3) After a restart the site's been fine for three minutes. Can you say it's fixed?

### Goals

- In the first two minutes, say who's leading and who's talking to people outside.
- From “when did the first one fail” and “what's changed today”, choose what to try first, one thing at a time.
- When you don't know why, still write an honest sentence.

### Leave out

Finding the real cause, how to set up a duty roster, what to write afterwards (that's the next topic), and how to go back when a release goes wrong (that's in the topic about going back first).

### References

<https://sre.google/sre-book/managing-incidents/>
<https://sre.google/workbook/incident-response/>
<https://response.pagerduty.com/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Prepare nothing, and run it once. Rename `timeline.md` to `timeline-1.md` | You can say in which minute it stopped, how many bookings failed, and how long the longest silence was |
| 2 | Write half a page, `FIRST-30.md`: what to do in the first two minutes, in the first ten, and once it's stopped. For what you say outside, get a sentence ready with blanks in it | Stuck on the edge of your screen, you can read all of it. Every line's something you do, and not “stay calm” |
| 3 | Run it again, going by that half page, and rename it `timeline-2.md`. Put the two next to each other | The first word outside is within three minutes, there's no silence of ten minutes or more, and you only touched one thing at a time |
| 4 | Write two messages to finish off, one to the boss and one to Lou. Cross out whatever on the page you didn't use | The one to the boss has no technical words in it. The one to Lou says what still isn't clear |

### Clean-up

It costs nothing, and nothing's running. Keep `timeline-1.md` and `timeline-2.md`. You can use them in the next topic.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Don't say anything while it's running, and don't hint at commands. If I stop and ask, say “you're on duty now”.
- Talk about it only after each run. First have me say which moment was the worst.
- Don't tell me the answer beforehand: it's the photo wall on the front page, turned on at 14:02. Every time the front page opens, it holds a connection for nearly three seconds.
- By the second run I know the reason. Then it isn't about how quickly I find it, but about whether somebody's leading, whether somebody's talking, and whether only one thing's touched at a time.

**Step 1**

Say first: just one sentence. You're on duty today, and whatever happens is yours.

The commands are: `look` for the numbers, `changes` for what's been changed today, `do` followed by `rollback`, `restart`, `connections` or `photowall`, `say` to tell people outside, `lead` and `writer` with a name after them, and `note` to write something down.

Most likely we'll see:

- Going back a version first. While that's happening the site's down for two minutes and nobody can open it, and afterwards it's just as broken
- A restart. It's better for five or six minutes, and then slowly breaks again
- If nobody's leading, in minute 7 Priti puts the connections up to 40 without asking. The database can't cope, and failures go from 45% to 70%
- The boss asks as early as minute 3. If nobody answers, there's another message in minute 12

If it's a muddle, thirty or forty minutes and more than a thousand failed bookings are quite usual. Don't let me feel I've failed a test.

Ask before moving on: In those forty minutes, how many were you waiting, and how many were you guessing?

Listen for: There's no one right answer. Most likely I'll notice that I was quick to do things, and hadn't looked at when the first one failed before I did them.

**Step 2**

Say first: you're writing it for yourself at three in the morning, so it's short, and it's all things to do.

What it can look like:

```text
First two minutes
- Say it aloud: I'm leading. If we're short, I'm the one who talks too
- Say the first thing outside, using the blanks below
- Look at the numbers: how bad, and when was the first one

First ten minutes
- What changed today? Start with the one closest to the first
  failure. Turn off or go back first, don't fix
- One thing at a time. After it, wait two minutes and look
- Anybody who wants to touch something tells whoever's leading
- When ten minutes are up, say something, news or no news

Once it's stopped
- Watch for another ten minutes
- Say it's working: from when to when, and what isn't clear yet
- Save the timeline, and agree to write it up tomorrow

Blanks: Since ____, ____ can't ____. We're ____ now.
You'll hear from us again at ____.
```

Hints in order: “stay calm” and “find the cause as soon as possible” can go. Anything you can't write as something to do can go. If I'm on duty alone, leading and talking are both me, so write down every how many minutes I'll say something, and set a timer on my phone. Also write down who to ring when I can't find anybody.

Ask before moving on: Why does it say turn off or go back first, don't fix?

Listen for: Turning off and going back means being where we were yesterday, when it was all right, and you know in a few minutes. Fixing means writing something new, and what's written in a hurry is the likeliest to break something else.

**Step 3**

Say first: this time we're seeing whether that page is any good.

I should see: `look` says the first failure was at 14:03. In `changes`, the photo wall was turned on at 14:02, and the 13:30 release is half an hour away. `do photowall` first, and two minutes later failures are back to 0, with only one or two hundred bookings failed, or fewer. When somebody's leading, Priti asks first, and won't touch it without a yes.

If I type `over` as soon as the photo wall's off, ask me: how do you know it won't come back?

Hints in order: look at the two runs side by side. In which minute was the first word, how long was the longest silence, how many things were touched? We're comparing how it was done, and not which run was quicker.

Ask before moving on: If the switch from 14:02 wouldn't turn off, what would you try next?

Listen for: Going back from 1.8 would do, or stopping the front page for now. Some people will be affected either way, so first choose the one that affects fewer and can be undone. Leave adding connections till later. It sends more people into a place that already can't cope.

**Step 4**

For the boss, something like: “From 2:03 to 2:18 this afternoon about half of all people couldn't book, more than a hundred bookings. The new photo wall on the front page was holding the bookings up. It's been turned off, and everybody can book now. The photo wall stays off for the time being. Omar's ringing back the people who couldn't book, one by one. You'll have the reasons in writing by noon tomorrow.” Use the number from my own run, and say as well that the nine minutes before the first call came aren't counted in it.

For Lou, something like: “Photo wall turned on at 14:02, failures from 14:03. `GET /photowall` holds a connection for 2.8 seconds each time, 70 times a minute, and four connections won't go round. Turned off at 14:17, back to 0 at 14:18, watched until 14:28 and it hasn't come back. Not clear yet: why it takes 2.8 seconds, whether it was tried on the test site before it was turned on, and why customers rang first and the alert didn't. Timeline attached.”

Hints in order: “we apologise for any inconvenience” can go, and what happens next goes there instead. “Should be fixed” won't do. Write how long you've been watching.

Ask before moving on: In the one to the boss, do you say who turned it on?

Listen for: No. That a switch was turned on is enough. Put a name in, and next time the first person to know will think about whether to say so.

### Quick check answers (for the AI only)

1. No. The next time it breaks you won't know which one to do, and the two changes that weren't needed are still in there.
2. Yes. Say who's affected, that you're looking into it, and when you'll say something again. For the reason, say you don't know yet.
3. No. After a restart it's often only fine for a little while. You have to have watched past the point where it usually breaks, and be able to say why it's fine.

### Common mistakes (for the AI only)

- Going straight to the code, and not talking to anybody for ten minutes.
- Seeing that there was a release today and going back on it first, without looking at when the first one failed.
- Touching two things at once. It's fine again, and nobody knows which one it was.
- Saying it's fixed as soon as the number's back to nought, and five minutes later saying sorry.
- The one who's leading goes off to look for themselves, and nobody knows how it's going.

### Explain it back

1. Tell the boss: while it was broken, why did you spend ten minutes writing messages and not fixing it?
2. You're on call and bookings start failing. What do you do in the first ten minutes?

For the AI only: When nobody says anything, Omar doesn't know what to tell customers, Priti goes and tries something, and three people each change their own thing. Those two sentences take a minute. What you get for it is that everybody only touches one thing, and knows afterwards whether it helped. For the second: I say that I'm leading, and I send a short update: what's broken, who's affected, and when I'll write again. Then I check when the first failure happened and what changed just before it. I undo the closest change first, one thing at a time, and watch the numbers. Finding the root cause can wait until people can book again.

### Next

It's stopped, and there's a timeline. How do you write it up tomorrow, so that next time's different, without it turning into whose fault it was?
