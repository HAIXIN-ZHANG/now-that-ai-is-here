---
name: Take a review and answer the comments
line: Five comments under your code. Don’t be sad just yet.
need: Have opened a pull request
time: 30 min
out: Five comments, each with a clear answer
checked: 2026-12-25
---
## Explanation

Your partner’s mother is coming to dinner for the first time. You’ve made beef and tomato stew. It’s been on for three hours.

She tries a spoonful and says five things.

“The beef isn’t cooked. It’s still hard in the middle.” “Did you peel the tomatoes?” “We usually put a bit of dried mandarin peel in.” “I wonder if a smaller bowl would look nicer.” “You know, you could learn to cook Cantonese.”

You’re standing there with the ladle and you’ve heard one thing. It’s bad.

### Five things, not one

Wait for your face to cool down and go through them one at a time. They turn out to have very little in common.

The beef has to go back on right now, whatever your feelings are. Nobody can eat it. The tomatoes, perhaps she’d simply like to know. The mandarin peel is how it’s done at her place, and it’s a good stew either way. The bowl is up to you. As for Cantonese cooking, that’s another matter, and a large one, and it won’t be settled tonight.

What colleagues write under your code comes as the same mixture. One comment after another, all in the same size of type, nothing like the same weight. Some people read right to the end before they touch anything, and just put a mark beside each. This one breaks something if I leave it. That one we can talk about. This one’s asking me.

When you’ve finished marking you’ll often find that only one of them is serious. The ones you were upset about were the others.

### “Done”

The stew goes back on. Twenty minutes later you bring it out again. “Done,” you say.

She looks at you, and at the pot, and picks up a fork. She’s still going to have to poke it herself.

That one word has handed the job back to her. Try “It’s had another twenty minutes. I cut the biggest piece open and it’s cooked through.” Now she can just eat.

With code it’s the same extra half-sentence. Say somebody has written under your function, “What happens if people is 0?”

You try it. Save this as `split.mjs` and run `node split.mjs`.

```js
function share(total, people) {
  return total / people;
}

console.log(share(90, 3));
console.log(share(90, 0));
```

It prints:

```text
30
Infinity
```

Infinitely many dollars each. That was a very polite way to raise a serious one. You change it.

```js
function share(total, people) {
  if (people < 1) return null;
  return total / people;
}

console.log(share(90, 3));
console.log(share(90, 0));
```

It prints:

```text
30
null
```

And you answer. “You get Infinity, thanks. It now returns null for fewer than 1, and the page says ‘Enter the number of people’. Tried it with 0 and 3.”

Whether you changed it, how, and how you tried it. Nobody has to open the code again and guess. And when someone comes digging in six months and wonders what that line is for, they’ll understand it too.

### They really are asking

“Did you peel the tomatoes?” With a guilty conscience, what you hear is “Why didn’t you peel the tomatoes?” And you rush to promise that next time you will.

All that happened is that she bit on something. Take it as a real question first. “No, I chopped them small. I thought peeling them would lose the flavour.” She nods, and that’s that. Or she says, ah, that’ll be why this bit’s curled up. You can still talk about it then.

Under your code, “Why is it written like this?” gets a straight answer first as well. If halfway through your answer you stop believing it yourself, it wasn’t only a question after all. And sometimes the answer is excellent but it lives in the comment. The next person to read the code won’t see it there, and will ask again. If it’s worth it, put the answer beside the code.

### Cantonese cooking

What if you don’t agree?

The least trouble is to say “yes, I will”, and then not. She’ll remember. She’ll ask. The most satisfying is to say “I think home cooking is fine”, and then the two of you can discuss what fine means.

Or you could ask first. Was there a dish you were thinking of?

Perhaps all she meant was that this one’s a bit rich and something steamed would be nice next time. Well, that’s easy. Next time it is, and now let’s eat. And if she really does have a whole theory, you won’t get through it standing at the stove, and dinner will go cold first. Make a pot of tea some other day and talk about just that. When it’s settled, write it down.

You’ll find Cantonese cooking under your code too. “I think this whole thing should be rewritten.” The answer is much like the one you gave her. Ask which part worries them, say why tonight it’s only stew, and agree on a day to sit down and talk.

## Topic · Take a review and answer the comments

