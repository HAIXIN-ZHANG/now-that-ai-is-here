---
name: Where to cut the words, and who comes first
line: BATSALEHERE, says the sign. The search engine reads it wrong as well.
need: Having done “Elasticsearch: write down who’s in which photo”
time: about 60 min
out: A table of which way of cutting goes wrong on which search, and an order you can give a reason for
checked: 2026-12-31
---
## Explanation

The sports shop had one of those boards in the window with letters you push in. There weren’t any blanks left in the box:

BATSALEHERE

In the afternoon a man came in, put his hat on the counter and looked around for somewhere to sit.

“Can I help?” said the girl at the till.

“I’ve never had it,” he said. “Is it a dark one?”

She looked at him, and then at the window. Bats’ ale here.

### Where the knife comes down

It’s eleven letters, and depending on where you cut, it’s about two different things.

Whoever put it up knew where the cuts were, so it never crossed their mind to say. Most people who walk past read it right as well, because they’re standing in front of a sports shop, and not in front of a pub.

A search engine isn’t standing in front of anything. All it has is the eleven letters and a knife.

And it isn’t only shop signs. German writes its long nouns all in one piece. In Chinese every line is like this, from the top of the page to the bottom.

### Three knives

The first knife cuts at the gaps. That’s `standard`, the one Elasticsearch comes with. There aren’t any gaps on this sign, so it stays in one piece, and if you search for “bat” you won’t find it. (With Chinese, the same knife does the opposite, and cuts after every single character.)

The second knife cuts pieces of three letters, each one overlapping the next: bat, ats, tsa, sal, ale, and so on. It doesn’t need any gaps, so it’ll find “bat”. But `ale` is in there too, so anyone looking for ale gets sent to the sports shop. And if you only search for “TV” it finds nothing at all, because there are only pieces of three in its notebook, and TV isn’t one. For Chinese there’s one that comes with it, called `cjk`, that cuts in twos in the same way.

The third knife has a dictionary. I gave the one that comes with Elasticsearch a list of five words: bat, bats, sale, ale, here. All five are on the sign. Then I asked it to cut. It said:

bats, ale, here.

It had read the sign exactly the way the man with the hat did.

There are better dictionaries, and most of the time they cut the way a person would. They get it wrong now and then too, and the new words, the names of people and the names of shops aren’t in them.

### Cut it twice

You don’t have to pick just one. Take the same line, cut it with two knives, and write both down.

When you search, let either of them say yes. If the whole word’s there, it’s in, and if all the pieces are there, it’s in as well. But whole words get points of their own, so those books come out nearer the top.

The coarse one makes sure you find it. The careful one makes sure it’s near the top.

### Where the points come from

The order depends on points, and the way they’re worked out is called BM25. It sounds alarming, but it only cares about three things.

How often does the word turn up in this one? More often gets more points, but each time adds less than the time before. Write “cheap” a hundred times, and it isn’t a hundred times as cheap.

How many others have this word? If everybody has it, it isn’t worth much.

How long is this one? If the title’s one word, “English”, and that’s the word you asked for, it counts for a lot more than if it happens to be somewhere in a long paragraph.

It doesn’t know which book sells well, or which one’s out of stock. You have to tell it that, and when you do, go easy.

The girl took the letters down, pushed them closer together at the ends, and squeezed in two gaps:

BAT SALE HERE

The man was already at the door. He stopped and read it.

“Tennis balls,” he said. “Have you got any of those?”

## Topic · Where to cut the words, and who comes first

### Before we start

1. Have you ever seen a sign or a web address that said something else when you put the gaps in a different place?
2. When you search for something, how far down do you look before you stop?

### Starting code

Start both of them first, and check you're connected to the right ones before you go on:

```bash
docker start "$(cat container.id)" "$(cat es.id)" && source ./db.sh && source ./es.sh
```

Wait twenty seconds or so:

```bash
es GET '?filter_path=cluster_name,version.number' && es GET 'books/_count?filter_path=count'
```

When you see `docker-cluster` and 18, we're connected. If your database is Postgres.app, only start the second one. If you haven't got these, do the topic before this one first, “Elasticsearch: write down who's in which photo”.

