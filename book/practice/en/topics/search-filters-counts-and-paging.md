---
name: Filters, counts and paging
line: You turn to page two, and there’s the same person again.
need: Having done “Elasticsearch: write down who’s in which photo”
time: about 50 min
out: A search with filters and with numbers beside them, where the next page doesn’t repeat anybody or skip anybody
checked: 2026-12-31
---
## Explanation

In a corner of a big park in Shanghai, on weekend mornings, there’s a long row of open umbrellas on the ground. There’s a sheet of paper clipped to each one, and each sheet is a person: which animal year they were born in, how tall they are, what they do for a living, what they like.

It’s their parents who clipped them there. Most of the people on the sheets don’t know.

Mrs Qin has come to look on behalf of her son. She’s got a list, and there are two kinds of writing on it.

### Must, and would be nice

The first kind is written very firmly. Doesn’t smoke. Lives in the city.

The second kind’s a bit lighter. Likes hiking, if possible.

She reads the sheets in two different ways as well. If they don’t smoke, she reads on, and if they do, she moves along. There’s no such thing as fairly non-smoking. But with the hiking, if there are two that would both do, the one who likes hiking goes on top.

There are two kinds in a search, too. `filter` is for what must be. It only says yes or no and gives no points, and it can remember the answer, so it’s quicker next time. `must` and `should` are about how good a match something is. They give points, and the points decide the order.

Price, category and whether it’s in stock go in `filter`. Only what the customer typed is worth points. If you put them in the wrong place the search still works, but things get a few extra points just for having the right price, and nobody knows why.

### Those numbers at the side

Under the umbrellas there’s a volunteer with a notebook. If you ask, he reads it out: “Dragons, twelve. Rabbits, nine. Horses, three.”

“I’ll look at the Rabbits,” says Mrs Qin.

The volunteer looks down and does a sum. “Rabbits, nine,” he says. “Dragons, none. Horses, none.”

That gives her a fright. There were twelve a moment ago.

They’re all still there. He’s counting the ones that are left after she’s chosen, and of course those are all Rabbits.

The numbers beside the filters on a website often do that. You click one, and all the others are gone, as if they’d been taken off sale. What you want to count is with all the other conditions, but leaving out this one.

### Number twenty-one

When she’s read twenty sheets, she goes to buy some water.

She comes back and carries on with number twenty-one. It’s the same person she’d just been reading about.

While she was away, somebody came along and clipped a new sheet right at the front. Everybody’s moved back by one.

“Start from number so-and-so” goes wrong as soon as anything happens in front of you. If there’s one more, you see somebody twice. If there’s one fewer, you miss somebody, and you never find out.

After that she doesn’t remember the number. She remembers that she’d got as far as Miss Zhang. When she comes back, she looks for Miss Zhang, and carries on with the next one.

They can clip as many as they like in front. It doesn’t make any difference.

### Nobody turns ten thousand pages

Elasticsearch has a rule. Unless you change it, it’ll only let you go as far as result number ten thousand. After that it refuses.

It isn’t being mean. To give you number ten thousand and one, it has to put all ten thousand before it in order, and then throw them away. If somebody really does get that far, they probably aren’t looking for something. They’re copying it, and there are other ways to do that.

It does something similar with the total. Over ten thousand, it normally says “ten thousand or more” and stops counting.

Mrs Qin has read forty sheets and copied down three phone numbers. When the umbrellas are being folded up, the volunteer asks her, does your son know?

“He knows,” she says. “He’s over there, holding mine.”

## Topic · Filters, counts and paging

### Before we start

1. When you're shopping online and you click a filter, do the other numbers at the side change, or do they disappear?
2. In a list you've built, does the next page go by “from which number” or by “after which one”?

### Starting code

We only use the search this time. The database is just for making up books. Start them first:

```bash
docker start "$(cat container.id)" "$(cat es.id)" && source ./db.sh && source ./es.sh
```

Wait twenty seconds or so, run `es GET '?filter_path=cluster_name,version.number'`, and carry on only when you see `docker-cluster`. If your database is Postgres.app, only start the second one.

We make up thirty thousand books and put them in another index, `many`, so the real ones aren't touched. `many.json`:

```json
{ "mappings": { "properties": {
  "title": { "type": "text" },
  "kind":  { "type": "keyword" },
  "price": { "type": "integer" },
  "code":  { "type": "integer" }
} } }
```

`many.sql`:

