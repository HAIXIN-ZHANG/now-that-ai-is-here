---
name: A number for every month, and the month without one
line: A report on twelve months, with two of them missing. Nobody noticed.
need: Have done “A messy file: read it as it is first”
time: 55 min
out: A report with all twelve months in it, that can tell “it’s zero” from “it never arrived”
where: python-practice
checked: 2026-12-31
---
## Explanation

There’s a rain gauge in the yard. Grandpa goes out to look at it every morning, then comes in and writes it in the book.

Monday, three millimetres. Tuesday, zero. Wednesday’s blank. Thursday, zero. Friday, twelve.

So it didn’t rain on Wednesday either, I said. On Wednesday, said Grandpa, I was at your auntie’s.

### One’s missing, and you can’t see it

To add things up by month in pandas you use `groupby`. It puts the rows of each month in a pile and gives you one number for each pile. The thing to know is that it only knows the months that are in the table. If there isn’t a single row for a month, it won’t write you a zero. It has no idea that there is such a month.

A flower shop has kept its books for a few months. In April it was shut for painting, and there wasn’t one sale:

```python
import pandas as pd

table = pd.DataFrame({
    "date": pd.to_datetime(["2026-01-05", "2026-01-20", "2026-02-14", "2026-03-08", "2026-05-10"]),
    "sold": [80, 120, 900, 400, 700],
})
by_month = table.groupby(table["date"].dt.to_period("M"))["sold"].sum()
print(by_month)
print("Average for a month:", by_month.mean())

every = pd.period_range("2026-01", "2026-05", freq="M")
full = by_month.reindex(every)
print(full)
print("With April as zero:", full.fillna(0).mean())
```

It prints:

```text
date
2026-01    200
2026-02    900
2026-03    400
2026-05    700
Freq: M, Name: sold, dtype: int64
Average for a month: 550.0
2026-01    200.0
2026-02    900.0
2026-03    400.0
2026-04      NaN
2026-05    700.0
Freq: M, Name: sold, dtype: float64
With April as zero: 440.0
```

The first table steps straight from March to May and doesn’t say a word. Make a line chart of it and there’ll be a straight line from March to May, as if April had sold more than five hundred as well.

So write the list of months yourself, from this one to that one, with none left out, and hold the numbers against that. `period_range` writes the list and `reindex` holds the numbers against it. Whatever has no match stays empty. That empty box is the place where you should go and look.

### There are two kinds of empty

In April the shop was shut. That’s zero, a real one. You can write it down, and the average should count it.

There’s another kind. Nobody’s sent that month’s file yet, or it came and never got loaded. You don’t know how much was sold. Write zero, and you’re telling them, on their behalf, that they didn’t sell a thing.

After a `groupby` those two look the same. You can’t see it from the numbers. Something else has to tell you: a list of the files received, which month, and on what day. It came and there’s nothing in it: zero. It didn’t come: you don’t know. So write “not received”, and don’t think up a number for it.

The average changes with it. A month you don’t know isn’t part of the division, but next to the average it has to say how many months it’s for.

There’s another average that’s even easier to get wrong. In January there were two customers, and they spent a hundred each on average. In February there were twenty, and they spent forty-five each. What did a customer spend on average over the two months? Add a hundred and forty-five, divide by two, and it’s seventy-two fifty. But twenty-two people spent eleven hundred altogether, and that’s fifty each.

What went wrong is that February’s twenty people were given the same weight as January’s two. Once something’s been averaged, you can’t average it again. Go back to the original rows, add from the start and divide from the start. A monthly report that keeps the total and the number of people is much more use than one that only keeps the average.

### This month isn’t over

It’s the twentieth of December, and December looks as if it’s down by a third. It isn’t down. It isn’t over.

The last month in a report is nearly always like that. Leave it out, or write “up to the 20th” beside it, or compare it with the first twenty days of last December. If you don’t, somebody will ask you every single month why it’s dropped again.

### Cut it two ways, and it still has to add up

Often there’s one more layer. Months down the side, subjects across the top. In pandas that’s `pivot_table`. List everything both ways, for the same reason as before.

After that there’s a cheap check. Add it up across, add it up down, and add up the original table. The three have to be the same. Cutting it up doesn’t make any more money, or any less. If they’re different, there are probably a few rows with no month or no subject, and grouping has quietly dropped them again.

Later on Grandpa went away again and asked the neighbour to look after the rain gauge. When he came back he opened the book. Zero, every day. There was half a tube of water in the gauge.

## Topic · A number for every month, and the month without one

### Before we start

1. Have you done “A messy file: read it as it is first”?
2. In the reports you've seen, was there ever a month with nothing in it? What did it say there?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Fees for every month of the year, for the principal**
> The last person's `months.py` says 1310 dollars in an average month. The principal looked at it and asked, “Even in the month we were closed?”
> Every month the rooms send in a file, and when it arrives somebody makes a note in `received.csv`.
> Done means: all twelve months are there. Where it's zero it says zero, and where nothing came it says not received. The average says how many months it's for. And it adds up to the same as the original, to the dollar.