We leave the books alone for now, and try the knives on seven notes from a noticeboard. `signs.json` writes the same column down twice, once cut at the gaps and once in pieces of three:

```json
{
  "settings": { "analysis": {
    "tokenizer": { "threes": { "type": "ngram", "min_gram": 3, "max_gram": 3, "token_chars": ["letter", "digit"] } },
    "analyzer":  { "pieces": { "tokenizer": "threes", "filter": ["lowercase"] } }
  } },
  "mappings": { "properties": { "text": { "type": "text", "analyzer": "standard",
    "fields": { "pieces": { "type": "text", "analyzer": "pieces" } } } } }
}
```

`signs.ndjson`. There has to be a line break after the last line too:

```json
{"index":{"_id":1}}
{"text":"BATSALEHERE"}
{"index":{"_id":2}}
{"text":"Ginger ale, home-made, Sunday afternoon"}
{"index":{"_id":3}}
{"text":"Garage sale, everything must go"}
{"index":{"_id":4}}
{"text":"Football boots, size 8"}
{"index":{"_id":5}}
{"text":"TV stand, free"}
{"index":{"_id":6}}
{"text":"Ball found near the bins"}
{"index":{"_id":7}}
{"text":"Ballet on Saturdays"}
```

```bash
es PUT signs --data-binary @signs.json && es POST 'signs/_bulk?refresh=true&filter_path=errors' --data-binary @signs.ndjson
```

`sign.json` is for asking. `WORDS` is the part that gets replaced:

```json
{ "_source": ["text"], "query": { "match": { "text": { "query": "WORDS", "operator": "and" } } } }
```

```bash
sed 's/WORDS/ball/' sign.json > q.json && es GET 'signs/_search?filter_path=hits.hits._source.text&pretty' --data-binary @q.json
```

### Quick checks

1. (Step 1) There's a sign in the pub that says NOTABLETENNIS. Which word could a machine cut out of it that shouldn't be there?
2. (Step 2) With only pieces of three letters, will a search for “UK” find “UK plugs, half price”?
3. (Step 4) Somebody writes “slimming” fifty times in the description of a book. Will it go to the top with fifty times the points?
4. (Step 5) You've changed the way of cutting. Do the old ones have to be sent again?

### Goals

- Use `_analyze` to see what a line gets cut into, and say why something isn't found or why there's too much.
- Write the same column down twice, and use one to find more and the other to get the order right.
- See which things a score is made of, and before you change a weight, say who it's going to hurt.

### Leave out

Writing your own dictionary, lists of synonyms, extra plugins for Chinese or other languages, and where the formula for BM25 comes from.

### References