```sql
\set QUIET on
\pset tuples_only on
\pset format unaligned
-- Thirty thousand made-up books. The kind and price of each can be worked out from its number.
SELECT json_build_object('index', json_build_object('_id', n)) || E'\n' || json_build_object(
  'title', (ARRAY['English','Maths','Programming','Drawing','Running'])[1 + n % 5] || (ARRAY[' for Beginners',' Exercises',' Stories'])[1 + n % 3] || ', No. ' || n,
  'kind', (ARRAY['textbook','novel','comic','reference'])[1 + n % 7 % 4],
  'price', 5 + n % 40, 'code', n)
FROM generate_series(1, 30000) AS n;
```

```bash
es PUT many --data-binary @many.json && db < many.sql > many.ndjson && es POST 'many/_bulk?refresh=true&filter_path=errors' --data-binary @many.ndjson
```

When you see `"errors":false`, ask it `es GET 'many/_count?filter_path=count'`. It should be 30000.

From here on it's always this line, with a different file name:

```bash
es GET 'many/_search?filter_path=hits.total,hits.hits._score,hits.hits._source,aggregations&pretty' --data-binary @find.json
```

### Quick checks

1. (Step 1) On a site for renting flats, there's “at least two bedrooms” and “near the beach if possible”. Which one goes in `filter`?
2. (Step 2) A customer clicks “red”, and next to it, it says “blue (0)”. There are blue ones in the warehouse. What went wrong with the counting?
3. (Step 3) The page says “10000 results”, and it's the same number every day. What might be going on?
4. (Step 4) You're paging by price, cheapest first. You remember “I'd got to $20”, and the next page starts with everything over 20. Who gets missed?

### Goals

- Tell what must be from what would be nice, and know where each one goes.
- Have numbers beside the filters that don't all turn to zero when somebody clicks one.
- Page without repeating or skipping anybody, and say why you don't let people go on past number ten thousand.

### Leave out

Why a count can be slightly out when there are many machines, how to copy out hundreds of thousands of rows in one go, and searching by distance on a map.

### References