The money and the dates are made up.

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once.

Then see whether any names are taken: `ls fees.csv received.csv report.csv months.py year.py test_year.py`. You want `No such file` for all of them. If you already have one, give the new one another name and change it further down too.

Install the packages. This needs the internet, and it does no harm if they're installed already:

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

Open the folder in VS Code and make two files. **Copy them as they are, and don't tell me yet what's wrong with them.** `fees.csv` has the fees for a whole year:

```text
date,subject,fee
2026-01-08,English,480
2026-01-15,Maths,520
2026-02-03,English,480
2026-02-10,Coding,1200
2026-03-02,Maths,520
2026-03-20,English,960
2026-04-07,Coding,1200
2026-05-11,English,480
2026-05-18,Maths,1040
2026-06-01,English,480
2026-08-24,Coding,2400
2026-09-01,Maths,1560
2026-10-13,English,960
2026-12-02,Maths,520
2026-12-09,,300
```

`received.csv` says which months' files have arrived:

```text
month,received
2026-01,2026-02-01
2026-02,2026-03-01
2026-03,2026-04-02
2026-04,2026-05-01
2026-05,2026-06-01
2026-06,2026-07-01
2026-07,2026-08-01
2026-08,2026-09-01
2026-09,2026-10-01
2026-10,2026-11-02
2026-12,2026-12-20
```

`months.py`, left by a colleague. Don't change it yet:

```python
import pandas as pd

table = pd.read_csv("fees.csv", parse_dates=["date"])
by_month = table.groupby(table["date"].dt.month)["fee"].sum()

print(by_month)
print("Average for a month:", round(by_month.mean()), "dollars")
```

Run it with `uv run python months.py`. The results here came from pandas 3.1.2.

### Quick checks

1. (Step 1) There isn't a single row for July. Does `groupby` give it a zero?
2. (Step 2) July and November are both empty. How do you know which of them is zero?
3. (Step 3) You group by subject. Where does the row with no subject go?

### Goals

- List the months that ought to be there yourself, so that the missing ones show.
- Tell “it's zero” from “we don't know”, and say what each does to an average.
- Add up across, down and altogether, to see whether grouping has dropped any rows.

### Leave out

Charts, weeks and quarters, comparing with last year, time zones, and allowing for the seasons.

### References

<https://pandas.pydata.org/docs/user_guide/groupby.html>
<https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex.html>
<https://pandas.pydata.org/docs/reference/api/pandas.period_range.html>
<https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html>
<https://pandas.pydata.org/docs/user_guide/missing_data.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `months.py` and count the months. Work out what its average was divided by | I can say that July and November are missing, and that 1310 comes from dividing by 10 |
| 2 | Make `year.py` and write `monthly`: list all twelve months, and check each against `received.csv` to say how it stands | July is 0. November is empty and says “not received”. December says “up to 12-20” |
| 3 | Cut it once more, months by subjects. Add up across, down and altogether | All three come to 13100. I can say where the 300 dollars nearly went |
| 4 | Write three tests, then three sentences for the principal, and answer a review comment | All three pass. The three sentences have the average, how many months it's for, and which month hasn't arrived |

### Tutor notes and answer key (for the AI only)

If I haven't seen some piece of pandas before, just give me that line, explain it, and have me use it on my own column.

**Step 1**

Have me guess first how many rows it will print, then run it. The essential point: `groupby` only knows what's in the table. Ten rows, so the average was divided by 10. Hints in order: months go from 1 to 12, so which ones aren't there? Multiply the average by 10 and compare it with everything added up.

Ask before moving on: In July the school was closed and there wasn't a single payment. What should the average be divided by?

Listen for: That depends on the question. If it's “how much comes in during an average month of the year”, July counts, because zero is a month too. If it's “an average month when we're open”, it doesn't. Either is fine, as long as it says which.

**Step 2**

Give the request only: `monthly(table, received)` hands back a table with twelve rows, showing the month, the fee and how it stands. That last one says “received”, “not received” or “up to 12-20”. Hints in order: `every = pd.period_range("2026-01", "2026-12", freq="M")`. After `sum`, `reindex(every)`, and don't fill the empty ones yet. `every.astype(str).isin(received["month"])` is a column of true and false, and only the ones that arrived and are empty get a 0. If the day it arrived is still inside that month, the month isn't over. Turn both into a `Period` and compare them.

Nobody knows whether there was any money in November, so that box stays empty, in the CSV as well, and the column beside it says why.

Ask before moving on: Why not put 0 everywhere and write “not received” beside it?

Listen for: When somebody else takes the table and calculates with it, they mostly don't look at the column beside it. An empty box trips them up. A 0 blends in.

**Step 3**

Give the request only: use `pivot_table` with months down the side, subjects across the top and `aggfunc="sum"`. Then work out three totals, and stop if they're different. Run it first, and the table comes to 12800, which is 300 short. Have me find the row.