- [Elasticsearch: the standard analyzer](https://www.elastic.co/docs/reference/text-analysis/analysis-standard-analyzer)
- [Elasticsearch: cutting into pieces, the n-gram tokenizer](https://www.elastic.co/docs/reference/text-analysis/analysis-ngram-tokenizer)
- [Elasticsearch: cutting with a list of words](https://www.elastic.co/docs/reference/text-analysis/analysis-dict-decomp-tokenfilter)
- [Elasticsearch: analyzers for different languages, with cjk among them](https://www.elastic.co/docs/reference/text-analysis/analysis-lang-analyzer)
- [Elasticsearch: writing one column down several times](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/multi-fields)
- [Elasticsearch: similarity and BM25](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Cut BATSALEHERE with a pen first, and then use `_analyze` to see how the two knives do it | You've written down both, and put a ring round `ale` |
| 2 | Search for `ball`, `ale` and `TV`, each with both knives, and fill in a table | Every box says right or wrong, and for the wrong ones you can say why |
| 3 | Make the index for the books again, with both columns written down twice, change `find`, and measure the eleven | It's 10. `rechenbuch kinder` is found, and in a search for `ring` the coffee ring comes before the ordering |
| 4 | Use `_explain` to look at the points for the book “English”. Then make titles count three times, and see what happens to `uni` | You can point to the number for each of the three things. You can say who went up, and who got hurt |
| 5 | The owner wants “the ones that sell well at the top”. Try it once and write down who it hurts. Then write down what you'd do about the BATSALEHERE sign | There's a sentence that says what you get and what you lose. You can say what more there is to look after with a dictionary |

### Clean-up

- Delete the notes: `es DELETE signs`. Keep `books` for now. The next topic makes its own.
- If you're stopping for today: `docker stop "$(cat es.id)"`.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: `_analyze` doesn't look for anything. It only shows you which lines a piece of text would be written on.

If I'm stuck: make `cut.json`, which is `{ "analyzer": "pieces", "text": "BATSALEHERE" }`. Then `es GET 'signs/_analyze?filter_path=tokens.token' --data-binary @cut.json`. It has to say `signs` in front, because that's where `pieces` was defined. Change `pieces` to `standard` and do it again.

The answer: `standard` gives one, batsalehere. `pieces` gives bat, ats, tsa, sal, ale, leh, ehe, her, ere.

Ask before moving on: Does it matter that `tsa` is in there?

Listen for: Not much. Hardly anybody searches for that. It's `ale` that matters, because people really do.

**Step 2**

If I'm stuck: it normally looks in `text`, which is cut at the gaps. For pieces of three, change `"text": {` to `"text.pieces": {`. Three searches and two knives make six boxes.

The answer:

| Search | Cut at the gaps | Pieces of three |
|---|---|---|
| `ball` | Misses the football boots | Finds them, and the ballet too |
| `ale` | Right | Two too many, the bats and the garage sale, and both are ahead of the ginger ale |
| `TV` | Right | Nothing at all |

Be sure to cover: there isn't one that's right. There's only the one whose mistakes you can live with.

Ask before moving on: Why not make the pieces two letters long? Then `TV` would be found.

Listen for: It would. But then a search for `ale` brings up the ballet as well, because “ballet” has both `al` and `le` in it. The shorter the pieces, the more things happen to have them. That was tried when this was written.

**Step 3**

Say this first: what's already written down doesn't get cut again by itself. We have to delete it, make it again, and send everything once more from the database. Only delete the `books` from this exercise, and look first that `_count` is 18.

Give me the new `books.json`:

```json
{
  "settings": { "analysis": {
    "tokenizer": { "threes": { "type": "ngram", "min_gram": 3, "max_gram": 3, "token_chars": ["letter", "digit"] } },
    "analyzer":  { "pieces": { "tokenizer": "threes", "filter": ["lowercase"] } }
  } },
  "mappings": { "properties": {
    "title": { "type": "text", "fields": { "pieces": { "type": "text", "analyzer": "pieces" } } },
    "note":  { "type": "text", "fields": { "pieces": { "type": "text", "analyzer": "pieces" } } },
    "sold":  { "type": "integer" }
  } }
}
```

I run `es DELETE books && es PUT books --data-binary @books.json && es POST 'books/_bulk?refresh=true&filter_path=errors' --data-binary @books.ndjson`.

Only give me the requirements, and I write the query: a book's in if all the words are there, or if all the pieces are. If I'm stuck: use `bool` with a `should` in it. When there's only `should`, one of them has to match, and if both do, the points are added up. The first is last topic's `multi_match` with `operator` and `fuzziness`. The second looks in `title.pieces` and `note.pieces`.

The answer is `both.json`:

```json
{
  "_source": ["title"],
  "query": { "bool": { "should": [
    { "multi_match": { "query": "WORDS", "fields": ["title", "note"], "operator": "and", "fuzziness": "AUTO" } },
    { "multi_match": { "query": "WORDS", "fields": ["title.pieces", "note.pieces"], "operator": "and" } }
  ] } }
}
```

In `rank.json`, put this `query` in place of the one in `source`, change both `WORDS` to `{{words}}`, and measure again. It's 0.909, which is 10. Then search for `ring`: the coffee ring on Calculus is first, because it's a whole word. Restaurant English is second, because there's a ring in “Ordering”.

Ask before moving on: It went from 9 to 10. Is that proof that it's better?

Listen for: It's proof for one search, `rechenbuch kinder`. The pieces bring in more wrong ones as well, and none of the eleven tests for that. To know, we'd have to add searches like `ale` and see what they bring up.

**Step 4**

I run `es GET 'books/_explain/18?pretty' -d '{"query":{"match":{"title":"English"}}}'`. It's long. Only look at three places: `idf`, the `freq` inside `tf`, and `dl`.

The answer: “English” is in five of the eighteen titles, and `idf` is about 1.24. It appears once. The title is 1 word long, and the average is about 3.6. It's short, so it gets a lot of points.

Then, in `both.json`, change `title` to `title^3` and `title.pieces` to `title.pieces^3`, and search for `uni` before and after.

The answer: before, Calculus is first with 4.2, because its note says “First year of uni”. After it, with 2.0 and 1.7, come Junior English Grammar and Junior Programming with Blocks, because there's a `uni` in “Junior”. With titles counting three times, the two Junior books have 5.9 and 5.1, and Calculus is last. Somebody who's off to uni is shown the books for children first.

If I'm stuck: find one number for each of the three things. Which part of the book did each of them match in? Don't learn the formula by heart.

Ask before moving on: Where does the 3 come from?

Listen for: From trying things. That's why you have to measure it with the whole pile of searches, and not only because one of them looks better.

**Step 5**

Take the `^3` out again first. Then give me this outer layer, and the `query` from before goes inside it:

```json
"function_score": { "query": {}, "field_value_factor": { "field": "sold", "modifier": "log1p" } }
```

The answer: search for `English`, and Restaurant English goes from second to last of the five. It's only sold 5. The score for the eleven searches is still 0.909. It hasn't changed.

Be sure to cover: whatever sells badly gets seen less and less. So do new books.

For the BATSALEHERE sign, have me try the knife with the dictionary. `dic.json`:

```json
{ "tokenizer": "standard", "filter": ["lowercase", { "type": "dictionary_decompounder", "word_list": ["bat", "bats", "sale", "ale", "here"] }], "text": "BATSALEHERE" }
```

Run `es GET '_analyze?filter_path=tokens.token' --data-binary @dic.json`. It gives the whole sign, and then bats, ale and here. `sale` is on the list, and it still isn't in the answer.

If I'm stuck: leaving it as it is, and writing that down, is a decision too. With a dictionary, somebody has to add the new words. When it changes, the whole index has to be made again. A bigger dictionary usually comes as a plugin, and a service in the cloud won't always let you install one. No plugin was tried when this was written, so don't say it's sure to cut correctly.

Ask before moving on: How do you decide whether you need a dictionary?

Listen for: Take a pile of searches that went wrong from the real log, and see how many were wrong because of the cutting. If it's a lot, put one in, and then compare with the same pile.

### Quick check answers (for the AI only)

1. “notable”. It was meant to say that there's no table tennis.
2. No. “UK” only has two letters, so it doesn't make a piece.
3. Not fifty times. The more often it appears, the less each one adds, and a long description loses points as well.
4. Yes. What's already written down doesn't get cut again. You have to make a new index and send everything again.

### Common mistakes (for the AI only)

- Cutting one way when writing and another way when searching, so that they don't match.
- Comparing the `_score` of two different searches.
- Seeing one search in the wrong order, turning a weight up, and not going back to measure the others.
- Saying that with a dictionary it understands the language. It's still only cutting. It just cuts better.

### Explain it back

1. A customer searches for “ale” and gets a sale of bats. How do you explain it to the owner, and how do you decide whether to do anything?
2. In your own words: how do you search text where the words run together, and what does BM25 look at?

For the AI only:

1. There are no gaps on the sign, and the machine doesn't know where one word stops. Those three letters just happen to be next to each other. Count first how often that sort of thing is in the log and how many people it hurts, and only then decide about a dictionary.
2. I index the text twice, by small overlapping pieces so that it can be found, and by whole words so that better matches rank higher, then test it on real queries. BM25 looks at how often a term appears in a document, how rare it is across all documents, and how long the document is.

### Next

The copy that's used for searching, and how to keep it the same as the database.
