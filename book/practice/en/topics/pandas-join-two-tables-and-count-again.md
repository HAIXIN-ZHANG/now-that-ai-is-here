---
name: Join two tables, then count again
line: Eight signups went in to get their prices. Eleven rows came out.
need: Have done “A messy file: read it as it is first”
time: 55 min
out: An amount due that’s joined up with nothing extra and nothing missing, and a list of the signups with no price
where: python-practice
checked: 2026-12-31
---
## Explanation

Sunday night, and the bed’s covered in socks.

Grey goes with grey and stripes go with stripes. You get to the end and there’s one left over. It’s blue, with little boats on it. The other one isn’t in the washing machine, and it isn’t under the bed.

You have another look. In those two black pairs, one of the socks is navy.

### What do you match them on?

One table says who signed up for what, and another says what costs how much. To work out what’s due, you have to make one table out of the two. In pandas that’s `merge`. You take a column on one side and hold it against a column on the other, and where they match, the two are put together in one row. The column you match on is called the key.

When you’re matching socks, there’s something you don’t bother to say: each sock goes with one other sock. When you’re joining tables there’s something like that too, only this time you have to say it, because `merge` won’t think of it for you.

Here’s a small restaurant. On the left is what was ordered, and on the right are the prices. The laksa has gone up once, and both rows are still there:

```python
import pandas as pd

orders = pd.DataFrame({"table": [1, 1, 2, 3], "dish": ["laksa", "rice", "laksa", "iced tea"]})
menu = pd.DataFrame({"dish": ["laksa", "laksa", "rice"], "price": [18, 20, 3]})

joined = orders.merge(menu, on="dish")
print(joined)
print(len(orders), "things ordered,", len(joined), "rows after joining,", joined["price"].sum(), "dollars")
```

It prints:

```text
   table   dish  price
0      1  laksa     18
1      1  laksa     20
2      1   rice      3
3      2  laksa     18
4      2  laksa     20
4 things ordered, 5 rows after joining, 79 dollars
```

Two things have happened, and they pull in opposite directions.

The laksa has two rows on the menu, so every bowl was matched twice. It became two rows, and it’s been charged for twice. The iced tea isn’t on the menu. It didn’t match anything, so its row has gone.

Four rows became five, and that only looks like one out. If a single bowl of laksa had been ordered and nothing else had changed, three would have gone in and three would have come out. You’d think all was well.

### Say first how they go together

You can say that sentence out loud, and it’s called `validate`. `many_to_one` means that on the left there may be many rows for the same thing, and on the right only one row for each. If the right doesn’t keep to that, it stops on the spot:

`Merge keys are not unique in right dataset; not a many-to-one merge`

It doesn’t change the result. It just keeps watch for you. Prices, rooms, teachers, joining those on is nearly always this kind.

When it does stop, don’t rush over to the right-hand table and delete a row. Ask why there are two. Mostly the key isn’t enough. The name of the dish doesn’t tell you which day’s price it is. You need the dish and the date together to know a row when you see it.

### Don’t let the odd ones leave

By default `merge` keeps only what’s on both sides, which is called an inner join. If what you want is “everything that was ordered, whether there’s a price or not”, write `how="left"`. Not one row on the left goes missing, and what the right hasn’t got stays empty.

Add `indicator=True` and you get one more column, `_merge`, which says whether a row was on both sides or only on the left. The ones that were only on the left are the blue sock. Pick them out and go and ask how much the iced tea is.

`sum` steps over an empty price and doesn’t say so. So pick them out first, and add up afterwards.

### Then count again

How many rows before, and how many after. It’s the cheapest check there is. Then have a look at the money. If there was a total before you joined, it should still be the same total when you add it up after.

Sometimes there are supposed to be more. Match one person with the things they’ve bought, and one row does turn into several. Say that first as well, with `one_to_many`, and then see whether the extra ones are what you had in mind. What you don’t want is duplicates on both sides. Three rows against four, and twelve come out. That’s `many_to_many`, and it almost always means that something’s wrong.

### Keys that look alike may not be the same

They both look like `007`, but one’s text and the other’s a number, and they won’t join. If pandas sees numbers on one side and text on the other, it gives an error, and that’s the good case. If both are text and one of them has an extra space, it says nothing at all and doesn’t match a single row. So before joining, tidy the keys on both sides in the same way.

The other blue sock turned up later, inside the doona cover. By then the first one had been used to clean the windows.

## Topic · Join two tables, then count again

### Before we start

1. Have you done “A messy file: read it as it is first”?
2. Have you used `JOIN` in SQL, or `VLOOKUP` in Excel? Has one ever gone wrong?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Term 3 accounts: what's due is over two thousand dollars more than what came in**
> The signups are in `signups.csv` and the prices in `prices.csv`. The last person's `owed.py` says 6360 dollars are due. Accounts say that eight signups can't possibly come to that.
> Done means: each signup has exactly one row. The ones without a price are listed separately. The number of rows before and after joining is in the note.