- [Elasticsearch: query and filter](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-filter-context)
- [Elasticsearch: post_filter](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/filter-search-results)
- [Elasticsearch: counting with terms](https://www.elastic.co/docs/reference/aggregations/search-aggregations-bucket-terms-aggregation)
- [Elasticsearch: paging](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/paginate-search-results)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Search for “English” at $10 or less. Put the price in `must` first and then in `filter`, and compare the points | It finds the same number both times, and the points are different. You can say how many points the price gave away |
| 2 | Show how many there are of each kind at the side, and then click “comic” | There are only comics in the list, and all four kinds still have their numbers |
| 3 | Search with no conditions and look at the total. Then have it count properly. Then ask for number 10001 | You've seen “ten thousand or more”, thirty thousand, and a refusal, and can say why for each |
| 4 | Three books to a page. Look at page one, add a new book, and look at page two. Then change to “after which book” | The first time, one book is repeated. The second time, it isn't |
| 5 | Write four lines of rules for the search page: what goes in `filter`, how to count, how to page, and how many people get to see at most | For every line you can say which thing it protects you from |

### Clean-up

- `es DELETE many`. Write the whole name, and don't use a star.
- That's the end of this list. If you aren't keeping anything: `docker rm -f -v "$(cat es.id)"`, and delete the database the way “Clean-up” in the first topic says.

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me write it first. If I can't, give me `find.json`:

```json
{
  "size": 5,
  "_source": ["title", "kind", "price"],
  "query": { "bool": {
    "must":   [{ "match": { "title": "English" } }],
    "filter": [{ "range": { "price": { "lte": 10 } } }]
  } }
}
```

If I'm stuck: first put the `range` in the square brackets after `must` as well, and run it. Then move it to `filter`. Look at `hits.total`, and at the `_score` of the first book.

The answer: the total is 1500 both times. In `must`, every book has exactly 1 point more, 2.66 and not 1.66, because “yes” got counted as a match too.

Ask before moving on: If every book gets 1 more and the order doesn't change, why does it matter?

Listen for: This time it didn't change anything. But it worked it out for nothing, and it won't be remembered. Add a weight to it, or put it in `should`, and the order does change.

**Step 2**

First have me put “comic” in `filter`, add the counting, and see how many kinds are left at the side. There's only one.

The answer is `count.json`:

```json
{
  "size": 5,
  "_source": ["title", "kind", "price"],
  "query": { "bool": {
    "must":   [{ "match": { "title": "English" } }],
    "filter": [{ "range": { "price": { "lte": 10 } } }]
  } },
  "post_filter": { "term": { "kind": "comic" } },
  "aggs": { "kinds": { "terms": { "field": "kind" } } }
}
```

It says novel 430, comic 428, textbook 428 and reference 214.

Be sure to cover: `post_filter` filters after the counting, and only the list. The price stays in `filter`, because the numbers should change with the price.

Be sure to cover: the column you count has to be a `keyword`. Count with `title` and it gives an error. A `text` column has been split into words, so what you'd be counting wouldn't be titles anyway.

If I'm stuck: the counting goes in `aggs`, and the type is called `terms`. Think about which comes first, counting or picking out the comics. Move the one that was clicked to `post_filter`.

Ask before moving on: Now there's another thing to click, “author”, and somebody's clicked that as well. How do we work out the number beside “comic”?

Listen for: For each of them, count with all the other conditions, leaving out its own. Each count needs a `filter` of its own wrapped round it. One `post_filter` isn't enough any more.

**Step 3**

Three requests: `{"size":0}`, then `{"size":0,"track_total_hits":true}`, then `{"from":10000,"size":10}`. For the third we want to see the error, so the address is only `many/_search?pretty`.

The answer: the first says 10000, with `gte` next to it, which means at least. The second says 30000 and `eq`. The third says `Result window is too large`.

If I'm stuck: look at `relation` inside `hits.total`. Counting properly is more work. In the error, look at `from + size` and add them up.

Ask before moving on: Can't we just raise that limit of ten thousand?

Listen for: We can, and it isn't a good idea. For every page further back, it has to put everything before it in order and then throw it away, and the memory gives out first. Ask who needs to go that far, and why.

**Step 4**

Give me `page.json`. First with `from` at 0, and then with 3:

```json
{ "size": 3, "from": 3, "_source": ["price"], "sort": [{ "code": "desc" }] }
```

The order: look at page one. Add a book: `es PUT 'many/_doc/30001?refresh=true' -d '{"title":"A new arrival","kind":"novel","price":9,"code":30001}'`. Look at page two.

The answer: the last book on page one is 29998. With one more added, the first book on page two is 29998 again.

Then change it to after which book: take out `from`, and add `"search_after": [29998]`. Now the first one is 29997.

Be sure to cover: the things you sort by, taken together, have to tell any two books apart. If you sort by price, add something that's never the same twice, such as `code`.

If I'm stuck: every result has a `sort` at the end of it, and for the next page you copy the one from the last result. It can't “jump to page 57”. If every page has to show things as they were at the same moment, there's something else called a PIT. Mention it and leave it there.

Ask before moving on: When is “from which number” still good enough?

Listen for: When people only look at the first few pages and things don't change much, like the books in a small shop. It's simple, and you can jump to a page.

**Step 5**

What to compare with. One: price, category and stock go in `filter`, and only what the customer typed gets points. Two: the count for each kind leaves out its own filter. Three: go to the next page with `search_after`, with the number as the last thing to sort by. Four: show a few hundred at most, and after that ask people to narrow it down.

Ask before moving on: The owner says, “I want it to say 1,284,302 results.” What do you say?

Listen for: Ask what the number's for. If it's only there to look big, “over ten thousand” will do. If it's going in the accounts, count it in the database.

### Quick check answers (for the AI only)

1. “At least two bedrooms”. Being near the beach is for deciding the order.
2. It counted after red had been picked out, so naturally everything left is red.
3. By default it only counts up to ten thousand. Look at whether `relation` is `gte`.
4. The other ones that cost $20 and haven't been shown yet. Remember the number as well as the price.

### Common mistakes (for the AI only)

- Putting everything in `must`.
- Clicking a filter, seeing all the other numbers turn to zero, and thinking they're out of stock.
- Using `from` to go on and on until everything's been copied out.
- Using `search_after` when only sorting by price, and losing a few books that cost the same.
- Taking the `size` the customer wrote straight from the address. Somebody's going to write 10000.

### Explain it back

1. Somebody says, “There was one on page two that I'd already seen on page one, and when I refreshed it had gone.” What's your guess?
2. In your own words: why can page two repeat an item from page one, and how do you fix it?

For the AI only:

1. Before they got to page two, one more was added at the front and everything moved back by one. Remember which one they'd got to, and not what number it was.
2. If a new item is added at the top, everything moves down by one, so an offset points to an item I've already seen. I continue after the last item instead, using a sort that includes a unique id.

### Next

That's the end of this list. If you'd like to see how to give a search to an AI to use, go to the list “Tools, RAG and a first agent”.
