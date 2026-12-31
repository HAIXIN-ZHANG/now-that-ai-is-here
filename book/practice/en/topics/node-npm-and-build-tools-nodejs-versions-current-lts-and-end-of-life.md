---
name: Node.js versions: Current, LTS and end of life
line: The download page has a long row of versions. Which one do you click?
need: Node.js installed on your computer
time: 20 min
out: A decision, with a reason, on which version each of three projects should use
checked: 2026-12-25
---
## Explanation

The man who mends watches in the arcade has put a note in his window. “Open until the end of April. After that I’ll be growing tomatoes.”

On the first of May your watch is still going. Tick, tick, nothing’s happened. It’s only that from today, if it starts losing time, nobody’s going to take the back off for you.

### See which one you’re wearing

Type this in the terminal:

```text
$ node -v
v24.14.1
$ node -p process.release.lts
Krypton
```

The 24 at the front is the major version. The two numbers after it say how often this particular watch has been worked on. The second command asks for its nickname. If it has one, it’s already in long-term support, or LTS. One that hasn’t got there yet prints `undefined`.

The nicknames are chemical elements in alphabetical order. 20 is Iron, 22 is Jod, 24 is Krypton. Some documents only use the nickname, so it helps to know they’re talking about a version.

### The life of a watch

Take 22. These dates are copied from the official schedule, as it stood in December 2026:

| Date | What happened |
|---|---|
| 24 April 2024 | Goes in the window, as Current. Plenty of new features, and still being adjusted. |
| 29 October 2024 | Becomes LTS. New things still arrive, the safe ones first. |
| 21 October 2025 | Goes into Maintenance. Only the faults that matter, but it’s still being mended. |
| 30 April 2027 | The mending stops. This is End-of-Life, or EOL. |

That’s about three years from one end to the other. One major version follows another, so there are always a few on the bench at once, and the old ones get put down one by one.

From 27 the arrangement changes a little. There’ll be one major version a year, and before it goes in the window it spends half a year called Alpha, for people who want to try it early. So when you see the biggest number on the site, check whether it has `alpha` after it.

These dates can move, and tables go out of date. When you’ve got a real decision to make, look at the official schedule and don’t take anybody’s word for it.

### The trouble is that nothing happens

On the day support ends there’s no pop-up and no red text. The program runs on, every line of it.

What’s different is what comes later. One day somebody finds a security hole. The versions still being looked after get a new release with it patched. Where the patch went is there for everybody to see, including people who mean no good. Yours doesn’t get one, so the hole stays open, and now there’s a sign beside it.

So count backwards. 22 stops on 30 April 2027. Starting from 30 December 2026, how long is that? Save this as `left.mjs` and run it:

```js
const today = new Date('2026-12-30');
const end = new Date('2027-04-30');
const day = 24 * 60 * 60 * 1000;
console.log((end - today) / day + ' days');
```

It prints:

```text
121 days
```

It sounds like plenty. There are summer holidays in there, and packages that have to change along with it, and tests to run again, and you need to choose a day when you can go back if it all goes wrong. If it only comes to mind in April, he’s already wrapping up his screwdrivers.

### Choosing at the counter

First ask where this watch is going to be worn.

If customers look at it every day, choose one that’s being mended now and will be for a good while yet. That means one of the newer LTS versions. If it’s only worn around your own house, try whatever you fancy. If it breaks, you’re the only one who’ll know.

Somebody may also have done some of the choosing for you. A tool you want to use says how new a Node.js it needs, for example `>=22.12.0`, meaning 22.12.0 or anything newer. You get to choose from what’s left after that.

### Things people say that sound right

| Somebody says | Think about it |
|---|---|
| “It’s running fine, leave it alone.” | It is running. The question is when people stop mending it. |
| “Is it a big job to go from 24.14 to 24.24?” | It’s the same watch, mostly with holes patched and faults fixed. Run the tests once. It’s usually quick. |
| “Only the even ones are stable.” | Up to 26, only even ones become LTS. From 27, every one does. |
| “I remember what the newest one is.” | What you remember goes out of date. Open the official page. |

## Topic · Node.js versions: Current, LTS and end of life

### Before we start

1. Run `node -v`. What does it say? Why did you install that one?

### Starting code

There's no code to write. Versions change every year, so **look up every status and date on the official page, never from memory**.

Three projects:

