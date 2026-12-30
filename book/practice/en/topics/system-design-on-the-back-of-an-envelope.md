---
name: The back of an envelope: is that a lot, or not much?
line: The man doing the meatballs asked for a wedding card envelope and wrote four lines on it.
need: Being able to read simple SQL and use a terminal, with Docker on your computer
time: about 50 min
out: Half a page of sums that says what fills up first and when, and a real table to check them against
where: design-lab
checked: 2026-12-31
---
## Explanation

There’s a wedding on Saturday, in a country hall that was never meant to hold this many. The tables go out the side door, across the grass and a fair way onto the oval.

The bride’s father asks the man who’s doing the food how much mince to buy. The man asks for an envelope off one of the cards, turns it over and borrows a pen.

Forty tables, ten to a table, four hundred. Three meatballs each, twelve hundred. You get forty out of a kilo, so thirty kilos.

He hands the envelope back and says, get thirty-five.

It took less than a minute.

### It isn’t exact. It’s just not wrong by a nought

Whether four hundred and twenty turned up on the day, or three hundred and ninety, doesn’t matter. What matters is that he didn’t say three kilos, and he didn’t say three hundred.

You often need this kind of sum for a website. A million visits a day sounds terrifying, until you work it out by the second and it’s a dozen or so. One record is a few dozen characters and sounds like nothing, and a year later it might have filled the disk. Go by feel and you can be wrong either way, and usually not by double. By a hundred times.

It helps to have a few easy numbers to hand:

| What | Roughly |
|---|---|
| A day | 86,400 seconds. Call it a hundred thousand |
| A million times a day | A dozen or so a second, on average |
| The busiest time | Often five or ten times the average. Depends on the business |
| A connection that says 100 Mb | That’s bits. Divide by eight, and it’s a bit over ten MB a second |

A lot of people have come unstuck on that last one. A small b is a bit and a capital B is a byte, and they’re eight times apart.

### Four cameras

A block of flats wants four cameras at the front gate and wants to keep thirty days. The manager asks what size disk to buy.

It says on the box that each camera is 2 megabits a second:

```js
const cameras = 4;
const megabits = 2; // megabits per second, each
const days = 30;

const perDay = (megabits / 8) * 86400 / 1000; // GB
console.log('one camera, one day:', perDay, 'GB');
console.log('four cameras, thirty days:', (cameras * days * perDay) / 1000, 'TB');
```

It prints:

```text
one camera, one day: 21.6 GB
four cameras, thirty days: 2.592 TB
```

When you tell the manager, don’t say 2.592. Say “a bit under three terabytes, so buy a four”. Those three figures after the point came out of “about 2 megabits”. The finer you write them, the truer they look.

### Write it one step at a time, so somebody can find your mistake

The envelope has four lines with one number on each, and each comes from the line above. The bride’s father has a look and says, we’re doing twelve to a table. The man crosses out the ten and goes down the page again, and that’s all it takes.

If all it said was “thirty-five kilos”, nobody would know where to start.

So write down three kinds of number: the ones somebody told you, the ones you looked up, and the ones you guessed. Then see which guess moves the answer most when you change it, and go and find out about that one first. Whether you get forty meatballs out of a kilo or forty-four, never mind. How many to a table, go and ask.

### Ask what runs out first

Mince isn’t all you need out there on the oval. How many burners are there, how many plates, are there enough chairs? You can get the mince exactly right, but if there’s only one pan, the first ten tables have finished while the other thirty are still waiting.

A machine has a few things like that as well: how fast it can work things out, how much memory it’s got, how much fits on the disk, how much the network can send in a second. Do a rough line for each, pick out the one that runs out first, and spend your thinking on that. For the others write “not for ages” and move on.

### Then put some of the real thing on the scales

There’s one thing you’ll never find by sitting and thinking, and that’s what you left out.

The first time he ever did a wedding, he says, he worked it out just like this, and the meat was spot on. They were ready to start frying when he noticed he hadn’t counted the oil.

So when you’ve done the sums, take the number you trust least, make a small amount of the real thing and weigh it. Make one day of data and see how much room it takes. Record ten minutes and see how big the file is. If it’s ten or twenty per cent off the paper, fine. If it’s several times out, that’s good news as well. Better today than on the day.

There were four and a half kilos of mince left over from the wedding. That wasn’t very accurate, was it, says the bride’s father.

The man says, there’ll be a dozen people here tomorrow morning stacking chairs. What were you going to give them for breakfast?

## Topic · The back of an envelope: is that a lot, or not much?

### Before we start

1. Have you ever had a disk or the memory fill up when it was fine the day before?
2. How many visits a day does a website you've built get, roughly? If you've never looked, guess. Guessing's fine.

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

