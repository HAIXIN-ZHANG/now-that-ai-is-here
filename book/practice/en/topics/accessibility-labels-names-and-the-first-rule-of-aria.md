---
name: Labels, names and the first rule of ARIA
line: The screen reader got this far and said one word. “Button.”
need: Write forms and buttons
time: 30 min
out: A page where everything can say its own name
checked: 2026-12-25
---
## Explanation

You’re on the phone, teaching Mum to use the new remote.

“Press the round one.”

“They’re all round.”

### All she can do is listen

People who use a screen reader have that phone call every day. The software reads out the things on the page one by one. They listen, then decide which to press.

It reads out two things, what this is called and what it is. “Mute, button.” The first is the name. The second is the role.

Make a new empty folder, save this in it as `remote.html` and open it in a browser.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Remote</title>
<style>
  button { width: 64px; height: 64px; border-radius: 32px; font-size: 20px; }
</style>
<button>Mute</button>
<button><svg width="24" height="24" aria-hidden="true">
  <path d="M4 12h16M12 4v16" stroke="black" stroke-width="3"/>
</svg></button>
<button title="Channel down">▼</button>
<p>Channel <input></p>
</html>
```

Right-click the first button and choose Inspect. Among the tabs on the right there’s one called Accessibility. Look for Name and Role under Computed Properties. It says “Mute” and `button`. You could explain that one over the phone.

Now the second, the one with a plus on it. Its Name is empty. All that reaches the other end of the line is “button”.

### Where names come from

Most of the time you needn’t do a thing. A button is called whatever’s written on it.

The ones that go wrong are usually the ones with only a picture. A plus on a remote, one look and you know it’s for louder. The software can’t make anything of a drawing. It knows there’s a button there and that’s all.

The third does have writing, a `▼`, so its name is “▼”. There’s a perfectly good `title` on it, “Channel down”. But when a button has text, the text gets used first and the `title` is just an extra note. How a triangle is read aloud depends on the software. It won’t come out as channel down.

As for the fourth, it plainly says “Channel” in front of the box. They look like neighbours, but the software doesn’t know they’ve met. The word was only passing by. You need a line between the two.

```html
<label for="find">Channel</label> <input id="find">
```

What goes in `for` is the `id` of that box. Swap it in, refresh, look at Name again. There it is. You get something else for free. Click on the word “Channel” and the cursor jumps into the box, which people with large thumbs appreciate.

### Words first, then the rest

The best way to name the plus is to write “Volume up” on the button. People who can see it don’t have to guess any more either.

If there truly isn’t room, use `aria-label`, which is written for whoever’s listening.

```html
<button aria-label="Volume up">
```

Say what pressing it does, not what it looks like. “Plus” is no help. Plus what?

Don’t go sticking one on everything, though. The button that already says “Mute” could have `aria-label="Mute"` put on it and nothing bad would happen today. Next year somebody changes the word to “Sound off” and forgets there’s another label nobody can see. The other end of the line still gets the old name.

### A note doesn’t turn it into a button

Attributes that start with `aria-`, together with `role`, are known as ARIA. All of them are notes, and they’re written for the screen reader.

A note says things. It doesn’t do things. Stick one on a block of wood, “this is the mute button”, and Mum hears that over the phone and happily presses it, and the television goes on blaring. Without the note she’d at least have known there was no button there.

So the first rule of ARIA is about not using it yet. If HTML has a button ready made, use that. Something that was born a button needs no note, and when you press it, something happens.

### Make the phone call yourself

Going through Inspect one thing at a time is thorough, and slow. There’s a cruder way. Turn the screen round, have someone read you the Name and Role of each thing, and you say which to press.

Your phone has a screen reader in it already. On an iPhone it’s VoiceOver. Look up how to turn it off before you turn it on, because all the tapping gestures change.

When you’ve heard “button, button, button”, you’ll know which ones need a name.

## Topic · Labels, names and the first rule of ARIA

### Before we start

Have you ever tried the screen reader on your phone? It's VoiceOver on an iPhone and usually TalkBack on Android.

### Starting code

Have me make a new folder called a11y-names, open it in VS Code and copy this into index.html exactly as it is. Tell me only that it all looks clear, but for five things a program can't say what they're called, or says it wrong.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
  </head>
  <body>
    <h1>Course enrolment</h1>
    <input placeholder="Search courses">
    <button>🔍</button>
    <h2>English</h2>
    <p>Sunday 10:00 <a href="#english">Click here</a></p>
    <h2>Maths</h2>
    <p>Saturday 14:00 <a href="#maths">Click here</a></p>
    <div role="button">Enrol</div>
    <button aria-label="Close">Cancel enrolment</button>
  </body>
</html>
```

