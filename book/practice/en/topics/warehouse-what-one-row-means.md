---
name: What does one row mean?
line: We took in three and a half thousand. The report says six. Every payment in it is real.
need: Can use JOIN, GROUP BY and sum, and have used WITH
time: 60 min
out: A fees table that says first what one row is, and a total that agrees with the bank
where: signup-db
checked: 2026-12-31
---
## Explanation

It’s a wedding, and somebody at the door wants to know how many came.

Forty-two, says the one looking after the cards and the presents. Ninety-six, says the one with the seating plan. A head comes round the kitchen door and says, ten tables and a half.

None of them has counted wrong. One’s counting households, one’s counting people, and one’s counting tables.

### Ask first, then count

The first thing to find out about any table is what one row means. Is a row a household, or a guest, or a table with eight chairs round it? People who work with data call this the grain. It sounds like sand, and that’s not far off: how fine is the finest thing in here?

You can carry on without asking. `count(*)` will always give you a number.

The way to find out is to say the whole sentence. “One row is one guest, in one seat, at this wedding.” If you can’t get to the end of the sentence, there are probably two kinds of thing mixed up in the table.

### Join them, and you’ve counted twice

Most of the trouble comes when you join tables. In the notebook of presents, a row is a household. On the seating plan, a row is a person. Join the two by household and you get one row for each person, and the household’s money has been copied out again for every one of them.

Have a look at it in Postgres. You don’t need to make any tables for this one. `VALUES` just writes a few rows on the spot:

```sql
WITH gifts (family, gift) AS (
  VALUES ('Costa', 800), ('Walt', 200), ('Byrne', 600)
), seats (family, guest) AS (
  VALUES ('Costa', 'Nick'), ('Costa', 'Anna'), ('Costa', 'Leo'), ('Walt', 'Walt'), ('Byrne', 'Maeve'), ('Byrne', 'Tom')
)
SELECT count(*) AS rows, sum(gift) AS gifts
FROM gifts JOIN seats USING (family);
```

It prints:

```text
 rows | gifts 
------+-------
    6 |  3800
(1 row)
```

They were given sixteen hundred altogether. Three Costas came, so their eight hundred was added three times, and that’s twenty-four hundred. There were two Byrnes, so their six hundred went in twice. The six people are right, and the thirty-eight hundred is wrong. Two numbers in one row, one of them right and the other not.

There’s only one reason. The presents are about households, and in this joined table a row is about a person. **Take a household’s number, add it up in a table with a row for each person, and it comes out too big.**

### Get them to the same size, then join

Suppose you want to know how many came from each household and what they gave. Then the answer ought to have one row for each household. The seating plan’s too fine for that, so count it up by household first. Now it has a row for each household as well, and you can join on the presents. Both sides are the same size, there are still three rows when you’re done, and nobody’s been copied out twice.

It’s add first, then join. Doing it the other way round, joining, then adding, then trying to get rid of the doubles, is a very well worn detour. `sum(DISTINCT gift)` looks clever, until two households both give six hundred and it takes them for one.

There’s another one that’s harder to spot. People go missing too. One household sent a present and couldn’t come, so they’re not on the seating plan. Join the two, and they’re gone, and their money with them. What was copied too often and what got lost sometimes come out about even, and then the total looks quite respectable. So don’t only look at the total. Pick one household and work it out by hand.

### Some numbers aren’t there in the finer one

How much did Anna Costa give? You can’t really say. That was from all of them.

It happens in business too. Somebody buys three things in one order and gets a hundred dollars off, and the hundred is off the whole order. But the boss wants to know what each thing sold for, after the discount. Then you have to decide on a way to split it, by price for instance, and write that down. When it’s split, add it up again. It has to be a hundred, not a cent more and not a cent less.

If you’d rather not split it, that’s fine too. Then say so: this number belongs to the order, and it doesn’t go down as far as each thing.

### Write it on the table

Where do you write the grain down? Where the table’s made. The primary key is the most honest way of saying it. If the key is (order number, subject), that says a row is one subject in one order, and if the same one turns up again, the database won’t let it in. Put a comment beside it as well, for people to read.

Then when somebody opens this table in six months, they can see straight away what they can count with it and what they can’t.

People were starting to leave. Somebody at the door wanted to know how many had gone. The one looking after the presents shut the notebook and said, I don’t do that one.

## Topic · What does one row mean?

### Before we start

1. Have you ever done a `JOIN` and ended up with more rows? How did you find out?
2. Think of a table you use a lot. Can you say what one row means, in one sentence?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The report says we received 5960, and the bank only has 3580**
> The last person wrote `money.sql`. What was due, the discounts and what was received are all in one query. Three numbers, and none of them's right.
> One order can have several subjects in it, and it can be paid in several goes. The discount's for the whole order.
> Done means: one row for each order, with what was due, the discount, what was received and what's still owing. And another table with the income for each subject. When the discount's been split between them, they add up to the total, to the cent.

