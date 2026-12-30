---
name: Pagination, filtering and sorting
line: You turn to page two, and the first person on it was on page one.
need: Having written a GET with Express, and taking conditions from after the question mark
time: 45 min
out: A list endpoint that’s quick, and doesn’t get mixed up when you turn the page
where: signup-api
checked: 2026-12-30
---
## Explanation

You’re scrolling through a very lively group chat on your phone. You go up and up until last night, and stop to look at somebody’s recipe. While you’re reading, six new messages come in, the screen jumps, and the recipe’s gone.

You didn’t move. The whole river flowed on a bit.

A list endpoint is a river too.

### Give it all at once, and one day it goes wrong

At the start there are only a dozen or so. `GET /recipes` sends off all of them, which is quick and no trouble.

A year later there are forty thousand. The phone takes in several MB and spends ages drawing them, and the user only looks at the top eight. The server has to carry every one of them out of the database, and everybody else is waiting while it does.

Nobody ever changed that line of code. It just slowly went from right to wrong.

So for an endpoint that gives lists, give out one stretch at a time from the very start.

### How many, and from where

The simplest way is to tell it how many to skip and how many to take:

```text
GET /recipes?limit=8&offset=16
```

Skip 16, take 8, and that’s exactly page three. This piece runs without installing anything:

```js
const recipes = Array.from({ length: 21 }, (_, i) => ({ id: 21 - i, name: 'Dish ' + (21 - i) }));

function page(limit, offset) {
  const items = recipes.slice(offset, offset + limit);
  return { ids: items.map((item) => item.id), total: recipes.length };
}

console.log(page(8, 0));
console.log(page(8, 16));
```

It prints:

```text
{
  ids: [
    21, 20, 19, 18,
    17, 16, 15, 14
  ],
  total: 21
}
{ ids: [ 5, 4, 3, 2, 1 ], total: 21 }
```

There are 21 dishes, with the new ones first. Page three has only 5 left. When there aren’t 8 it gives you 5, and that isn’t an error.

`total` is for the page to work out how many pages there are. Wrap the body in one more layer, `{ items, total }`, and there’s somewhere to put anything you want to add later.

### They might write anything

`limit` comes from the address, and anyone can change it. There are three to guard against:

- **Nothing written**: give it a default, 20, say.
- **Ten thousand**: set an upper limit, and give 100 at most. Without an upper limit, you might as well not have pages.
- **`abc` or `-3`**: answer 400, and say clearly what you want.

The third’s the easiest to miss. JavaScript won’t give an error for you. It works out something odd, and then very politely sends it off:

```js
const list = ['porridge', 'noodles', 'pancakes', 'soup'];
console.log(list.slice(0, Number('abc')));
console.log(list.slice(0, -3));
```

It prints:

```text
[]
[ 'porridge' ]
```

One’s completely empty, and in the other there’s only porridge left. When users see an empty one, they’ll think there really aren’t any.

### For filtering and sorting, only what’s on your list

`/recipes?cuisine=Thai` is a filter. Pick out first, then cut into pages, and `total` counts what’s there after picking. Do it the other way round, and you’re looking for Thai among the 8 dishes on this page, and you’d need luck to find one.

Sorting has one more difficulty. What they write is the name of a field. If you take `?sort=createdAt` and put it straight into your SQL, you’re letting someone outside write a piece of your database command for you.

So make a list of your own. What it can be sorted by is written in the code, and for anything not on the list, answer 400. The usual way to write it is a minus sign in front for the other way round, so `-createdAt` is newest first.

There’s one more small thing. Five dishes were added on the same day. Sort only by date, and nobody’s said which of the five goes first. The database can do it this way today and that way tomorrow. When you turn the page, one dish may turn up twice, and another not at all.

Always add something at the end that can’t be the same twice, such as the number: first by date, and where the date’s the same, by number.

### When the river flows on

Back to the group chat. You’ve finished page one and you’re just about to turn to page two, when a new dish comes in and goes in right at the front.

Everyone moves back one. What used to be the 8th is now the 9th. Skip 8, and it’s the first one you see. You’ve met it again.

If somebody deletes one, it’s the other way round. One dish gets moved up to the page before, and you never see it, and you’ll never know.

That’s a fault `offset` was born with. It remembers “which place in the queue”, and places move.

### Remember which one you saw

Remember it another way. Instead of saying how many to skip, say, “I’ve got as far as number 14, give me the ones after it”:

```js
const recipes = Array.from({ length: 21 }, (_, i) => ({ id: 21 - i }));

function after(cursor, limit) {
  const items = recipes.filter((item) => item.id < cursor).slice(0, limit);
  return items.map((item) => item.id).join(' ');
}

console.log(after(14, 8));
recipes.unshift({ id: 22 });
console.log(after(14, 8));
```

It prints:

```text
13 12 11 10 9 8 7 6
13 12 11 10 9 8 7 6
```

There’s one more new dish at the front, and nothing further on has moved. Number 14 is like a bookmark. Whoever adds pages at the front, the bookmark’s still where you put it. This is called a cursor.

It’s good for something else too. To skip forty thousand rows, the database first has to count its way through forty thousand. To carry on from number 14, with an index, it goes straight there.

There’s something it can’t do as well. You can’t jump to page 37, because all it knows is “the next one”.

| What the page looks like | Which to use |
|---|---|
| A table for the office, where people jump to a page and want to see how many there are | `limit` with `offset` |
| A phone, where you just keep scrolling down | A cursor |
| A lot of data, and always changing | A cursor |

Real products often turn the cursor into a string nobody can read, and only say, “Bring this back next time.” That way they can still change what’s inside later on.

### FastAPI saves you half of it

Checking the numbers is something FastAPI does for you:

```python
from typing import Annotated, Literal

from fastapi import FastAPI, Query

app = FastAPI()


@app.get("/recipes")
def recipes(
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
    sort: Literal["createdAt", "-createdAt"] = "-createdAt",
):
    return {"limit": limit, "offset": offset, "sort": sort}
```

`limit=abc`, `limit=500` and a `sort` that isn’t on the list all get a 422 by themselves. Notice that 500 is sent back here, and not changed to 100. People do it both ways. Just say which in the documentation.

## Topic · Pagination, filtering and sorting

### Before we start

1. Have you met an app where you scroll and scroll, and the same post turns up again?

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express`. If you've installed it before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a new `paging.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';

// 45 sign-ups. The bigger the number, the newer. Every 5 people signed up on the same day.
const signups = Array.from({ length: 45 }, (_, index) => ({
  id: index + 1,
  courseId: (index % 3) + 1,
  name: 'Person ' + (index + 1),
  day: '2027-01-' + String(Math.floor(index / 5) + 1).padStart(2, '0'),
}));

const app = express();
app.use(express.json());

app.get('/signups', (req, res) => {
  res.json(signups);
});

app.post('/signups', (req, res) => {
  const signup = { id: signups.length + 1, courseId: 1, name: req.body.name, day: '2027-01-09' };
  signups.push(signup);
  res.status(201).json(signup);
});

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port + '/signups');
});
```

Run `node --watch paging.js` first, and don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Open on another port: `PORT=3005 node --watch paging.js`. For the addresses below, go by what comes after "Running", and don't just remember 3000.

When you change something and save, it runs again by itself, and the list goes back to 45. The browser's enough for looking. To add a sign-up, type this in another terminal:

`curl -H 'Content-Type: application/json' -d '{"name":"Just arrived"}' http://127.0.0.1:3000/signups`

### Quick checks

1. (Step 1) There's a default of 20 and no upper limit. Somebody asks for `limit=1000000`. What happens?
2. (Step 2) People can sort by name or by price. `?sort=phone` arrives, and there really is a column called that. What do you answer?
3. (Step 3) Ten to a page, with `offset`. While you read page one, three more go in at the front. How many on page two have you seen already?

### Goals

- Write an endpoint with pages: with a default, with an upper limit, and one that says so when it's written wrongly.
- Let people filter and sort only by the fields on your list, in an order that's completely settled.
- Say which kind of page suits `offset`, and which suits a cursor.

### Leave out

How to write it in the database, since the SQL group covers `LIMIT` and indexes, cursors on two fields, full-text search, and how the front end does endless scrolling.

### References

<https://www.postgresql.org/docs/current/queries-limit.html>
<https://google.aip.dev/158>
<https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design>
<https://expressjs.com/en/5x/api/request/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | See first how many `/signups` gives at once. Change it to newest first, and add `limit` and `offset`: 10 by default, 50 at most, and 400 if it's written wrongly. Change the body to `{ items, total }` | `/signups` is numbers 45 to 36, and `total` is 45. `?limit=10&offset=40` is numbers 5 to 1. `?limit=abc`, `?limit=0` and `?limit=-3` are all 400 |
| 2 | Add a `courseId` filter. Add `sort`, which only knows `day` and `-day`, with those on the same day in order of number | `total` for `?courseId=2` is 15. `?sort=day&limit=6` is numbers 1 to 6. `?sort=name` is 400, and it says what you can sort by |
| 3 | Open page one and note the last number. Add a sign-up with `curl`. Then open `?offset=10` | The first on page two is number 36, and you saw it on page one. You can say why |
| 4 | Add `before`: only give the ones with a smaller number than this. Add a `next` to the body with the last number on this page, or `null` if there's no next page. Save so the list goes back to how it was, and do step 3 again, this time turning the page with `next` | `next` on page one is 36. After one's been added, `?before=36` is numbers 35 to 26. `?before=6` is numbers 5 to 1, and `next` is `null` |

