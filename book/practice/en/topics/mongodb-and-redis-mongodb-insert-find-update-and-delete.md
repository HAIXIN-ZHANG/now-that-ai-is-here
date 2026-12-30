---
name: MongoDB: insert, find, update and delete
line: They only wanted to change a price. Now a price is all the course has left.
need: Write async and await, have seen JSON, and have Docker installed
time: 45 min
out: A little program that has saved, found, changed and deleted a few times
where: signup-api
checked: 2026-12-30
---
## Explanation

There’s a garage sale on Saturday and a sign on the light pole at the corner. It’s been moved from nine o’clock to ten. Dad sends one of the kids down to change it.

The kid does a very thorough job. The old sign comes down and a new one goes up, in beautiful big letters. TEN O’CLOCK.

It doesn’t say which day. It doesn’t say which house. It doesn’t say what for.

### One sign after another

In MongoDB, one record’s called a document, and it looks like a JavaScript object. A pile of them is a collection. That’s like a table, except that each one can look different.

In Node.js you install the `mongodb` package and get hold of a collection. Everything after that you do with the collection.

```js not-run
const books = client.db('library').collection('books');
await books.insertOne({ title: 'Soup Without Fuss', price: 28, tags: ['cooking', 'winter'], author: { name: 'Ruth Adair' } });
```

You don’t make a table first. This collection wasn’t there before. You save the first document in it, and now it is.

It’s convenient, and there’s another side to that. Type the name as `bookz` and it won’t say a word. It just starts a new one for you. So when a search comes back empty, check the name first.

### It hands out the IDs

Every document you save has an `_id`. If you don’t give it one, one gets made. It’s twenty-four letters and digits, and it’s called an `ObjectId`.

Printed out, it looks like text. It isn’t. What you get from a web address is text, and if you compare the two directly you won’t find anything, and you won’t get an error either. Wrap it first.

```js not-run
import { ObjectId } from 'mongodb';
const book = await books.findOne({ _id: new ObjectId(idFromUrl) });
```

If somebody’s typed nonsense, the wrapping throws an error. So check it with `ObjectId.isValid` first.

### To find something, sketch it

You find things by handing over an object that says “something like this”.

| You write | It means |
|---|---|
| `{}` | everything |
| `{ title: 'Soup Without Fuss' }` | the title is this |
| `{ price: { $lt: 30 } }` | the price is under 30 |
| `{ 'author.name': 'Ruth Adair' }` | one level in. There’s a dot, so it needs quotes |
| `{ tags: 'cooking' }` | it has several tags, and it’s enough if one of them is this |
| `{ $or: [{ … }, { … }] }` | either one of the two |

Anything with a `$` is a word it knows, not one of your fields.

`findOne` gives you one document, or `null` if there isn’t one. `find` doesn’t give you an array. It gives you a cursor, and nothing’s been fetched yet. You add the sorting and how many you want, and only `toArray()` at the end brings them back.

```js not-run
const cheap = await books.find({ price: { $lt: 30 } }).sort({ price: 1 }).limit(10).toArray();
```

There are two things to watch. To MongoDB, the text `'28'` and the number `28` are two different things. They don’t match and it doesn’t tell you. And `{ author: { name: 'Ruth Adair' } }` doesn’t mean “the author’s name is Ruth Adair”. It means “the author part is exactly this, from start to finish”. One extra field and it doesn’t count. So to look inside, use the way with the dot.

### To change something, say which part

`updateOne` wants two things. Which document, and how to change it. You say how with the `$` words.

```js not-run
await books.updateOne({ title: 'Soup Without Fuss' }, { $set: { price: 32 } });
await books.updateOne({ title: 'Soup Without Fuss' }, { $inc: { stock: -1 } });
```

`$set` puts this in that box and leaves the rest alone. `$inc` adds so many, and to take away you write a negative number. To add a tag, use `$push`.

If you forget the `$set` and just give it `{ price: 32 }`, these days it’s an error and it won’t do it. But there’s another method called `replaceOne`, and that one does swap the whole document. Apart from the `_id`, everything else is gone. That’s the sign on the light pole.

When it’s done, look at what it says back. `matchedCount` is how many it found, and `modifiedCount` is how many it really changed. Finding none doesn’t count as an error. You have to look for yourself.

### Two people want the last one

There’s 1 left in stock and two people come for it together. If you look first, see 1 and then take one off, both of them have seen 1.

Put the condition into the part that says which document.

```js not-run
const result = await books.updateOne({ title: 'Soup Without Fuss', stock: { $gte: 1 } }, { $inc: { stock: -1 } });
```

Changing one document happens in one breath, and nobody can get in halfway. For the second person the condition isn’t true any more, so `matchedCount` is 0, and you tell them it’s gone.

### Look before you delete

`deleteOne` deletes one. `deleteMany` deletes everything that matches.

`deleteMany({})` has empty brackets, and that means the lot. What you really don’t want is a condition that came from somewhere else and happened to arrive empty. So before you do it, count with `countDocuments` and the same condition. Once it’s deleted there’s no undo.

