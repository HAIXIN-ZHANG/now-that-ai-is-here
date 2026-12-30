---
name: Get JSON you can rely on
line: For a person, one sentence extra does no harm. For a program, one character extra breaks it.
need: Know `JSON.parse`, functions and `try...catch`
time: 45 min
out: A function on the door that sorts five odd answers into usable and not usable
checked: 2026-12-30
---
## Explanation

You’ve got a few lines copied off photos of homework, and an AI picks out the name and the mark so they can go in the spreadsheet. You try it ten times and ten times it’s fine.

After the eleventh there’s a child in the spreadsheet with “eighty-five” in maths. The line for the average says NaN.

It didn’t get anything wrong. Eighty-five’s exactly what it said on that sheet. A person looking at it would see nothing odd.

### For people and for programs

People smooth things over as they read. One “Sure, here’s the result” too many, a bracket too few, a number written out in words, none of it bothers them. A program can’t smooth over anything. It needs the same thing every time.

JSON is a shape made for programs. It has pairs inside curly brackets, the name on the left and the value on the right, with text in double quotes. The trouble is that what a model gives you, however much it looks like JSON, is just a piece of text when it reaches you.

`JSON.parse` turns text into data. Here are three made-up answers. We read each one and add five marks.

```js
const replies = [
  '{"name":"Tim","score":85}',
  '{"name":"Tim","score":"eighty-five"}',
  '{"name":"Tim","sco',
];

for (const text of replies) {
  try {
    const data = JSON.parse(text);
    console.log('Read it. Plus five is', data.score + 5);
  } catch {
    console.log('Could not read it');
  }
}
```

It prints:

```text
Read it. Plus five is 90
Read it. Plus five is eighty-five5
Could not read it
```

The third one broke off halfway and can’t be read. `catch` catches it, and what comes after can still be dealt with. It’s broken for all to see, and that makes it the easy one.

The awkward one’s the second. It’s perfectly good JSON. It goes through without a sound, gets its five marks, and becomes “eighty-five5”. By the time anyone notices, reports have gone out.

### It’s readable, so now look inside

So there are two doors. The first one reads, and asks, is this JSON? The second one checks, and asks, is this what I wanted?

You have to write the second one yourself, because only you know what range a mark has to be in and which levels exist.

```js continues
function problemsIn(data) {
  const problems = [];
  if (typeof data?.name !== 'string' || data.name === '') problems.push('no name');
  if (typeof data?.score !== 'number') problems.push('mark is not a number');
  else if (data.score < 0 || data.score > 100) problems.push('mark is not between 0 and 100');
  return problems;
}

console.log(problemsIn({ name: 'Tim', score: 85 }));
console.log(problemsIn({ name: '', score: 'eighty-five' }));
console.log(problemsIn({ name: 'Tim', score: 850 }));
```

It prints:

```text
[]
[ 'no name', 'mark is not a number' ]
[ 'mark is not between 0 and 100' ]
```

What you get back is a list of problems, and an empty one means it can be used. That’s better than a plain yes or no. When you look through the records in a few days, you can see what was wrong. And if you want the model to write it again, you’ve got something to tell it.

When you see “eighty-five”, you’ll be tempted to turn it into 85 while you’re there. You can. Then make it a proper rule, written down. Which spellings does it know, what happens with those it doesn’t, and a few examples to test it. The worst thing is guessing on the quiet. “Seventy-odd”, is that 70, or 75, or 79?

### It likes to wrap its presents

One fault’s especially common. The JSON’s fine, but it’s wrapped in a code block, three backticks and `json` in front and three backticks behind. That looks nice in a chat. A program trips over the first backtick.

This wrapping’s the same every time, so it’s safe to take off. Take it off, then read.

Another sort has talk around it. “Sure, here’s your result”, then the JSON, and then all the best with your teaching. You could dig the middle out. But suppose it wrote an example first and the real one after that. Which one have you dug up? If it didn’t answer in the form you agreed on, count it as no answer and have it try again. That’s safer than digging holes in a conversation.

And if it broke off in mid-sentence, on no account finish it yourself. Only the model knows what the other half was, and it didn’t say.

### Not good enough, back it goes, once

When you send it back, send the list of problems along. “The mark isn’t a number. Please write a number from 0 to 100.” If all you say is “again, please”, you may well get the same again.

There has to be a limit to how often, and once is a good number. Each round means more waiting and more money. If it’s still no good the second time, that sheet was probably illegible to begin with, and asking ten more times won’t change that.

Then it goes to a person. Keep the original, the answer and the list of problems together, and the teacher needs ten seconds for it. Just don’t throw it away quietly. What you’d be throwing away is some child’s mark.

### Let it fill in a form

Writing “return only JSON” in the prompt works most of the time. That’s all it does, though, most of the time.

Several providers now offer something more, called **structured outputs**. You hand in a form first, called a schema, that says which boxes there are and what goes in each.

```json
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "score": { "type": "number" },
    "level": { "type": "string", "enum": ["great", "good", "needs practice"] }
  },
  "required": ["name", "score", "level"],
  "additionalProperties": false
}
```

While it writes, it’s held to these boxes. The level can only be one of those three, and “not too shabby” isn’t going to turn up. If you can use it, do. It’s a great deal more reliable than pleading in the prompt.

Keep both doors all the same. The Claude and OpenAI documentation, looked up on 30 December 2026, both name exceptions. It can refuse to answer. It can run into the length limit and break off halfway. So look at why it stopped before you read the answer. Not every requirement’s enforced either. Claude’s, for instance, doesn’t enforce how long a text is, and you have to check that yourself.