```text
COLD-12  Temperatures from the freezer trucks. Will they fit on the server?

We've got three hundred freezer trucks. Each one's getting a thermometer in
the back that reports every ten seconds: which truck, what time, how many
degrees, and where it is.
It's in the customer's contract that every single reading is kept for two
years. If they ever say the fish thawed, we have to be able to show them.
Five people in dispatch will look at it. They click on a truck and see its
temperature for the last hour.
The server we've got has 180 GB free. Will it fit? If not, what do we buy?
The order goes in on Friday. We might be at six hundred trucks by spring.
Graham
```

The trucks, the people and the numbers are all made up.

### Starting code

Run `docker version` first. You should see a part called Server. If you don't, open Docker. You'll need 2 GB free on your computer, because today we really are going to make over two million rows.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `size` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/size
```

```bash
cd design-lab/size
```

See whether anybody's using the name `design-pg`:

```bash
docker ps -a --filter name=design-pg
```

If there's only a line of headings, nobody is. If there's one already, don't start it and don't delete it. Choose another name, and change it everywhere below. Then start a Postgres. The first time, it has to be downloaded, a few hundred MB, so the AI should ask you before that:

```bash
docker run --name design-pg --network none -e POSTGRES_HOST_AUTH_METHOD=trust -d postgres:18-alpine
```

It hasn't got a password, so it hasn't got a network either. With `--network none` nobody outside can connect, and the only way in is `docker exec`. Never run a real database like this.

Wait a few seconds and run this. When you see `accepting connections`, it's ready:

```bash
docker exec design-pg pg_isready -U postgres
```

Create `day.sql`. It makes one whole day of readings, and it's for step 2:

```sql
DROP TABLE IF EXISTS readings;

CREATE TABLE readings (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  truck integer NOT NULL,
  at timestamptz NOT NULL,
  celsius real NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL
);
CREATE INDEX readings_truck_at ON readings (truck, at);

INSERT INTO readings (truck, at, celsius, lat, lng)
SELECT truck, at, -18 + random() * 2, -34 + random(), 150 + random()
FROM generate_series(timestamptz '2026-12-01 00:00+10', timestamptz '2026-12-01 23:59:50+10', interval '10 seconds') AS at,
     generate_series(1, 300) AS truck;

VACUUM ANALYZE readings;
```

Create `size.sql`. That's the scales:

```sql
SELECT count(*) AS rows,
       pg_size_pretty(pg_table_size('readings')) AS data,
       pg_size_pretty(pg_indexes_size('readings')) AS indexes,
       round(pg_total_relation_size('readings') / count(*)::numeric) AS bytes_per_row
FROM readings;
```

Then make an empty `envelope.md`. All your sums go in there. Do the sums first. Don't run anything yet.

### Quick checks

Think of a gym for all of these. It has two thousand members. Each time somebody taps in at the door, that's one row, and they're kept for five years.

1. (Step 1) Roughly how many rows a day, and how many a second? Nobody comes twice a day, so write down your guess first.
2. (Step 1) Working things out, memory, disk or network: which one runs out first on this machine? Or are they all fine?
3. (Step 2) The numbers in one row add up to 20 bytes. Does one row take up 20 in the table?
4. (Step 3) The owner says five years is too long, and could we just keep how many times each person came each month? What do you ask first?

### Goals

- Use round numbers to work out, on half a page, how many rows a day, how many a second, and how big two years is.
- Say which part of a machine runs out first, and roughly when.
- Make one real day of data to check against, and find out what the paper left out.

### Leave out

How to set up partitions, how to move old data out, databases made for time series, and what disks cost in the cloud.

### References

- [Google SRE: turning a design into numbers](https://sre.google/workbook/non-abstract-design/)
- [Postgres: how things are laid out on a page](https://www.postgresql.org/docs/current/storage-page-layout.html)
- [Postgres: functions that measure size](https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-DBSIZE)
- [Postgres: how many bytes each kind of number takes](https://www.postgresql.org/docs/current/datatype-numeric.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | No computer. Work out rows a day, rows a second, bytes in a row, and how big two years is. Then one line each for working things out, memory, disk and network | Every number in `envelope.md` says whether it was told, looked up or guessed. There's a line that says “it fits” or “it doesn't” |
| 2 | Make a whole day with `day.sql` and weigh it with `size.sql` | You've written down how big a row really is and how many times the paper that is, and you can say what the extra is |
| 3 | Try two ways of saving space with `smaller.sql`, and weigh each one | A table with three rows: how big for a day, how big for two years, what's lost |
| 4 | Write Graham a short letter: does it fit, what to buy, and why. Then answer Nina's comment. Clean up at the end | The letter has five numbers at most, and one line on which number would mean doing the sums again |

### Tutor notes and answer key (for the AI only)

Don't type `day.sql`, `size.sql` or the `smaller.sql` in step 3 out again. Have me copy it from the prompt I pasted.

**Step 1**

Explain first: round numbers all the way. A day's a hundred thousand seconds, so once every ten seconds is ten thousand times.

If I want to run some SQL straight away, have me write a number down first. It doesn't matter if it's wrong. With nothing written down, I can't see what I left out.

One way to do it: 300 trucks × ten thousand = three million rows a day. That's a bit high, and it doesn't matter. Thirty rows a second. One row: truck 4, time 8, temperature 4, the two coordinates 8 each, and an ID, 8. 40 bytes. Three million × 40 = 120 MB a day. Two years is 730 days, so about 90 GB.

So on paper 180 GB is enough, with half of it still empty. Don't tell me yet that this number's going to more than double.

One line for each of the four: writing thirty rows a second is very little. Five people looking is even less. An hour of readings is only 360 rows, so memory and network are fine for ages. The disk's what runs out first.

If I'm stuck: how many times a day does one truck report? What type is each column? Look up how many bytes it takes in the last link in the references. How many times a day do those five people in dispatch click? Is it even a number worth counting?

Ask before moving on: Thirty a second is the average. Should we multiply it by five or ten for the busiest time?

Listen for: Not by that much. The trucks report by the clock, the same day and night. There is one kind of busy to think about, though: a truck loses reception for half an hour, and when it's back, everything it saved up arrives at once.

**Step 2**

Run:

```bash
docker exec -i design-pg psql -U postgres < day.sql
```

```bash
docker exec -i design-pg psql -U postgres < size.sql
```

The first time, it mentions that `readings` doesn't exist. That isn't an error. PowerShell on Windows doesn't understand `<`, so use Git Bash.

This is what it measured when this was written. Mine should be very close:

```text
  rows   |  data  | indexes | bytes_per_row 