| Project | Uses now | Situation |
|---|---|---|
| Sign-up site | Node.js 20 | People sign up every day. It's been live for two years |
| Teachers' admin pages | Node.js 24 | Just started, goes live in three months |
| Weekend experiment | The newest LTS on the site, or a new version you want to try | Only you use it |

### Quick checks

1. (Step 1) A version has gone from LTS into Maintenance. If a security hole turns up in it, does it still get mended?
2. (Step 2) A version reached its end of life in April. In June somebody finds a hole that's in every version. Who gets the patch?
3. (Step 3) How do you find out how new a Node.js a tool needs?

### Goals

- Read a version's current status from the official page.
- Choose a version for a project that's really going live, and give a reason.

### Leave out

Having several versions on one computer, which is the next topic.

### References

<https://nodejs.org/en/about/previous-releases>
<https://github.com/nodejs/Release#release-schedule>
<https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the official versions page, find the version on your computer and write down its status. Then find its end-of-life date in the schedule | Three things written down: version, status, and the day support ends |
| 2 | Make a decision for each of the three projects: leave it, plan an upgrade, or upgrade now | All three have a decision and a one-sentence reason, with dates copied from the official pages |
| 3 | Run `npm view vite engines`, work out what it means, then decide whether each project's version can use it | You can explain something written like `^20.19.0 \|\| >=22.12.0`, and each project has a yes or a no |

### Tutor notes and answer key (for the AI only)

**Step 1**

The number at the front is the major version. Each one has a life: just out, looked after, no longer looked after. Alpha comes first, isn't finished, and is only for trying. Current has just come out properly and has lots that's new. LTS is supported for a long time and keeps getting security fixes. End-of-Life (EOL) means nobody mends it any more. For anything people really use, choose LTS.

If I'm stuck: in `v24.14.1` the major version is 24. Find that row in the table. Look at the status column, where anything marked LTS is still being fixed. The day it ends is in the schedule on nodejs/Release, in the End-of-life column. Active LTS and Maintenance LTS there are both still being fixed.

Ask before moving on: The download page has LTS, and sometimes Current or Alpha as well. Which do you click at work?

Listen for: LTS. Current and Alpha are for people who want to try new things early. There isn't always a Current. A new major version comes out around April, spends half a year as Current and becomes LTS in October.

**Step 2**

The day support ends, the program still runs. The change is that nobody patches security holes found after that. An upgrade takes time to test, so plan it before the date, not from the date.

If I'm stuck: look up when 20 ends, and whether that's already gone by. Versions past their date are further down the same page, in the End-of-Life Releases table. Will 24 still be supported three months from now? If the experiment breaks, who's affected?

Ask before moving on: If the sign-up site is past the date, would you swap it over tonight?

Listen for: No. Change it on your own computer first, run the tests, then pick a time when you can go back. But put it near the top of the list.

The official arrangement changes from 27: one major version a year, and every one becomes LTS. "Only the even ones are LTS" is true only up to 26.

**Step 3**

A tool says how new a Node.js it needs, under `engines`. `||` is "or". `>=22.12.0` is "this one or newer". `^20.19.0` is "within 20, from 20.19.0 up".

If I'm stuck: read it aloud one part at a time. Would 20.10.0 do? Which part does 24 fall into?

Ask before moving on: What do you see if the version isn't new enough?

Listen for: Perhaps a warning when you install, perhaps a syntax error you can't make sense of when you run it. So when an error looks strange, check `node -v` first.

**Watch for**

An AI saying from memory what the newest LTS is. Ask it for the link to the official page and check the date yourself. Choosing Current or Alpha for a live project in order to have the newest. Saying "it's running fine, leave it alone" about a version past its end of life.

### Quick check answers (for the AI only)

1. Yes, until its end of life. Only the faults that matter are mended by then, so it's time to choose a day for moving.
2. Only the versions that are still being looked after. The old one runs on as if nothing had happened, with the hole still in it.
3. Look at its `engines`, for example with `npm view vite engines`.

### Explain it back

1. The boss asks, "The site isn't broken. Why spend time upgrading Node.js?" What do you say?
2. Which Node.js version would you pick for a production app, and why?

For the AI only: It isn't broken today. After support ends, when someone finds a hole nobody patches it for us. Better to spend a few days testing and change it before something happens. An LTS version that's still supported, because it keeps getting security fixes. I check the end-of-life date in the official schedule and plan the upgrade before it.

### Next

Different Node versions for different projects