The names and the money are made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_grain'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_grain` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_grain CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `grain`. If there's one already, choose another name. All of today's files go in it. `grain/seed.sql`:

```sql
SET search_path TO lesson_grain;
DROP TABLE IF EXISTS orders, items, payments CASCADE;

CREATE TABLE orders (order_id text PRIMARY KEY, student text NOT NULL, discount numeric(10, 2) NOT NULL);
CREATE TABLE items (order_id text NOT NULL, subject text NOT NULL, price numeric(10, 2) NOT NULL);
CREATE TABLE payments (order_id text NOT NULL, paid_on date NOT NULL, amount numeric(10, 2) NOT NULL);

INSERT INTO orders VALUES ('A1', 'Lin', 100), ('A2', 'Nadia', 0), ('A3', 'Joe', 200), ('A4', 'Priya', 0);
INSERT INTO items VALUES
  ('A1', 'English', 480), ('A1', 'Maths', 520),
  ('A2', 'Coding', 1200),
  ('A3', 'English', 480), ('A3', 'Coding', 1200),
  ('A4', 'Maths', 520);
INSERT INTO payments VALUES
  ('A1', '2026-03-01', 500), ('A1', '2026-04-01', 400),
  ('A2', '2026-03-02', 400), ('A2', '2026-04-02', 400), ('A2', '2026-05-02', 400),
  ('A3', '2026-03-05', 1480);
```

`grain/money.sql`, written by a colleague. Don't change it yet:

```sql
SET search_path TO lesson_grain;
SELECT sum(i.price) AS due, sum(o.discount) AS discount, sum(p.amount) AS received
FROM orders o
JOIN items i ON i.order_id = o.order_id
JOIN payments p ON p.order_id = o.order_id;
```

Run `psql -f grain/seed.sql`, then `psql -f grain/money.sql`.

### Quick checks

1. (Step 1) An order has two subjects and was paid in two goes. Join the three tables. How many rows does this order turn into?
2. (Step 2) Both tables have been added up to one row for each order, and then you join them. Can you still end up with more rows?
3. (Step 3) The discount's for the whole order. Can you say straight off how much was taken off English?

### Goals

- Say in one sentence what a row of a table is, and write that in the primary key and a comment.
- See which number got copied how many times in a join, and get both sides to the same size before joining.
- Split a number for the whole order between its subjects, so that it still adds up to the total.

### Leave out

Window functions, what to do about the odd cent when splitting money, numbers you can't add up across days, such as stock, and indexes.

### References

<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/>
<https://www.postgresql.org/docs/current/queries-table-expressions.html>
<https://www.postgresql.org/docs/current/queries-with.html>
<https://www.postgresql.org/docs/current/sql-comment.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Say what one row is in each of the three tables. Run `money.sql`, take out the `sum`, and look at every row after the join | I've said all three sentences to the end. I've seen 9 rows, and I can say why Lin's discount of 100 was counted four times, and why Priya's gone |
| 2 | Make `orders.sql`: add each one up to one row for each order first, then join | Four rows. Due 4400, discount 300, received 3580, still owing 520 |
| 3 | Make `subjects.sql`: build a table with one row for each subject in each order, split the discount by price, and add it up by subject | English 854.86, Maths 988, Coding 2257.14. Together they make 4100, exactly what was due less the discounts |
| 4 | Give the new table a primary key and a comment. Write the note about the change, and answer a review comment | If I put the same row in again, the database won't have it. The note has the three numbers before and after, and what was wrong with each |

### Tutor notes and answer key (for the AI only)

**Step 1**

Ask for the three sentences first, and don't touch the code. Orders: one row is one signup order. Items: one row is one subject in one order. Payments: one row is one payment.

`money.sql` prints 7280, 800 and 5960. Have me take out the `sum`, put `SELECT *` instead, see that there are 9 rows, and go through them order by order.

The essential point: Lin has two subjects and paid twice, and 2 times 2 is four rows. The prices and the payments were each copied twice, and the discount four times. Joe has two subjects, so the 1480 paid in one go was copied twice. Priya has never paid, and the `JOIN` dropped her order. Hints in order: look at A1 alone, and work out by hand what it should be. There's too much due. Is there anything in there that's too little?

Ask before moving on: What does one row mean in these 9 rows? Can you say it?

Listen for: “One subject in one order, along with one payment.” There's no such thing in the real world, so whatever you add up with it is wrong.

**Step 2**

Give the request only: at the end there's one row for each order. Whichever tables are too fine, add them up in a `WITH` of their own first, then join them to `orders`. Hints in order: `items` and `payments` get a `WITH` each, both with `GROUP BY order_id`. Priya only stays with a `LEFT JOIN`. Somebody who's never paid is empty, so `coalesce(paid, 0)`.

Count that there are four rows, then add one more statement for the totals.

Ask before moving on: Would `sum(DISTINCT p.amount)` do?

