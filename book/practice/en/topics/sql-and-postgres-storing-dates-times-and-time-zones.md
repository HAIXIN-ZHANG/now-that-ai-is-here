---
name: Storing dates, times and time zones
line: Ten in the morning, you both said. Neither of you said whose.
need: Create a table and write a WHERE
time: 45 min
out: A timetable that’s right whichever city you read it in
where: signup-db
checked: 2026-12-30
---
## Explanation

You’ve moved to Melbourne. You and your grandmother in Singapore agree to have a video call every Sunday at nine in the morning.

The first Sunday you ring on the dot. She picks up straight away, hair done, lovely blouse. Halfway through she yawns. You look at the window behind her. It’s still dark out there.

It’s six o’clock where she is. She’s been up since five and didn’t like to say.

Nine o’clock isn’t a moment. It’s what the clock on the wall looks like, and every city has its own clock on its own wall.

### One moment, a lot of clocks

What there’s only one of is the instant she picked up. The clock in Melbourne said nine and the one in Singapore said six, and they were both talking about that.

The whole world has agreed on one ruler to measure by. It’s called UTC. Melbourne is eleven hours ahead of it in summer and ten in winter. Singapore’s eight ahead all year round. Mark that instant on the ruler, and anybody who wants to know can turn it into what their own wall says.

Postgres has two kinds of column for times. The names look alike, and this is where they differ.

- `timestamp` copies down what the wall says. “10 January, 9 o’clock.” It doesn’t mind whose wall.
- `timestamptz` records the instant. In full it’s `timestamp with time zone`.

The second name’s a bit misleading. It doesn’t remember which zone you were in. It works out where the time falls on the ruler, keeps that, and forgets all about whether you said Melbourne or Singapore. When you take it out, it shows you the time in whatever zone your connection’s using.

```sql
SET timezone = 'Asia/Singapore';
SELECT timestamptz '2027-01-10 09:00 Australia/Melbourne' AS january,
       timestamptz '2027-04-11 09:00 Australia/Melbourne' AS april;
```

The January one comes out as 6 o’clock in Singapore and the April one as 7. It’s nine in Melbourne both times. But your grandmother gets another hour in bed, because daylight saving ends in Melbourne at the start of April.

For anything that’s already happened, when it was ordered, when it was paid for, when it was changed, always use `timestamptz`.

### Give it bare numbers and it has to guess

If you store `'2027-01-10 09:00'` with nothing after it, the database takes that as nine o’clock in the connection’s zone. Your computer’s on Melbourne. The server is most likely on UTC. The same line, run in both, gets stored eleven hours apart, and neither one complains.

So give it the zone as well. The safest way to write it from a program is `2027-01-09T22:00:00Z`. The `Z` at the end is UTC. `toISOString()` in JavaScript gives you exactly that. In Python use one that knows its zone, `datetime.now(timezone.utc)`.

It goes wrong the other way too. Put a time with `+11` into a `timestamp` column and there’s no error. It just quietly throws the `+11` away.

### Name the city, not the number

`+11` only tells you how far ahead it is at the moment. `Australia/Melbourne` stands for a whole set of rules. Which day the clocks go forward, which day they come back, every time it’s been changed in the past. Abbreviations are worse. CST is one time in the United States, and in China people use it for quite another.

With a city’s name, showing it somewhere else is one step.

```sql
SELECT timestamptz '2027-01-09 22:00:00+00' AT TIME ZONE 'Asia/Singapore' AS singapore_clock;
```

`AT TIME ZONE` works in two directions, and they’re opposites. Give it an instant and it hands you what the wall says in that city. Give it what a wall says and it hands you the instant. Check which one you’re holding before you use it. Otherwise you convert it once too often, and people have ended up most of a day out that way.

### Seven days isn’t always 168 hours

You ring once a week. When’s the next call? It’s easy to write that as add 168 hours. Most weeks that’s fine. On the weekend the clocks change, nine in Melbourne turns into eight, or ten.

What you meant was the same time next week. So add seven days to the date and leave the clock alone.

If something hasn’t happened yet and goes by the local clock, it’s best to store three things. Which day, what the wall will say and which city. Turn that into an instant when you need one. The rules for changing the clocks are made by people, and people change them. Work it out today and store the answer, and if the rules are different next year, your instant’s still sitting in the old place while everybody else has left the house by the new clock.

### Some things never had a time

A birthday’s a birthday. Use `date`. Store it as midnight on that day, look at it from another zone and it’s a day early, which pleases nobody.