Hints in order: on the ninth of December the subject's empty. Grouping dropped the group with nothing in it. Do `fillna("no subject")` first and it gets a column of its own. You can also write `dropna=False`, but then the column's called `NaN`, which isn't clear to anybody reading it.

Ask before moving on: Can you count that 300 as English?

Listen for: No guessing. Put it under “no subject”, where the total comes out right, and go and ask about December's file.

**Step 4**

The three tests: a month that arrived with nothing in it is 0. One that didn't arrive is empty, not 0. The totals across and down match the original, and money without a subject isn't dropped. Run `uv run pytest test_year.py`. Then change the line that fills in 0 to `fillna(0)` and run it again. The second should go red. Put it back.

The three sentences for the principal use none of our words. They have to say what the average is and how many months it's for, that November hasn't arrived and who we're waiting for, and that December only goes up to the 20th.

The review comment: “Just put last month's number in for November. A report with a hole in it looks bad.” Have me answer it. Hints in order: what will the principal do with that number? When the real one does come, who remembers to change it?

Ask before moving on: What's the average now?

Listen for: 13100 divided by 11, about 1191 dollars. It's for eleven months, November isn't in it, and December isn't over. For the review: put in somebody else's number, and nobody can tell which boxes are real. If there has to be an estimate, give it a column of its own that says so, and how it was made.

### Quick check answers (for the AI only)

1. No, it doesn't know there is a July. List all the months yourself and hold the numbers against that.
2. Look at the list of files received. It arrived with nothing in it: zero. It didn't arrive: nobody knows.
3. It's dropped, without a sound. The total is short by that row.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `year.py`:

```python
import pandas as pd

EVERY = pd.period_range("2026-01", "2026-12", freq="M")


def monthly(table, received):
    fees = table.groupby(table["date"].dt.to_period("M"))["fee"].sum().reindex(EVERY)
    arrived = received.set_index("month")["received"].reindex(EVERY.astype(str))
    arrived.index = EVERY

    state = pd.Series("received", index=EVERY)
    state[arrived.isna()] = "not received"
    for month, day in arrived.dropna().items():
        if pd.Period(day, freq="M") == month:
            state[month] = "up to " + day[5:]

    fees = fees.mask(fees.isna() & arrived.notna(), 0)
    return pd.DataFrame({"fee": fees, "state": state}).rename_axis("month")


def by_subject(table):
    table = table.assign(month=table["date"].dt.to_period("M"), subject=table["subject"].fillna("no subject"))
    grid = table.pivot_table(index="month", columns="subject", values="fee", aggfunc="sum", fill_value=0)
    totals = {int(grid.sum(axis=0).sum()), int(grid.sum(axis=1).sum()), int(table["fee"].sum())}
    if len(totals) != 1:
        raise ValueError(f"The three totals are different: {totals}")
    return grid


if __name__ == "__main__":
    table = pd.read_csv("fees.csv", parse_dates=["date"])
    report = monthly(table, pd.read_csv("received.csv", dtype=str))
    report.to_csv("report.csv", encoding="utf-8-sig")
    print(report)
    known = report["fee"].dropna()
    print(f"{known.sum():.0f} dollars altogether, {known.mean():.0f} in an average month, for {len(known)} months")
    print(by_subject(table))
```

`test_year.py`:

```python
import pandas as pd

from year import by_subject, monthly

table = pd.DataFrame({
    "date": pd.to_datetime(["2026-01-08", "2026-12-09"]),
    "subject": ["English", None],
    "fee": [480, 300],
})
received = pd.DataFrame({
    "month": ["2026-01", "2026-07", "2026-12"],
    "received": ["2026-02-01", "2026-08-01", "2026-12-20"],
})


def test_received_and_empty_is_zero():
    assert monthly(table, received).loc["2026-07", "fee"] == 0


def test_not_received_is_not_zero():
    row = monthly(table, received).loc["2026-11"]
    assert pd.isna(row["fee"])
    assert row["state"] == "not received"


def test_money_without_a_subject_is_still_counted():
    assert by_subject(table).to_numpy().sum() == 780
```

### Common mistakes (for the AI only)

- Grouping with `dt.month`, so that the Januaries of two years are added together. Use `to_period("M")`, which keeps the year.
- Starting with `fillna(0)`. After that nobody can tell which box is a real zero.
- Averaging the monthly averages to get one for the year. The months don't all have the same number of signups, so work it out again from the original rows.
- A line chart that draws straight across the empty month.
- Comparing the last month with the one before when it isn't over, and saying it's dropped.

### Explain it back

The principal asks, “Why is November empty? Didn't anybody come?” What do you say? And a month is missing from a report. Is that a zero?

For the AI only: it isn't that nobody came. November's file hasn't been sent in yet, so nobody knows how much it was. We've asked, and it goes in when it comes. July is the one that's zero: that file arrived, and there were no fees in it. In general, not necessarily. If the data arrived and there were no records, it's zero. If it never arrived it's unknown, and should be shown as missing.

### Next

Load these files into Postgres. Run it twice, and there's still only one of everything.