In Python there’s `pymongo`. The words are the same, the methods are called `insert_one` and `update_one`, and anything with a `$` goes in quotes.

### Don’t pass on whatever users send you

There’s no SQL here, but there are still ways in. Say your sign-in page uses `req.body` directly as the condition. What somebody sends for a password isn’t text, it’s `{ "$ne": null }`. Now it means “the password isn’t empty”, and that matches everyone.

So when something comes from outside, see that it’s text before it goes into a condition. You shouldn’t be comparing real passwords like this anyway, but that’s for another topic.

## Topic · MongoDB: insert, find, update and delete

### Before we start

1. Have you used SQL? If you have, then for each thing today we'll say which bit of SQL it matches.

### Starting code

The files for this list go in the same `signup-api` folder as the Node.js and Express ones. Each topic adds its own files there and leaves the others alone. Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one.

If you already have `signup-api`, go into it and run `npm install mongodb`. Running it again does no harm. If you don't, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install mongodb
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the later commands ran and nothing inside has changed. Look with `ls signup-api`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

Then have a look at `package.json`. `type` should be `module`. The code in this list all uses `import`. If your AI or an old tutorial gives you `require`, ask for `import` instead. The two don't mix.

Now start a MongoDB with Docker. It has to download an image of three hundred and something MB first, so have the AI ask you before it does. For the version, go by what the official site says at the time.

First run `docker ps -a --filter name=signup-mongo` to see whether anybody's using that name. If there's one from your own earlier practice, `docker start signup-mongo` and carry on with it. If it isn't yours, or you can't be sure, don't start it and don't delete it. Choose another name and use it from here on. When you make a new one today, it prints a long ID. Write it down, because at the end that's the only one you delete.

```bash
docker run --name signup-mongo -d -p 127.0.0.1:27017:27017 mongo:8.0
```

Don't leave out `127.0.0.1`. The one we use for practice has no password, and this makes sure only your own computer can reach it. If it says the port's taken, there's already a MongoDB running on this computer. Don't connect to that one. The container has been made by then but it hasn't started, so delete it first with `docker rm -v` and the ID you just got. Then change the 27017 on the left to 27018 and try again.

Whether it's new or left over from last time, check which port it's on before writing any code.

```bash
docker port signup-mongo
```

If it says something like `127.0.0.1:27018` on the right of the arrow, that's the number for the address in `mongo.js`. If you changed the port last time, it's still the changed one.

Make `mongo.js`. If you already have one, check whether you want to keep it. If you do, use another name:

```js
import { MongoClient } from 'mongodb';

const client = new MongoClient('mongodb://127.0.0.1:27017', { serverSelectionTimeoutMS: 3000 });

try {
  await client.connect();
  // Each run starts a new collection with the time in its name. Nothing to clear, and nobody else's to touch.
  const courses = client.db('signup_practice').collection('courses_' + Date.now());

  await courses.insertMany([
    { name: 'English', price: 80, left: 6, tags: ['adults', 'evenings'], teacher: { name: 'Zara', city: 'Sydney' } },
    { name: 'Maths', price: 95, left: 0, tags: ['kids'], teacher: { name: 'Hugh', city: 'Perth' } },
    { name: 'Coding', price: 120, left: 3, tags: ['adults', 'weekends'], teacher: { name: 'Kim', city: 'Sydney' } },
  ]);

  console.log(await courses.findOne({ name: 'English' }));
} finally {
  await client.close();
}
```

Wait a few seconds and run `node mongo.js`. If you see the English course, you're through. Each run starts a new collection and puts the three in, so it doesn't matter if you break something. The old collections pile up inside the container. If you made the container today, they go with it at the end. If it's from last time, leave them all there.

The database side of this hasn't really been run yet (30 December 2026). The conditions for finding and changing were checked with a small tool that imitates it. If what you see is different, go by the official site.

### Quick checks

1. (Step 2) The tags are an array. How do you find the ones that have the tag “adults”?
2. (Step 3) What's the difference between `{ $set: { price: 90 } }` in `updateOne` and giving `{ price: 90 }` to `replaceOne`?
3. (Step 4) If there aren't enough places, it mustn't take any off. Where do you write “enough”?

### Goals

- Save one and save several, and know what `_id` is.
- Find by size, by something one level in and by tag, put them in order and take only a few.
- Change things with `$set`, `$inc` and `$push`, and use `matchedCount` to know whether it worked.

### Leave out

Aggregation pipelines, indexes, replicas and transactions, Mongoose, and passwords and permissions in production.

### References

