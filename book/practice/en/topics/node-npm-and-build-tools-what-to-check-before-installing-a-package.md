---
name: What to check before installing a package
line: One line and it’s installed. You’ve also just let a stranger in.
need: Having installed a package, and reading a version number
time: 30 min
out: A checklist for before you install, and two decisions not to
checked: 2026-12-25
---
## Explanation

There’s a couch on the verge. Dark green, still looks pretty good. Somebody’s taped a note to the arm. “Free, please take.”

You stand there and you’ve already put it under the window. Don’t ring a friend with a ute yet. Lift up the cushions and have a look.

### Have you already got one at home?

You want a page to say “3 days ago”. Search for it and the first result has you installing a package for dates.

Hang on. JavaScript comes with something that does nothing but talk like that. Save this as `ago.mjs` and run it:

```js
const ago = new Intl.RelativeTimeFormat('en-AU', {
  numeric: 'auto',
});

console.log(ago.format(-3, 'day'));
console.log(ago.format(-1, 'day'));
console.log(ago.format(2, 'week'));
```

It prints:

```text
3 days ago
yesterday
in 2 weeks
```

It even knows “yesterday”. There’s been a couch at home the whole time. It just had washing on it.

Browsers and Node.js have been coming with more and more in the box these last few years, and old tutorials don’t know that. Before installing anything, search for what you want to do with the letters MDN added, or ask an AI straight out, “Can I do this with what’s built in, no packages?”

That doesn’t mean never install anything. Some jobs look small and turn out to be full of holes when you write them yourself, and it’s worth getting somebody in. Find out who they are before you do.

### You carry one, five come in

There’s often something else attached to the bottom of a couch. Packages are like that. They need packages too, and those need others.

Write down what each thing needs, follow it all the way along, and see how many end up coming through the door. Save this as `carry.mjs`:

```js
const needs = {
  couch: ['cushions', 'legs'],
  cushions: ['feathers'],
  legs: ['screws'],
};

function carry(name, home = new Set()) {
  home.add(name);
  for (const next of needs[name] ?? []) {
    if (!home.has(next)) carry(next, home);
  }
  return home;
}

console.log([...carry('couch')].join(' '));
```

It prints:

```text
couch cushions feathers legs screws
```

You said one thing and five came in. You’ve never met whoever did the feathers, but as of today they live with you, and if anything goes wrong it’s your problem too.

That’s what `npm install` does. Its list is on the internet and it’s a lot longer, and some packages bring in dozens. You can ask before you lift it. `npm view` and a name looks without installing, and `deps` in there is how many things it needs directly.

### Lift the cushions

| Where to look | What you want to know |
|---|---|
| The note taped to it | Is the name letter for letter the same as in the official documentation? One letter out and it may belong to somebody else. |
| Whether it says `DEPRECATED` | The author’s telling you not to use it any more, and often what to use instead. |
| The issues in its repository | People ask questions. Does anyone answer? When was the last time? |
| `deps` | Are you carrying in a whole suite for the sake of one small cushion? |
| The licence | If there isn’t one, the rule is you can’t just use it. At work, ask first. |

Take particular care over the name. Now and then an AI will tell you, with great confidence, a package name that sounds just right and belongs to nothing at all. Worse, there are people who guess what it’ll get wrong and register that name first. So copy names from the official documentation, not out of a chat.

### Leaving it there is a decision too

You’ve been through the cushions and there’s a leg missing. You leave it on the verge and walk home with nothing in your arms, and you’re no worse off.

Later, when somebody asks “why aren’t we using that package here?”, you’ll have an answer. What’s built in is enough, or nobody’s replied there in three years, or it brought forty things with it for the sake of one line of text. Put it in the commit message, one sentence will do. It saves somebody carrying it back in next month.

## Topic · What to check before installing a package

### Before we start

1. An AI or a tutorial tells you to install a package. Do you look at anything first?

### Starting code

It needs the internet, but **you don't install a single package**. You only look things up. The sign-up system has three jobs to do:

1. Every sign-up needs a code that doesn't repeat.
2. Show a date as "Wednesday 3 February".
3. Read an Excel sheet a teacher has sent.

### Quick checks