The names and prices are made up.

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once.

Then see whether any names are taken: `ls signups.csv prices.csv no-price.csv owed.py owed_right.py test_owed.py`. You want `No such file` for all of them. If you already have one, give the new one another name and change it further down too.

Install the packages. This needs the internet, and it does no harm if they're installed already:

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

Open the folder in VS Code and make two files. **Copy them as they are, and don't tell me yet what's wrong with them.** `signups.csv`:

```text
id,name,subject,term
00401,Lin,English,T1
00402,Nadia,Maths,T1
00403,Joe,Maths,T3
00404,Priya,Coding,T3
00405,Theo,Maths,T3
00406,Mina,Physics,T3
00407,Colin,English,T3
00408,Asha,Physics,T3
```

`prices.csv`:

```text
subject,term,price
English,T1,480
English,T3,480
Maths,T1,520
Maths,T3,560
Coding,T3,1200
```

`owed.py`, left by a colleague. Don't change it yet:

```python
import pandas as pd

signups = pd.read_csv("signups.csv", dtype=str, keep_default_na=False)
prices = pd.read_csv("prices.csv", dtype=str, keep_default_na=False)
prices["price"] = prices["price"].astype(int)

table = signups.merge(prices, on="subject")
print("Due:", table["price"].sum(), "dollars")
```

Run it with `uv run python owed.py`. The results here came from pandas 3.1.2.

### Quick checks

1. (Step 1) The table on the right has two rows for Maths. How many rows does one Maths signup on the left turn into?
2. (Step 2) You wrote `validate="many_to_one"` and it didn't stop. Can you say that every row on the left found a match?
3. (Step 3) With a plain `merge`, and no Physics in the price table, where do the Physics signups go?

### Goals

- Before joining, say whether it's one to one, many to one or one to many, and put that in the code.
- See where extra rows come from, and where missing ones went.
- Pick out what doesn't match and don't let it disappear by itself.

### Leave out

Joining to the nearest row in time, three or more tables, joining inside a database, and tables too big to fit in memory.

### References

<https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html>
<https://pandas.pydata.org/docs/user_guide/merging.html>
<https://pandas.pydata.org/docs/user_guide/missing_data.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `owed.py`, then print the whole joined table. Count how often each signup number appears | I can say that 8 rows became 11: every English and Maths one turned into two, and the two for Physics have gone |
| 2 | Make `owed_right.py`. Add `validate` first and see it stop. Then find out which two columns to join on | I've seen `not a many-to-one merge`, and I can say why the subject alone isn't enough |
| 3 | Keep the Physics ones, and put them in `no-price.csv`. Work out the total for those with a price | Still 8 rows after joining. 6 have a price, 3800 dollars altogether. 2 have none |
| 4 | Write three tests, then the note about the change, and answer a review comment | All three pass. The note has the rows and the money before and after, and says that 3800 isn't the final number yet |

### Tutor notes and answer key (for the AI only)

If I haven't seen some piece of pandas before, just give me that line, explain it, and have me use it on my own column.

**Step 1**

Have me work it out by hand first: eight signups, and how much each. I'll get stuck at Physics. Remember that. `owed.py` prints 6360 dollars due. Have me add `print(table)`, and then `print(table["id"].value_counts())`.

The essential point: two things are wrong at once. Two for English and three for Maths were each matched with both terms' prices, which makes ten rows. Coding is one row. The two for Physics have gone. What was charged twice hides what was left out. Hints in order: look at `term_x` and `term_y`. Both tables have a term, nobody used it for matching, and so pandas kept both and renamed them. In which rows are those two different?

Ask before moving on: Could you just add a line at the end that removes duplicates by signup number?

Listen for: The number of rows would be right, but the price that's left is whichever came first, so Maths in term 3 would be charged at term 1's price. Physics still wouldn't be there. It went wrong while joining, not after.

**Step 2**

Give the request only: add `validate="many_to_one"` to the `merge`, see what it says and put it in my own words. Then work out which columns of the price table, taken together, pick out one row. Hints in order: go through `prices` by subject. Where do the two rows of the same subject differ? `on=["subject", "term"]`.

Ask before moving on: You could remove duplicate subjects from the price table and then join. There'd be no error either. What's the difference?

Listen for: That throws away term 3's prices to keep it quiet. When `validate` stops, it's saying that the key isn't enough, not that there are too many rows.

**Step 3**

Give the request only: every signup has to be there. Pick out the ones without a price and save them in `no-price.csv`, then add up the rest. Hints in order: `how="left"`. `indicator=True`, then the ones where `_merge` is `left_only`. The prices have turned into 480.0, because some are empty. Pick out the empty ones first, then `astype(int)`.