Listen for: No. Nadia paid three times, 400 each time, and it would count one of them. It's only right when they all happen to be different.

**Step 3**

Ask first: they want the income for each subject, less the discount. Lin's 100, how do you split that between two subjects? Have me decide on a way. This answer splits it by price.

Give the request only: make a table `signup_lines` with one row for each subject in each order, and columns for the order, the subject, the price, its share of the discount, and the net. Then add it up by subject, and compare with the total. Hints in order: work out the whole price of each order first, then `round(discount * price / order_total, 2)`. English is 480 − 48, plus 480 − 57.14. For the total, `SELECT sum(net)` against 4100.

Ask before moving on: An order has three subjects, 100 off, and all three cost the same. Each gets 33.33. What happens then?

Listen for: It adds up to 99.99, a cent short. You have to decide who gets that cent, the dearest subject for instance, and write it down. This time the numbers happen to come out even.

Does what was received go in this table? No. A payment is for the whole order, and to split it between subjects you'd have to decide on a way again. Nobody's asked for that today.

**Step 4**

The primary key is `(order_id, subject)`, and there's a `COMMENT ON TABLE … IS 'One row: one subject in one signup order'`. Have me put A1 English in again on purpose and read the error, `duplicate key value violates unique constraint`.

The note about the change is three to five sentences: what each of the three numbers was before and is now, how what was due and the discount came to be too big, how Priya got lost, and how the discount was split.

The review comment: “Why not join it all in one go and put a `GROUP BY` at the end? That saves writing two `WITH`s.” Have me answer it. Hints in order: after `GROUP BY order_id`, what do Lin's four rows add up to? Is there any order for which that way is right too?

Ask before moving on: Written that way, which orders happen to come out right?

Listen for: Only one with a single subject and a single payment, and of these four not one is like that. Nadia has one subject and three payments, so what was due comes out three times too big. `GROUP BY` adds up after the copying's been done, and by then it's too late.

### Quick check answers (for the AI only)

1. Four. Two subjects times two payments.
2. No, a row can match one other row at most. You can only lose the ones that don't match, and to keep those you use `LEFT JOIN`.
3. No. You have to decide on a way to split it between the subjects first.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `orders.sql`:

```sql
SET search_path TO lesson_grain;
WITH due AS (
  SELECT order_id, sum(price) AS price FROM items GROUP BY order_id
), paid AS (
  SELECT order_id, sum(amount) AS amount FROM payments GROUP BY order_id
)
SELECT o.order_id, o.student, due.price AS due, o.discount, coalesce(paid.amount, 0) AS received,
  due.price - o.discount - coalesce(paid.amount, 0) AS owing
FROM orders o
JOIN due USING (order_id)
LEFT JOIN paid USING (order_id)
ORDER BY o.order_id;
```

`subjects.sql`:

```sql
SET search_path TO lesson_grain;
DROP TABLE IF EXISTS signup_lines;
CREATE TABLE signup_lines (
  order_id text NOT NULL, subject text NOT NULL,
  price numeric(10, 2) NOT NULL, discount numeric(10, 2) NOT NULL, net numeric(10, 2) NOT NULL,
  PRIMARY KEY (order_id, subject)
);
COMMENT ON TABLE signup_lines IS 'One row: one subject in one signup order. The discount is split by price';

WITH totals AS (
  SELECT order_id, sum(price) AS total FROM items GROUP BY order_id
), shared AS (
  SELECT i.order_id, i.subject, i.price, round(o.discount * i.price / t.total, 2) AS discount
  FROM items i JOIN orders o USING (order_id) JOIN totals t USING (order_id)
)
INSERT INTO signup_lines SELECT order_id, subject, price, discount, price - discount FROM shared;

SELECT subject, sum(net) AS income FROM signup_lines GROUP BY subject ORDER BY income;
SELECT (SELECT sum(net) FROM signup_lines) AS all_subjects,
  (SELECT sum(price) FROM items) - (SELECT sum(discount) FROM orders) AS due_less_discount;
```

### Common mistakes (for the AI only)

- Trusting it because the number of rows is right. The rows can be right and the money still copied twice.
- Squashing the repeats with `DISTINCT`. What gets squashed is whatever happens to be equal, and that isn't the same as a repeat.
- Writing the delivery charge or the discount for a whole order into the row of every subject, without giving it another name. The next person comes along and adds it up.
- A table where some rows are an order and others are a total.

### Explain it back

The principal asks, “The report says we received 5960 and the bank only has 3580. Where's the money gone?” What do you say? And what's the grain of a table, and why does it matter?

For the AI only: no money's missing. The report copied out each payment once for every subject, so for anybody with two subjects it was counted twice. Add it up for each order first and then put it together, and it's 3580, the same as the bank. The grain is what one row stands for, such as one subject in one order. If I join tables with different grains, some amounts get repeated, so I add them up to the same grain before I join.

### Next

What happened goes in one table. Who, which day and which room go beside it.