### Quick checks

1. (Step 1) A button says “Save” and also has title="Save your work". What's its name?
2. (Step 2) A label element, the text on a button and aria-label. Which do you try first?
3. (Step 3) Does role="button" let you press a div from the keyboard?

### Goals

- Use Inspect to see what each thing is called and what it is.
- Use the right tag first, and ARIA only when nothing else fits.

### Leave out

The full set of ARIA roles, the details of live announcements and professional screen reader testing.

### References

<https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/>
<https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/>
<https://www.w3.org/TR/using-aria/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Go through the page with Accessibility in Inspect and write down each name and role | All six things you can use are checked and the five with a problem are found |
| 2 | Fix the search box, the search button and the two Click here links | Read aloud on its own, each name makes sense |
| 3 | Fix the last two and state the first rule of ARIA | Both names match the words on the screen, both work from the keyboard, and no unnecessary role or aria-label is left on the page |

### Tutor notes and answer key (for the AI only)

**Step 1**

Someone who can't see the screen hears what a thing is called and what it is, such as “Enrol, button”. The first is the name and the second is the role. A name usually comes from the text inside or from a matching label, with nothing extra to write. Right-click, Inspect, then Accessibility on the right, and look at Name and Role under Computed Properties. The six are the search box, the magnifying glass, two links, Enrol and Cancel enrolment. For each, ask whether I'd know what it does from the name alone.

The search box has no label. The magnifying glass is named after a picture. Both links are called Click here, which counts as two. Of the last two buttons, one is a fake and one has a name that differs from its words. Once I've found four kinds, move on. The rest comes up in the next two steps.

Ask before moving on: Both links do have names. Why are they still a problem?

Listen for: They share one name. A screen reader can list just the links, and what you'd hear is the same words over and over.

**Step 2**

See first whether visible words can go on the page. They help everybody. After that, use a label for an input. Keep aria-label for a picture with really no room for words. Try `<label for="search">Search courses</label>` with a matching id. The button can say Search, or keep the picture and take `aria-label="Search"`. A link says where it goes, such as “About the English course”.

Ask before moving on: With the placeholder there, Name isn't empty. Why add a label?

Listen for: The browser uses the placeholder for want of anything better, but it disappears as soon as someone types, and it's often too pale to read.

**Step 3**

ARIA is a set of extra notes. It tells a screen reader what something is and gives it no abilities. The first rule is to use a native HTML element when one does the job. Wrong ARIA is worse than none, because the listener believes it. Ask which tag should replace `<div role="button">`. For the other one, compare what I see with what I hear. Remove aria-label and the button names itself. An aria-label on a p or a div mostly isn't read at all. An automatic checker can tell whether there's a name, not whether it's right.

Ask before moving on: Someone controls the computer by voice and says “Click Cancel enrolment”. Would the original button respond?

Listen for: Probably not. The software goes by the name, and that was Close. What you see and what you hear should match.

### Quick check answers (for the AI only)

1. “Save”. The text on a button is used first, and the title is only an extra note.
2. The words people can see, which means the text on the button and the label element. aria-label comes last, for when there's no room for words.
3. No. It only changes what the div is called. You'd have to write the focus and the keys yourself, so use a real button.

### Explain it back

How do you give a name to a button that's only a picture? What's the first rule of ARIA?

For the AI only: Add words if possible. If there's no room, use aria-label and say what it does, not what it looks like. If a native HTML element already does the job, use it instead of adding ARIA.

### Next

Contrast, and not relying on colour alone