“How many orders today?” is a time zone question as well. Whose today? Settle on a city, then mark both ends. From the start of today up to, but not including, the start of tomorrow, with `>=` and `<`. Don’t use `BETWEEN`. It counts the far end too, so an order at exactly midnight is on the books for both days.

| What you see | Most likely |
|---|---|
| Out by exactly eight, ten or eleven hours | The zone was left off, or it’s been converted once too often |
| A birthday’s a day early | A day was stored as a moment |
| Out by an hour for half the year | The zone was written as a fixed `+10` and didn’t follow daylight saving |

## Topic · Storing dates, times and time zones

### Before we start

1. Has a time zone ever made you miss something, or turn up early?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

Make `time.sql`. The same time goes into two kinds of column. The five signups below have their times in UTC.

```sql
DROP TABLE IF EXISTS ts_sessions, ts_signups;

CREATE TABLE ts_sessions (
  id integer PRIMARY KEY,
  course text NOT NULL,
  starts_plain timestamp NOT NULL,
  starts_at timestamptz NOT NULL
);

INSERT INTO ts_sessions VALUES
  (1, 'English', '2027-02-06 10:00+11', '2027-02-06 10:00+11');

CREATE TABLE ts_signups (
  id integer PRIMARY KEY,
  student text NOT NULL,
  created_at timestamptz NOT NULL
);

INSERT INTO ts_signups VALUES
  (1, 'Lin', '2027-02-05 12:30Z'),
  (2, 'Joe', '2027-02-05 13:30Z'),
  (3, 'Priya', '2027-02-05 22:00Z'),
  (4, 'May', '2027-02-06 12:59Z'),
  (5, 'Omar', '2027-02-06 13:00Z');
```

Run `psql -f time.sql`. The school is in Melbourne, which is on daylight saving in February, 11 hours ahead of UTC. `Z` means UTC.

### Quick checks

1. (Step 1) On the same day, one row stores `10:00+10` and another `08:00+08`, both as `timestamptz`. Are they equal if you compare them with `=`?
2. (Step 2) A session at 10 in the morning in Melbourne on 10 July was stored as `2027-07-10 10:00+11`. What time does somebody in Melbourne see?
3. (Step 3) For “signups on 6 February”, what's wrong with `BETWEEN` midnight on the 6th `AND` midnight on the 7th?
4. (Step 4) Perth doesn't change its clocks. For a session there every Saturday at ten, will adding 168 hours go wrong?

### Goals

- Store a moment as `timestamptz`, and say what it keeps and what it doesn't.
- Show a time for one city, and count by one city's day.
- Store future weekly sessions as a day, a clock time and a city, so they aren't an hour out when the clocks change.

### Leave out

Rules for repeating calendar events, choosing a time on the front end, and leap seconds.

### References

<https://www.postgresql.org/docs/current/datatype-datetime.html>
<https://www.postgresql.org/docs/current/functions-datetime.html#FUNCTIONS-DATETIME-ZONECONVERT>
<https://www.iana.org/time-zones>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `zones.sql`. Run `SET timezone = 'Australia/Melbourne';` and look at `ts_sessions`, then do the same with `'Asia/Shanghai'` | `starts_plain` is 10:00 both times. `starts_at` is 10:00 once and 07:00 once. I can say which column is wrong for somebody in Shanghai |
| 2 | Without changing the connection's zone, list what the wall says at that moment in Melbourne, Perth and Shanghai, in one statement | 10:00, 07:00 and 07:00. I can say why I didn't just take off three hours |
| 3 | Count the signups on 6 February in Melbourne, then on 6 February in UTC | Melbourne has 3, Joe, Priya and May. UTC has 2, May and Omar. I can say which day the one at exactly 00:00 belongs to |
| 4 | Coding is every Saturday at 10 am in Melbourne. Work out the moment for 2 October and 9 October 2027, first by adding 168 hours, then from a day, a clock time and a city | Adding 168 hours makes the 9th 11:00. The other way it's still 10:00, and in UTC the two are 2 October 00:00 and 8 October 23:00 |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess which column changes when the zone does. `timestamp` copies what the wall says and quietly dropped the `+11`. `timestamptz` keeps the moment in UTC and converts to the connection's zone to show it. It doesn't remember the original zone. Hints in order: is there a `+11` or `+08` after the time? What time does somebody in Shanghai need to join? Which column tells them? `SET timezone` only affects this connection, so it's fine in a file and changes nothing elsewhere.