And there’s one thing nobody can enforce. The sheet said 58 and it put down 85. Right box, right type, right range, wrong mark. That’s where checking the shape comes to an end. You need a set of sheets whose answers you know to test it with, or a person who looks at one now and then.

## Topic · Get JSON you can rely on

### Before we start

1. Have you used `JSON.parse`? What happens if you give it something broken?
2. What does `node -v` print?

### Starting code

Have me make a new folder called safe-json, or another name if there is one already, open it in VS Code and create two files.

replies.mjs holds five fake answers written in advance, so no AI gets called:

```js
export const replies = [
  '{"type":"enrolment","people":2}',
  '```json\n{"type":"change","people":1}\n```',
  'Sure, here is the result: {"type":"refund"}',
  '{"type":"complaint","people":"three"}',
  '{"type":"enrolment","peo',
];
```

check.mjs:

```js
import { replies } from './replies.mjs';

for (const text of replies) {
  const data = JSON.parse(text);
  console.log('usable', data.type, data.people);
}
```

Run it with `node check.mjs`.

### Quick checks

1. (Step 2) `JSON.parse` didn't complain. Does that mean the data can be used?
2. (Step 3) The answer was cut off. Should you fill in the rest yourself?
3. (Step 5) If you use the official structured outputs, do you still need to check?

### Goals

- Check an answer before it goes into a program.
- Say what a program should do when the check fails.

### Leave out

Everything JSON Schema can do, libraries such as Zod and streamed JSON.

### References

<https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse>
<https://platform.claude.com/docs/en/build-with-claude/structured-outputs>
<https://developers.openai.com/api/docs/guides/structured-outputs>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run it once and see which answer it stops at. Then make it carry on when one can't be read | It gets through all five and prints “could not read” for those it can't |
| 2 | Write `check(data)`. The type has to be one of the four, and people a whole number above 0 | The first passes, the “complaint” one doesn't, and I can give both reasons |
| 3 | Deal with the one in a code block. The others that can't be read still don't pass | The second can now be used. The third and the last still don't pass |
| 4 | Decide what happens to those that fail. Ask again, once at most, and then hand it to a person | Tried with two fake second answers. One was rescued, the other went to a person |
| 5 | Read the official page on structured outputs, compare it with my own check and say what it covers and what it doesn't | I've written down two things it covers and two I still have to check myself |

### Tutor notes and answer key (for the AI only)

**Step 1**

To a program, what a model writes is only a piece of text. Whether it can be used as data has to be tried. Put the reading inside try...catch and make it a function that returns the data if it can be read and null if it can't. Hints: Start with `function read(text)`. In try, return `JSON.parse(text)`. In catch, return null, and outside print “could not read” when null comes back.

Ask before moving on: Why mustn't one bad answer stop the whole program?

Listen for: There are good ones after it, and other people's messages wouldn't be dealt with either.

**Step 2**

That it can be read only shows it's JSON. Nobody has looked at what's in it yet. Write the check so it lists the problems and returns an array. Empty means usable. Then the log shows why something failed. Hints: `const problems = []`. For the type, `['enrolment', 'change', 'refund', 'other'].includes(data.type)`. For people, `Number.isInteger(data.people) && data.people > 0`.

Ask before moving on: Could you simply turn `"people":"three"` into 3?

Listen for: Yes, but as a clear rule that's written down and tested. If it's guessed quietly and guessed wrong, nobody finds out.

**Step 3**

Models like to put JSON in a code block. It's common and always looks the same, so it can come off. Take off only this one fixed wrapping. Digging something that looks like JSON out of a longer text easily goes wrong. Hints: Three backticks at the start and three at the end. You can use `` text.replace(/^```(?:json)?\n/, '').replace(/\n```$/, '') ``, and explain to me first what each half removes. After that it goes to read.

Ask before moving on: There's clearly JSON in the third one. Why not take it?

Listen for: The number of people is missing, so even dug out it wouldn't pass. It didn't answer in the form agreed, so it counts as unanswered, and asking again is safer.

**Step 4**

When asking again, tell it what was wrong. That works better than putting the same question again. There has to be an upper limit, since each extra call costs money and time. Hints: Make a fake function `askAgain(problems)` that returns a prepared text. If it passes, use it, otherwise print “hand to a person”. Swap in a bad text and run it again.

Ask before moving on: Before it goes to a person, does the message need to be saved?

Listen for: Yes, with the original, the answer and the reason, or the person can't do anything with it.

**Step 5**

Some APIs let me hand in a shape first and it fills that in, which is called structured outputs. Use it where possible. It's much more reliable than asking in a prompt. It covers the shape, whether a field is there, whether it's a number, whether the type is on the list. It doesn't cover whether the content's right. Hints: Open one provider's official page. Find which requirements it supports and which it doesn't. Then find when you can still get something incomplete.

Ask before moving on: The shape's perfect but the type's wrong. Who notices?

Listen for: Test cases or a person. A check of the shape won't find it.

Quick checks: 1. No. Fields, types and ranges have to be checked too. 2. No, that would be guessing. Ask again. 3. Yes. It can refuse or run out of length halfway, and the content may be wrong.

Watch for putting check inside the try as well, so a mistake in my own code prints “could not read”, for checking only that people is there and not that it's a number, and for thinking “return only JSON” in the prompt is enough.

### Explain it back

What do a model's answer and something a user typed into a form have in common? And how do you handle bad JSON from a model?

For the AI only: Both come from outside and have to be checked before they go into a program. I parse it safely, check each field, ask once more with the reason, and then pass it to a person.

### Next

Collect test cases before changing a prompt