### Tutor notes and answer key (for the AI only)

**Step 1**

If I'm stuck: what comes from the address is all text. See first whether it's only digits: `/^\d+$/.test(…)`, then `Number()`. For the upper limit use `Math.min(limit, 50)`. Sorting changes the original array, so use `toSorted`, or `filter` first and then sort. `total` counts what's there before cutting.

The default and the upper limit are two different things. With nothing written you give 10, and with ten thousand written you still give only 50. Over the upper limit, changing it to 50 and answering 400 are both fine, as long as the documentation says which. When `offset` is written wrongly, answer 400 too. `offset=100` is written correctly, there's just nothing there, so give an empty `items`.

Ask before moving on: If you don't check `limit=abc`, what does it give you?

Listen for: `Number('abc')` is `NaN`, `slice` takes that for 0, and you get an empty list. The page will say "Nobody has signed up yet", with no error anywhere.

**Step 2**

If I'm stuck: filter first, then sort, and cut last. Write what can be sorted by as an object: `{ day: (a, b) => …, '-day': … }`. To see whether it's there use `Object.hasOwn(sorts, sort)`, and not simply `sorts[sort]`, because names like `constructor` find something too. When the dates are the same, compare the numbers after a `||`.

In a real project the name of this field goes into the SQL. A field's name can't be passed as a parameter, so the list is all you've got.

Ask before moving on: Sort only by `day` and ignore the number. What's the risk?

Listen for: There are 5 people on the same day, and nobody's settled who goes first. In a database two queries may give different orders, and when you turn the page some come twice or get missed.

**Step 3**

Do it in this order, and don't save: look at page one, add one with `curl`, look at `?offset=10`. If you save in between, the server starts again and the new one's gone. Number 46 goes in right at the front, everyone moves back one, and what used to be the 10th becomes the 11th.

Ask before moving on: Instead of adding one, number 40 gets deleted, and then you look at `?offset=10`. What happens?

Listen for: Number 35 moves up to the end of page one, page two begins at 34, and nobody ever saw 35. Missing one is worse than seeing one twice, because it doesn't show.

**Step 4**

If I'm stuck: if there's no `before`, take it as `Infinity` and give them all. Whether there's a next page: once you've taken these, are there any left? `total` counts everything after filtering, whatever `before` is.

You can use the number alone here because the later the date the bigger the number, so the two orders are the same. When you sort by something else, the cursor has to carry both the value it's sorted by and the number, and that isn't for today. `sort=day` and `before` together won't come out right. Writing a 400 for that, or only accepting `before` with `-day`, are both fine.

Ask before moving on: The teacher's office page needs a "go to page 4" button. Which do you use?

Listen for: `offset`. A cursor only knows the next one. The office's list isn't long, and one turning up twice now and then is acceptable.

**Watch for**

The front end fetching everything and then doing the pages in the browser. It looks the same, and the slow half hasn't been solved. Cutting first and filtering after, so there are only two or three on a page, and sometimes none. Answering 404 when there aren't any more. The list's empty, which doesn't mean the address isn't there. Answer 200 and an empty `items`. Counting several million rows every time for the sake of a "how many altogether" that hardly anyone looks at. If counting's slow, you can leave it out.

### Quick check answers (for the AI only)

1. They get the whole table at once, which is what pages were there to prevent. The server and the phone both suffer.
2. 400, or 422 in FastAPI. It isn't on your list. It may be something nobody outside should see, and whatever they type mustn't go into the SQL.
3. Three. Everybody moves back three places, so the last three of page one turn up again.

### Explain it back

1. The product manager says, "I was scrolling on my phone, and somebody came up twice." How do you explain it, and what do you change?
2. What's wrong with offset pagination?

For the AI only: While you were scrolling there was a new sign-up, everybody moved back, and the last one from the page before came round again. I'll change it to remember which one you'd got to and carry on after it, so it doesn't matter how many get added at the front. If rows are added or removed while someone is paging, items can repeat or be skipped. It also gets slow for deep pages, because the database still has to go through the rows it skips.

### Next

Error messages the front end can use: when all the front end gets is "Invalid parameters", the only thing it can do is say it again.