Add one more check at the end: if the number of rows after joining isn't the number of signups, `raise ValueError`.

Ask before moving on: Is that any use when there's already a `validate`?

Listen for: Yes, they look after different things. `validate` makes sure there aren't more, and `how="left"` makes sure there aren't fewer. If somebody changes the `left` one day, this is what shouts.

**Step 4**

Put the joining in `join(signups, prices)`, which hands back `priced, missing`. The three tests: one subject in two terms gets each term's own price. Anything without a price stays in `missing`. If the price table has two rows for the same subject and term, it has to stop. The third uses `pytest.raises(pd.errors.MergeError)`. Run `uv run pytest test_owed.py`. Take out `validate` and run it again, and the third should go red. Put it back.

The note about the change is three to five sentences: how 6360 came about, what was counted twice and what was left out. That it's 3800 now, and two for Physics have no price. And who has to supply that.

The review comment: “We look after the price table ourselves, it won't have duplicates. You can delete the `validate`.” Have me answer it. Hints in order: in term 1, was anything wrong with joining on the subject alone? What does it cost to keep it?

Ask before moving on: What came in is more than 3800. Where do you look first?

Listen for: At the two for Physics. They may have paid already, and it's only our table that has no price. For the review: in term 1 there was one row for each subject, and joining on the subject was right. It broke in term 3, and nobody had touched the code. Keeping it costs one word, and next time a price goes up, it shouts first.

### Quick check answers (for the AI only)

1. Two, one for each price.
2. No. It only looks at whether the keys on the right repeat. It doesn't care about rows that found no match.
3. They're gone, without a sound. You need `how="left"` to keep them.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `owed_right.py`:

```python
import pandas as pd

KEY = ["subject", "term"]


def join(signups, prices):
    table = signups.merge(prices, on=KEY, how="left", validate="many_to_one", indicator=True)
    if len(table) != len(signups):
        raise ValueError(f"{len(signups)} rows before joining, {len(table)} after")
    no_price = table["_merge"] == "left_only"
    table = table.drop(columns="_merge")
    priced = table[~no_price].astype({"price": int})
    return priced, table[no_price]


if __name__ == "__main__":
    signups = pd.read_csv("signups.csv", dtype=str, keep_default_na=False)
    prices = pd.read_csv("prices.csv", dtype=str, keep_default_na=False).astype({"price": int})
    priced, missing = join(signups, prices)

    missing.to_csv("no-price.csv", index=False, encoding="utf-8-sig")
    print(f"{len(signups)} signups, {len(priced)} with a price, {len(missing)} without")
    print(f"Those with a price come to {priced['price'].sum()} dollars")
```

`test_owed.py`:

```python
import pandas as pd
import pytest

from owed_right import join

signups = pd.DataFrame({"id": ["1", "2"], "subject": ["Maths", "Maths"], "term": ["T1", "T3"]})
prices = pd.DataFrame({"subject": ["Maths", "Maths"], "term": ["T1", "T3"], "price": [520, 560]})


def test_each_term_gets_its_own_price():
    priced, missing = join(signups, prices)
    assert priced["price"].tolist() == [520, 560]
    assert len(missing) == 0


def test_no_price_is_kept_aside():
    priced, missing = join(signups, prices[:1])
    assert priced["id"].tolist() == ["1"]
    assert missing["id"].tolist() == ["2"]


def test_two_prices_for_one_term_stops():
    with pytest.raises(pd.errors.MergeError):
        join(signups, pd.concat([prices, prices[:1]]))
```

After it runs, `no-price.csv` has 00406 Mina and 00408 Asha in it.

### Common mistakes (for the AI only)

- Leaving out `on`, so that it matches on every column the two have in common. That happens to be right today. Tomorrow both sides get a “note” column, and nothing matches at all.
- Seeing `_x` and `_y` after joining and just renaming them. They're saying that both sides have a column you didn't use for matching.
- Getting too many rows and squashing them back down by removing duplicates.
- Doing `fillna(0)` before adding up. No price has turned into free.
- The key's a number on one side and text on the other. Read both in with `dtype=str`.

### Explain it back

Accounts ask, “Why did you say 6360 last time and 3800 now?” How do you answer in three sentences? And after a join the total went up. What do you check?

For the AI only: last time both terms' prices were joined on, so every English and Maths signup was counted twice, and the two for Physics, which have no price, were lost. This time each signup only gets the price of its own term, and that makes 3800. The two for Physics get added once there's a price. After any join: compare the row counts before and after. If there are more, the key probably isn't unique on the other side. Then look for rows that found no match, because those can hide the problem.

### Next

A number for every month. If a month hasn't got one, is it zero, or did it never arrive?