---------+--------+---------+---------------
 2592000 | 189 MB | 134 MB  |           131
```

131, and the paper says 40. That's over three times. It's 323 MB a day and 230 GB in two years, so 180 isn't enough any more.

The extra is three things. Have me guess first: in front of every row there are twenty-odd bytes that say who wrote it and whether it still counts. Each row also needs a little slot of its own on the page. And the two indexes together are getting on for the size of the table.

Be sure to cover: this is only the table. The database's own log, the backups and any other tables aren't in this number.

If I'm stuck: what's `data` divided by the number of rows? How does that compare with 40? What are the `indexes` there for? Which of the two indexes does nobody in today's ticket need?

Ask before moving on: The paper was out by three times. Was step 1 a waste of time?

Listen for: No. The number of rows was right, thirty a second was right, and so was the disk running out first. Even the one that was wrong, we can only see where it went wrong because it was written down.

**Step 3**

Create `smaller.sql`:

```sql
DROP TABLE IF EXISTS slim, five_minutes;

CREATE TABLE slim (
  truck integer NOT NULL,
  at timestamptz NOT NULL,
  celsius real NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  PRIMARY KEY (truck, at)
);
INSERT INTO slim SELECT truck, at, celsius, lat, lng FROM readings ORDER BY id;

CREATE TABLE five_minutes (
  truck integer NOT NULL,
  since timestamptz NOT NULL,
  coldest real NOT NULL,
  warmest real NOT NULL,
  PRIMARY KEY (truck, since)
);
INSERT INTO five_minutes
SELECT truck, date_bin('5 minutes', at, '2026-01-01') AS since, min(celsius), max(celsius)
FROM readings GROUP BY truck, since ORDER BY since, truck;

VACUUM ANALYZE slim, five_minutes;

SELECT name, count, pg_size_pretty(bytes) AS one_day, pg_size_pretty(bytes * 730) AS two_years
FROM (
  SELECT 'readings' AS name, (SELECT count(*) FROM readings), pg_total_relation_size('readings') AS bytes
  UNION ALL SELECT 'slim', (SELECT count(*) FROM slim), pg_total_relation_size('slim')
  UNION ALL SELECT 'five_minutes', (SELECT count(*) FROM five_minutes), pg_total_relation_size('five_minutes')
) AS t ORDER BY bytes DESC;
```

Run it the same way as in the last step. `slim` leaves out the ID and uses truck and time together as the primary key, so there's one index fewer. `five_minutes` only keeps the coldest and the warmest for every five minutes.

What it measured:

```text
     name     |  count  | one_day | two_years 
--------------+---------+---------+-----------
 readings     | 2592000 | 323 MB  | 230 GB
 slim         | 2592000 | 247 MB  | 176 GB
 five_minutes |   86400 | 7552 kB | 5384 MB