Ask before moving on: Should you also store which city the user is in?

Listen for: If you want to show times for their city, store a city name with the user. Each record doesn't need it.

**Step 2**

`AT TIME ZONE 'city'` takes a moment and gives what the wall says in that city. If I've never written one, show another example: `SELECT now() AT TIME ZONE 'Europe/Paris';`. A city's name brings its daylight saving rules with it. Perth has none, so it's `+8` all year, and its name is `Australia/Perth`. Hints in order: use `starts_at`, not `starts_plain`. Put all three in one `SELECT` and name each. There's no `+08` after the result because it's now just what a wall says.

Ask before moving on: Why not take off three hours?

Listen for: From April, Melbourne goes back to `+10` and it's only two hours ahead of Shanghai. A fixed three would be wrong.

**Step 3**

Give the request and not the syntax. Have me turn the five UTC times into Melbourne times on paper first. In order they're 5 February 23:30, 6 February 00:30, 6 February 09:00, 6 February 23:59 and 7 February 00:00. Use `>=` for the start and `<` for the end: `created_at >= timestamptz '2027-02-06 00:00 Australia/Melbourne' AND created_at < timestamptz '2027-02-07 00:00 Australia/Melbourne'`. Hints in order: for UTC, change the city to `UTC`. Omar is at exactly midnight on the 7th, so that's the 7th. Try `BETWEEN` and see who else turns up. `(created_at AT TIME ZONE 'Australia/Melbourne')::date = '2027-02-06'` is right too and easy to read, but it can't use an ordinary index on `created_at`.

Ask before moving on: The manager is in Melbourne and the report says “6 February, 2 signups”. What will they say?

Listen for: That some are missing. A report should say whose day it goes by. The school's city is a sensible default.

**Step 4**

Start with adding hours.

```sql
SET timezone = 'Australia/Melbourne';
SELECT timestamptz '2027-10-02 10:00 Australia/Melbourne' + interval '168 hours' AS plus_hours;
```

Early on 3 October 2027 the clocks in Melbourne go forward an hour, so that week only has 167 hours. A weekly session follows the clock on the wall, not a stopwatch. Then have me make a table called `ts_weekly` with `day date`, `start_time time` and `zone text`, put in two rows and work it out. Hints in order: `day + start_time` gives what the wall says. Follow it with `AT TIME ZONE zone` to get the moment. To see UTC, put `SET timezone = 'UTC';` in front. One way to write it is `SELECT day, (day + start_time) AT TIME ZONE zone AS starts_at FROM ts_weekly ORDER BY day;`. `+ interval '7 days'` gives 10:00 too, but it goes by the connection's zone. On a UTC connection it turns into 11:00 in Melbourne again. Have me try it. To finish, `DROP TABLE ts_sessions, ts_signups, ts_weekly;`. They're all practice tables.

Ask before moving on: For sessions two years away, why not work out the moment now and store it?

Listen for: Daylight saving rules change. With the day, the clock time and the city you can work it out again and still be right. If you need it for sorting or reminders, store the result in another column and recalculate if the rules change.

### Quick check answers (for the AI only)

1. Yes, they're the same instant. It doesn't keep which zone you wrote.
2. 9. Melbourne is `+10` in July, so the number that was typed in is an hour out.
3. It includes the far end, so a signup at exactly midnight on the 7th is counted on two days.
4. Not as things are. But people make the rules, and if Perth ever changes its clocks it will. Store the date, the clock time and the city all the same.

### Common mistakes (for the AI only)

- Seeing a time that's eleven hours out and adding or subtracting 11 in the code. Find out whether it was stored wrong or shown wrong, or it'll be wrong again in winter.
- Using `AT TIME ZONE` twice, so it gets further and further away.
- Storing a birthday or a start date as `timestamptz`, so it's a day out somewhere else. If it has no time, use `date`.
- Right on my computer and wrong once it's deployed. The two have different default zones, so always include one with a time.

### Explain it back

Somebody says their reminder came an hour early. It used to be fine and it's only been like this for two weeks. Where do you look first? What does `timestamptz` actually store?

For the AI only: Most likely the clocks have changed. See whether the code has a fixed `+10` or `+11`, or adds 168 hours to find the next one. Use the city's name and the local clock time instead. It stores a single moment, kept in UTC. It does not remember the original time zone. It only converts when it reads and shows the value.

### Next

Stop here for now. That's the whole SQL and Postgres list. Keep `signup-db`, because the list on designing tables carries on with it.