1. (Step 1) You want to show 1234.5 as `$1,234.50`. What do you look for first?
2. (Step 2) It has a huge number of downloads. Is it safe to install?
3. (Step 3) An AI gives you a package name. It's there on npm, and it was first published last week. What do you do?

### Goals

- See whether what's built in is enough before deciding to install.
- Tell in a few minutes whether anybody's looking after a package.

### Leave out

Reading other people's source code, approval processes at work, and the legal details of licences.

### References

<https://docs.npmjs.com/cli/v11/commands/npm-view>
<https://docs.npmjs.com/threats-and-mitigations>
<https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts>
<https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID>
<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Do the first two jobs with a line or two of code each and no packages, and run them with `node` | It prints a code and "Wednesday 3 February". You can say when a package is worth it |
| 2 | The third job really does need one. Ask the AI for two names, look each up yourself with `npm view` and on the npm website, and fill in the checklist | Six things for each: what it does, last update, who looks after it, whether it's marked as deprecated, how many other packages it brings, and the licence. You've written which one you'd choose and why |
| 3 | Run `npm view left-pad deprecated` and `npm view course-signup-date-helper` and say what's going on with each. Then write three "stops" for before you install | You can tell "the author says don't use it" from "there's no such package". The three stops are in your own words |

### Tutor notes and answer key (for the AI only)

**Step 1**

Every package you install is one more piece of somebody else's code to upgrade and worry about. See what's built in first. `crypto.randomUUID()` for the code, `Intl.DateTimeFormat` for the date. Browsers and Node.js both have them.

If I'm stuck: have me say what I'd search for. The date needs to be told the language, `en-AU`, and which parts you want: `{ weekday: 'long', day: 'numeric', month: 'long' }`. Say which city the time is in: `timeZone: 'Australia/Perth'`.

An example to check with: `new Date('2027-02-03T10:00:00+08:00')` shows "Wednesday 3 February".

Ask before moving on: What's built in can do it. When is a package still worth it?

Listen for: For things that are common and easy to get wrong yourself, such as reading Excel files, complicated time zones or form validation.

**Step 2**

Give me two names, and say that you may be wrong or out of date, so I have to check. `npm view` shows the description, the licence, who maintains it, how many other packages it brings and how long ago it was published. Weekly downloads and the link to the repository are on its page on the npm website.

If I'm stuck: look for DEPRECATED first. Go to the repository and see whether anyone's dealt with issues lately. The number after `deps` is how many more it brings in.

Ask before moving on: It hasn't been updated for two years. Is that always bad?

Listen for: Not always. A small package that's finished can sit still. But if it deals with security or reads files, and nobody's fixing it, be careful.

**Step 3**

Have me run them first and then say what I see. We made up the second name. An AI will invent package names that sound very likely. The bigger worry is that somebody registers such a name first and puts something nasty in it. So being able to find it doesn't mean it's the one you wanted.

If I'm stuck: the first prints a sentence of advice from the author. The second is a 404. If one day the second can be found, that's even more reason not to install it.

The three stops could be: the name isn't the same as in the official documentation, stop. The author says not to use it, stop. It has to run a script to install and nobody can say why, stop.

Ask before moving on: You've installed a package and haven't used it yet. Can it do anything on your computer?

Listen for: It may be able to. Some packages come with a script that runs when they're installed. From npm 12 these are blocked by default until you approve them. Earlier versions just run them. So look before you install, not after.

**Watch for**

Installing a very large package for one small feature. Only looking at the number of stars. Installing because the AI said install. Ask it for a link to the official documentation and copy the name from there.

### Quick check answers (for the AI only)

1. Whether it's built in. `Intl.NumberFormat` does it, so there's nothing to install.
2. Not certain. Something nobody looks after any more can still be downloaded a lot. See when anyone last did anything to it, and whether it says `DEPRECATED`.
3. Don't install it yet. Somebody may have registered a name that AIs like to make up. Find the official documentation and copy the name from there.

### Explain it back

1. The first line of the code an AI gives you is `npm install something`. What do you do next?
2. What do you check before adding a new dependency?

For the AI only: See whether it's needed at all, check the name against the official documentation, see whether anyone maintains it and whether it's deprecated, and only then install. First I check if the platform already does it. Then I look at the exact name, maintenance, how many packages it brings in, and the licence.

### Next

Dependency conflicts and security warnings