```

`slim` is a quarter smaller and hasn't lost a single reading. There's another good thing about it: if the same truck reports twice for the same second, the second one can't get in.

`five_minutes` is a great deal smaller, but the contract says every single reading. It can't replace the others. It can sit beside them, for looking at a whole month quickly.

If I'm stuck: read that line about the contract again. Is the gap between 176 and 180 enough? Have you multiplied in the line about spring?

Ask before moving on: The indexes take up so much. Could we drop them all?

Listen for: No. Without one, when dispatch clicks on a truck, it has to read the whole table from one end to the other. On that Mac, with one day in it, that took about thirty milliseconds, and with the index a tenth of one. With two years in there, it's seven hundred and thirty times as much to read.

**Step 4**

One way to do it: with six hundred trucks, two years of `slim` is 352 GB. You can't fill a disk to the top. Leave thirty per cent empty and you need a bit over 500 GB, so buy 1 TB. The backup goes somewhere else, not squeezed onto the same disk.

Or buy 500 GB now, and say plainly that it'll need more when they get to six hundred. Both are right. It depends which one Graham would find more of a nuisance. He can find out the prices himself. Don't quote any.

You play Nina and leave one comment: “Just use what we've got, and deal with it when it's full. Disks might even be cheaper by then.”

Be sure to cover: she's half right. If we don't buy one today, the trucks still run. But the moment it's full, new readings can't be written, and they're exactly what the customer wants. If we do want to wait, fine. Work out which day it lasts until, and set an alarm for when it's seventy per cent full.

If I'm stuck: 180 GB, 247 MB a day, how many days is that? And with six hundred trucks? Graham doesn't know what an “index” is. Can we do without the word? Which number did you guess?

Ask before moving on: Should the letter say “100 bytes a row”?

Listen for: No need. He wants to know whether it's enough, what to buy, and by when. The working goes underneath for anyone who'd like to see it.

To finish: only delete the `design-pg` that we made today. This line deletes it and the data in it together, and there's no getting it back. If the name was changed, use that one:

```bash
docker rm -f -v design-pg
```

### Quick check answers (for the AI only)

1. About half of them come, a thousand rows. A day's a hundred thousand seconds, so that's well under one a second. The busy time is the hour or two after work, and even that's only ten or so a minute.
2. They're all fine for ages. Five years is under two million rows, a few hundred MB. Write “not for ages” and move on.
3. No, it's several times that. We haven't counted what goes in front of each row, or the indexes.
4. Ask who it's kept for, and what they look at. When a member comes in and says “I definitely came that day”, a number for the month can't tell you.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `envelope.md`:

```text
Told: 300 trucks, every 10 seconds, every reading kept for two years.
      Might be 600 trucks by spring
Looked up: time 8 bytes, temperature 4, two coordinates 8 each, truck 4, ID 8
Guessed: every truck reports twenty-four hours a day

300 × 10,000 = three million rows a day, 30 a second
40 bytes a row, 120 MB a day, 90 GB in two years
      ← weighed it: 131 bytes, 230 GB in two years
Working things out: writing 30 rows a second, not for ages
Memory: 360 rows at a time, not for ages
Network: not for ages
Disk: this is what runs out first

Without the ID: 247 MB a day, 176 GB in two years. 352 GB for 600 trucks
```

To Graham: “The disk we've got won't hold two years. Three hundred trucks need about 180 GB for that, which would fill it to the brim, and with six hundred it's 350. Please buy a 1 TB one, and a separate one for the backup. Every single reading is kept, so the contract's fine. If we go past six hundred trucks, or they start reporting every five seconds, let me know, because I'll have to work it out again.”

To Nina: “I thought about that too. With three hundred trucks it's full in seven hundred-odd days, and with six hundred it's one year. On the day it's full the new readings can't get in, and they're the one thing in the contract. If we do buy later, I'll set an alarm that goes off at seventy per cent. Would that do?”

### Common mistakes (for the AI only)

- Spending ten minutes working out 8,640 × 300 × 730 to the last digit, and then putting down 10 for the size of a row without looking.
- Mixing up bits and bytes.
- Getting 176, with a disk of 180, and saying it fits.
- Seeing that `five_minutes` is the smallest and choosing it, and forgetting the contract.
- Taking how fast it is with one day in it and promising it'll be that fast in two years. Today we weighed how big it is, not how quick.

### Explain it back

1. Take a minute and tell Graham: why did it fit on paper, when really it doesn't?
2. In your own words: how do you estimate storage for a new feature?

For the AI only:

1. On paper we only counted the numbers in each reading. It's like counting the fish and not the boxes and the ice. The database wraps something round every single one, and it keeps an index as well, like the one at the back of a book, so dispatch can click and see it straight away. With the wrapping and the index it's over three times as much.
2. I start with rows per day: how many things, how often. I multiply by bytes per row, then by how long we keep it. That gives me a rough number on paper. Then I load one real day and measure it, because indexes and row overhead usually make it a few times bigger. I leave some headroom, and I write down which assumption would change the answer.

### Next

You've done the sums, and you can afford one machine. How far does one machine go before it can't cope?