### Before we start

Has anyone ever corrected something you wrote? What was your first reaction?

### Starting code

Nothing to run. I've submitted this function for cancelling an enrolment.

```js
function cancel(course, name) {
  const i = course.signed.indexOf(name);
  course.signed.splice(i, 1);
  console.log('cancel', name);
  return true;
}
```

My colleague Zhou has left five comments.

1. When the name isn't on the list, i is -1 and this removes the last person.
2. Could i have a clearer name?
3. Why do we print the name here?
4. I think the whole enrolment system should be rewritten with classes.
5. Small thing: this function could live in rules.js. Up to you.

### Quick checks

1. (Step 1) Which of the five has to be fixed before this can be merged?
2. (Step 2) You reply, "I've changed it so it looks for the name first." What's still missing?
3. (Step 3) You disagree with a comment. How do you answer?

### Goals

- Tell what has to change from what's open to discussion and what's a question for me.
- Answer so the other person knows what I did and why.

### Leave out

Reviewing other people's code, a team's review rules and dealing with difficult people.

### References

<https://google.github.io/eng-practices/review/developer/handling-comments.html>
<https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/incorporating-feedback-in-your-pull-request>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Change nothing yet and sort the five into must change, could change, asking me and needs a talk | All five are sorted, and I can say what goes wrong with the first |
| 2 | Fix the code, then answer comments 1, 2 and 3 | Nobody is removed when the name isn't found, and each reply says what changed or why |
| 3 | Answer 4 and 5, then have the AI reply once as Zhou | Where I disagree there's a reason, a next step and a calm tone, and Zhou knows what happens next |

### Tutor notes and answer key (for the AI only)

**Step 1**

The comments are about the code, not about me. A colleague who takes the time to read it is helping everyone avoid trouble. Read them all before changing anything, as a later one can affect an earlier one. If something's unclear, ask. Don't guess. Hint with which one describes something going wrong, which one is a question, and which one is far bigger than this change.

Expected: 1 must change. 2 could change, and it's small enough to do now. 3 is asking me. 4 needs a talk. 5 could change and is my decision.

Ask before moving on: Comment 3 asks why. Is Zhou only curious?

Listen for: Perhaps, and perhaps it's a warning that printing names leaves personal details in the logs. Answer it as a real question, then see whether it needs a change.

**Step 2**

A reply is for Zhou, and for whoever comes looking in six months. Say whether it changed, how, and how I checked. If it didn't change, say why. An explanation that exists only in a comment won't help the next reader of the code, so make the code clearer or put it there. If I'm stuck, return false and leave the list alone when the name isn't found, rename i to place or index, and admit that the print was left over from tracking down a problem and remove it.

Ask before moving on: If you'd only written “OK, changed”, what would Zhou have to go and look up?

Listen for: What changed, what happens when the name isn't there, and whether I tried it.

**Step 3**

Disagreeing is normal. Talk about reasons, not about who's right. Say what I understood, then my reason, then a next step such as a separate task, five minutes in person or a third opinion. This change is only about cancelling, so a full rewrite doesn't belong in it. For 4, start by asking what trouble Zhou wants to solve. I can agree with the direction and still leave it out this time. Number 5 is mine to decide, so decide and give a one-line reason. As Zhou, be friendly and follow up once with “So when would we do it?” Don't write my replies for me. I have to be able to give the reasons myself. Teams differ on who marks a comment as resolved, so have me ask before closing someone else's.

Ask before moving on: You've gone back and forth three times and you still don't agree. Now what?

Listen for: Stop typing. Talk in person or ring. Then write the conclusion under the comment so others can see it.

### Quick check answers (for the AI only)

1. Number 1. It takes the wrong person off the list. The others can be talked about or left to you.
2. How you tried it. Say what you ran and what you saw, so nobody has to do it again to be sure.
3. Say what you've understood, then your reason, then what happens next, such as a separate task or five minutes in person. Don't say yes and then leave it.

### Explain it back

Tell me about a time you disagreed with a code review comment. If it hasn't happened yet, use this example and say that it's an exercise.

For the AI only: What the other person said, what worried them, my reason and the limits of this change, and how it was settled and written down. A made-up experience doesn't count.

### Next

A project you've never seen: where to look first