<https://www.mongodb.com/docs/drivers/node/current/crud/insert/>
<https://www.mongodb.com/docs/drivers/node/current/crud/query/retrieve/>
<https://www.mongodb.com/docs/drivers/node/current/crud/update/modify/>
<https://www.mongodb.com/docs/manual/tutorial/install-mongodb-community-with-docker/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `mongo.js` and see what's been added to the English one. Save one more course with `insertOne`, Art, leaving out `left` on purpose. Print its new ID | I can say who gave it the `_id`. Art has no `left` and was saved anyway |
| 2 | Find five things: courses with places left, ones with a teacher in Sydney, ones tagged “adults”, the two cheapest with only the name and price, and Art by its ID | In order: English and Coding, English and Coding, English and Coding, then the cheapest first. The ID as text finds nothing, and as an `ObjectId` it finds it |
| 3 | Change the price of English to 90. Add the tag “new” to Coding. Then try one where you forget `$set` and see what it says. Last, use `replaceOne` on Art with `{ price: 50 }` | Everything else about English is still there. Forgetting `$set` is an error. Art has only `_id` and `price` left |
| 4 | Write `take(name, people)`, which only takes places off if there are enough, all in one go. Call it five times at once, each for 1 place in Coding | Coding has 3 places, so three work and two don't. It ends at 0, not below |
| 5 | Count the ones that are full, then delete them. Count again to see how many are left | I saw which ones they were before deleting. The number deleted matches the count. The container is dealt with at the end |

### Tutor notes and answer key (for the AI only)

Before downloading the image or starting a container, tell me its name and size and wait for me to say yes. If there's already a MongoDB on my computer, still start this separate container on another port, and don't touch mine.

**Step 1**

Hints in order: `const made = await courses.insertOne({ name: 'Art', price: 45, tags: ['kids'] })`, and the ID is in `made.insertedId`. When it can't connect, after 3 seconds there's a `MongoServerSelectionError` with `ECONNREFUSED` in it. The container isn't running, or it isn't ready yet. Look with `docker ps`.

Ask before moving on: Art has no `left`. Which code will that trip up later?

Listen for: Anything that does sums with `left`. The database didn't stop it, so the code has to guard against it, or we add validation.

**Step 2**

The conditions in order: `{ left: { $gt: 0 } }`, `{ 'teacher.city': 'Sydney' }`, `{ tags: 'adults' }`. For the cheapest, `find({}, { projection: { _id: 0, name: 1, price: 1 } }).sort({ price: 1 }).limit(2)`, which gives Art and English. Have me try `{ teacher: { city: 'Sydney' } }`. It finds none, because the whole part has to be the same. Then `{ price: '80' }`, which finds none either. If I forget `toArray()`, what's printed is a very long `FindCursor`.

Ask before moving on: Art has no `left`. Why didn't it come up in the first one?

Listen for: There's nothing there to compare, so it doesn't count.

**Step 3**

Hints in order: `$push: { tags: 'new' }`. Forgetting `$set` gives `Update document requires atomic operators`, and the driver stops it before it's even sent. When `matchedCount` is 0 there's no error, so I have to look.

Ask before moving on: Change English to 90 when it's already 90. What are `matchedCount` and `modifiedCount`?

Listen for: 1 and 0. It was found, and there was nothing to change.

**Step 4**

Hints in order: `updateOne({ name, left: { $gte: people } }, { $inc: { left: -people } })`. Return `matchedCount === 1`. For five at once, `await Promise.all(Array.from({ length: 5 }, () => take('Coding', 1)))`. If you look first and then change it, there's a gap in between. Written as one, there isn't. It's the same thing as `UPDATE … WHERE left >= …` in SQL.

Ask before moving on: We need to save a signup at the same time. That's two documents. How do we make sure both work or neither does?

Listen for: Use a transaction, and MongoDB has to be running as a replica set for that. Or put the signup inside the course document, because one document always changes in one breath.

**Step 5**

The condition is `{ left: 0 }`, which by now is Maths and Coding. First `find` to see the names, then `countDocuments`, then `deleteMany`, and look at `deletedCount`. To tidy up, if the container was made today, it's `docker rm -f -v` and the ID I wrote down. The practice data inside goes with it and can't be got back, so ask me first. If it's the one from last time, or I want to keep it, only `docker stop`.

Ask before moving on: The condition comes from a web page, and one day it arrives empty. What happens?

Listen for: `deleteMany({})` deletes everything. Check it first, then do it.

### Quick check answers (for the AI only)

1. `{ tags: 'adults' }`. It's enough if one of them is that.
2. The first only changes the price. The second swaps the whole document, so only `_id` and the price are left.
3. In the part that says which document, in the same call as taking them off.

### Common mistakes (for the AI only)

- A `new MongoClient` for every request. It has a connection pool of its own, and one for the whole program is enough.
- Starting the container with `-p 27017:27017`. There's no password, so anyone on the same network may be able to connect.
- Using `find` and forgetting `await … toArray()`.
- Using all of `req.body` as the condition, or saving all of it.

### Explain it back

A colleague says “I did change it and there was no error. Why is it still the old one?” What do you ask them to look at first? And how do you update one field without replacing the whole document?

For the AI only: Look at `matchedCount`. If it's 0, most likely the condition didn't match. The ID is text, a number was written as text, or the name of the collection is misspelled. To update one field, use updateOne with the $set operator. It only changes the fields you name. replaceOne swaps the whole document, so anything you leave out is gone.

### Next

Redis and caching: what to keep, and for how long.
