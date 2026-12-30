---
name: Postgres 自己会搜：词形、错字和中文
line: 换上全文搜索，救回两句，又弄丢两句。
need: 做过“LIKE 什么时候不够用”
time: 约 55 分钟
out: 一个中英文分开走、打错字会问一声的搜索
checked: 2026-12-31
---
## 讲解

邮局后面有间屋子，老周在里面分信，分了三十年。

信封上写 George Street，他放进乔治街那一格。写 George St.，也是那一格。写 GEORGE STR，还是那一格。没有人规定过地址该怎么写，可是到他手里，都变成同一个样子。

这就是他比 `LIKE` 多会的一样本事：先把字收拾成一个样子，再比。

### 先收拾，再比

Postgres 自己带着一位老周，叫全文搜索。`to_tsvector` 把一段话拆成词，每个词收成它最短的样子：

```sql
SELECT to_tsvector('english', 'Walking shoes for long walks');
```

```text
 'long':4 'shoe':2 'walk':1,5
```

`Walking` 和 `walks`，都成了 `walk`，在第 1 和第 5 个位置。`for` 不见了，这种到处都有的小词，它不收。

问的话也这样收拾一遍，用 `websearch_to_tsquery`，再拿 `@@` 去对。你打 `walked shoe`，它也找得到这双鞋。

它比的是词，不是字母。找 `cat`，不会再把 Education 拿给你。

收成的样子不一定是个真的词，`databases` 会变成 `databas`。不要紧，两边都这么变，就对得上。

### 先收拾好，放着

每次来问，再现收拾全店的书，太慢。可以加一列，把收拾好的存着，书名一改，它自己跟着变；再给这一列建一种叫 GIN 的索引。

普通的索引是一本书一行。GIN 反过来，是一个词一行，后面记着哪几本里有它。

### 没有空格的那一行

有一天来了一封信，上面写着：乔治街三百号。

老周看了半天。英文的地址，词和词中间有空格，他一眼就分得开。这一行从头到尾连着，他只好把整行当成一个词：

```sql
SELECT to_tsvector('english', '乔治街三百号 红色信箱');
```

```text
 '乔治街三百号':1 '红色信箱':2
```

于是你问“乔治街”，没有。要一个字不差地问“乔治街三百号”，才有。

这不是坏了，是 Postgres 自带的本事里，就没有给中文断词这一样。有人写了扩展来补，比如 zhparser 和 pg_jieba，要另外装，云上的数据库不一定让你装。装不了的时候，中文老老实实用 `LIKE`，英文用全文搜索，各走各的门，常常就够了。

### 打错的那个字

`Geroge Street`，谁都看得出是 George，手快了，两个字母换了位置。

全文搜索看不出，在它眼里是另一条街。这要靠另一个扩展 `pg_trgm`，它把词切成三个字母一段，看两边有几段一样：

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
SELECT word_similarity('Geroge', 'George Street');
```

打出来是 0.29 左右，满分是 1。看着很低，因为词短，换两个字母，就碰坏了好几段。它自带的门槛是 0.6，照那个来，这封信就退回去了。

门槛低一点呢，不相干的也进来了。所以老周有个规矩：拿不准的，不往格子里放。他在信封边上用铅笔写一行小字：

是不是 George St？

搜索框也该这样。猜的，就说是猜的，别混在找到的里面，一脸有把握的样子。

### 三个字才算一段

`pg_trgm` 还有一样用处，它能给 `LIKE '%…%'` 建索引，中间几个字也快。

只是它要三个字凑一段。你找的只有两个字，中文里偏偏满街都是两个字的词，它一段也凑不出，只能从头看到尾。

后来，那封“乔治街三百号”也送到了。老周不认得，隔壁窗口新来的小姑娘认得。她念了一遍，他拿铅笔，在旁边写上了 George。

## 主题 · Postgres 自己会搜：词形、错字和中文

### 开始前问

1. 上一个主题最后剩下哪四句没找到，各是什么原因？
2. 你做的东西里，搜索的人打中文多，还是英文多？

### 起始代码

“搜索”这一组共用一个文件夹 `books-search` 和里面那个数据库。打开终端，进到这个文件夹，跑下面这句，它会说连的是哪个库、里面有几本书：

```bash
source ./db.sh && echo 'SELECT current_database(), count(*) FROM books;' | db
```

看到 18，就通了。走 Docker 的，说容器没开（`is not running`），先敲 `docker start "$(cat container.id)"`。走 Postgres.app 的，再敲 `db < which.sql | diff made.txt -`，什么也没打出来才接着做。没有这个文件夹，或者不是 18 的，先去做这一组的第一个主题“LIKE 什么时候不够用”，再回来。下面会改表、加函数，别用在别人的库上。

上一个主题最后的 `find.sql` 应该是下面这样，不一样就换成它，再 `db < find.sql`，量一次是 7：

```sql
CREATE OR REPLACE FUNCTION find_books(words text)
RETURNS TABLE (id integer, title text)
LANGUAGE sql STABLE AS $$
  WITH parts AS (
    SELECT array_agg('%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%') AS ps
    FROM regexp_split_to_table(words, '\s+') AS w
    WHERE w <> ''
  )
  SELECT b.id, b.title
  FROM books AS b, parts
  WHERE b.title || ' ' || b.note ILIKE ALL (ps)
  ORDER BY (b.title ILIKE ALL (ps)) DESC, b.sold DESC, b.id
$$;
```

### 跳过小题

1. （第 1 步）书名是“葡萄牙语入门”，全文搜索用 `english`，搜“葡萄牙语”，找得到吗？
2. （第 2 步）换了新的找法，还是 60 句对 45 句，能不能说“没有变化”？
3. （第 4 步）客人搜“吉他”，店里没有，把最像的三本当成结果端出来，有什么不好？
4. （第 5 步）给 `LIKE '%…%'` 建了 `pg_trgm` 的索引，搜“日语”还是慢，为什么？

### 学完能做到

- 用 Postgres 的全文搜索，让英文的单数复数、各种词形都找得到。
- 说得出它为什么不会给中文断词，手上有什么办法。
- 打错字的时候问一声“是不是”，不把猜的当成找到的。

### 不讲

装中文分词的扩展、词离得多近怎么算分、按意思找。

### 依据

[Postgres：全文搜索怎么用](https://www.postgresql.org/docs/current/textsearch-controls.html)、[Postgres：全文搜索的表和索引](https://www.postgresql.org/docs/current/textsearch-tables.html)、[Postgres：pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用 `to_tsvector('english', …)` 看四段话：`Database Basics`、`databases`、“高二数学 同步练习”、“AI 入门：它是怎么猜的” | 说得出 `databas` 是怎么来的；说得出为什么问“数学”，它会说没有 |
| 2 | 加一列 `tsv` 和它的索引，`find_books` 整个换成全文搜索，再量 | 还是 7 句；列出救回来的两句，弄丢的两句 |
| 3 | 中文照旧用 `ILIKE`，没有中文的用全文搜索，再量 | 9 句；上面弄丢的两句回来了，救回来的两句还在 |
| 4 | 加一个 `close_books`，一本也没找到时才用，问一声“是不是” | `pyhton` 问的是 Python 那本；`guitar` 什么也不猜；说得出 `physics` 猜出了什么，为什么只能说是猜 |
| 5 | 凑到二十万本，用 `EXPLAIN` 看三句各走没走索引，删掉凑数的，回这张票 | 三句两快一慢，说得出慢的那句为什么；写下索引占多少，和剩下的那一句要靠什么 |

### 清理

- 接着做这一组的，都留着。不做了，照第一个主题的“清理”删，只删自己建的那一个。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`to_tsvector` 把一段话拆成词，收成一个样子，后面的数是第几个词。
- 提示：① 建一个 `look.sql`，四句 `SELECT to_tsvector('english', '…');`。 ② 看中文的那两行，一共拆成了几个词？ ③ 引号里的就是它认得的词，一个字不差才算。
- 参考答案：`'basic':2 'databas':1`；`'databas':1`；`'同步练习':2 '高二数学':1`；`'ai':1 '入门':2 '它是怎么猜的':3`。
- 过关前问：“微积分 上册”，搜“微积分”找得到，又是为什么？
- 参考答案：书名里刚好有个空格，把它隔开了。碰巧，靠不住。

**第 2 步**
- 给他 `index.sql`，不用他写。说扩展已经有了的 `NOTICE` 不是报错：

  ```sql
  CREATE EXTENSION IF NOT EXISTS pg_trgm;
  ALTER TABLE books ADD COLUMN tsv tsvector
    GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || note)) STORED;
  CREATE INDEX books_tsv ON books USING gin (tsv);
  CREATE INDEX books_letters ON books USING gin ((title || ' ' || note) gin_trgm_ops);
  ```

- 必讲：`GENERATED ALWAYS AS … STORED` 是自己会跟着变的一列，书名改了，不用另外去更新。这里的 `'english'` 要写出来，不写就看数据库的设置，那样建不了这一列。
- 再只说要求，请他改 `find_books`。提示：① 条件是 `b.tsv @@ websearch_to_tsquery('english', words)`。 ② 先后先看 `ts_rank(…)`，再看 `sold`。 ③ 改完整张表再量。
- 参考答案：

  ```sql
  CREATE OR REPLACE FUNCTION find_books(words text)
  RETURNS TABLE (id integer, title text)
  LANGUAGE sql STABLE AS $$
    SELECT b.id, b.title
    FROM books AS b
    WHERE b.tsv @@ websearch_to_tsquery('english', words)
    ORDER BY ts_rank(b.tsv, websearch_to_tsquery('english', words)) DESC, b.sold DESC, b.id
  $$;
  ```

- 答案：救回 `AI` 和 `databases`；弄丢“数学 高二”和“雅思”。“雅思备考用”连着，被当成一个词。
- 过关前问：老板只看总数，说：“还是 7，白换了。”你怎么说？
- 参考答案：换掉了两句，不是没变。英文好了，中文坏了，说明这两样要分开走。

**第 3 步**
- 只说要求，他写。提示：① `words ~ '[一-龥]'` 是问“里面有没有汉字”。 ② `WHERE CASE WHEN … THEN … ELSE … END`。 ③ 上一个主题拆词的 `parts` 还要用。
- 参考答案：

  ```sql
  CREATE OR REPLACE FUNCTION find_books(words text)
  RETURNS TABLE (id integer, title text)
  LANGUAGE sql STABLE AS $$
    WITH parts AS (
      SELECT array_agg('%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%') AS ps
      FROM regexp_split_to_table(words, '\s+') AS w
      WHERE w <> ''
    )
    SELECT b.id, b.title
    FROM books AS b, parts
    WHERE CASE WHEN words ~ '[一-龥]'
               THEN b.title || ' ' || b.note ILIKE ALL (ps)
               ELSE b.tsv @@ websearch_to_tsquery('english', words) END
    ORDER BY (b.title ILIKE ALL (ps)) DESC, b.sold DESC, b.id
  $$;
  ```

- 必讲：这是一条粗规矩。`[一-龥]` 只管常用的汉字，日文假名、韩文都不在里面。“AI 入门”这种混着的，走的是 `ILIKE`。
- 过关前问：剩下的两句是哪两句，全文搜索为什么都帮不上？
- 参考答案：`pyhton`，它不认得错字；“小朋友学写代码”，书上没有这几个词。

**第 4 步**
- 先请他跑：`SELECT word_similarity('pyhton', 'Python 编程：从零开始');`，看是多少，再和 0.6 比。
- 给他 `close.sql`：

  ```sql
  CREATE OR REPLACE FUNCTION close_books(words text)
  RETURNS TABLE (id integer, title text, alike real)
  LANGUAGE sql STABLE AS $$
    SELECT b.id, b.title, word_similarity(words, b.title) AS alike
    FROM books AS b
    WHERE word_similarity(words, b.title) >= 0.25
    ORDER BY alike DESC, b.sold DESC, b.id
    LIMIT 3
  $$;
  ```

- 请他拿几个词去试：`databse`、`marathn`、“少儿编成”、`guitar`、`physics`、`cooking`。
- 必讲：`physics` 会猜出 Database Basics，0.38，比 `pyhton` 对的那本还高。没有一条线能把对的和错的全分开，所以它只能用来问“是不是”，不能混进结果里。0.25 是照这十八本试出来的，换一家店要重试。
- 提示：① 先看 `find_books` 有没有。 ② 一本也没有，才去叫 `close_books`。 ③ 页面上写“没有找到 pyhton，是不是要找 Python？”，让他自己点。
- 过关前问：`score.sql` 要不要把它也算成找到？
- 参考答案：别混在一起。另记一栏：“问对了几句”。混着算，改低门槛就能刷高成绩。

**第 5 步**
- 用第一个主题的 `fill.sql` 凑二十万本，这回会慢一点，因为两个索引也要跟着写。再给他 `plan.sql`：

  ```sql
  EXPLAIN ANALYZE SELECT id FROM books WHERE tsv @@ websearch_to_tsquery('english', 'databases');
  EXPLAIN ANALYZE SELECT id FROM books WHERE title || ' ' || note ILIKE '%微积分%';
  EXPLAIN ANALYZE SELECT id FROM books WHERE title || ' ' || note ILIKE '%编程%';
  SELECT relname, pg_size_pretty(pg_relation_size(oid)) FROM pg_class WHERE relname LIKE 'books%';
  ```

- 答案：第一句走 `books_tsv`；第二句走 `books_letters`；第三句是 `Seq Scan`，两个字凑不出三个一段。写这份 prompt 时试的那次，前两句 3 毫秒以内，第三句约 55 毫秒。表 33 MB，两个索引 19 MB 和 51 MB。
- 必讲：`find_books` 里那种 `ILIKE ALL (ps)`，写的时候不知道要找什么，这个索引它用不上，试的时候还是要一百多毫秒。要它快，得由程序把每个词拼成单独的 `ILIKE $1`。
- 量完就删：`DELETE FROM books WHERE id > 100000;`，再量一次，还是 9。
- 过关前问：索引比表还大，要不要留？
- 参考答案：看有没有人慢。只有几千本的，两个都可以先不要。每加一本书，索引都要跟着改。

### 跳过小题的答案（只给 AI 看）

1. 找不到。“葡萄牙语入门”连着，被当成一个词。要么用 `LIKE`，要么另外断词。
2. 不能。可能救回五句，又弄丢五句。要一句一句对着看。
3. 客人以为店里就这些，或者以为搜索坏了。没有就说没有，猜的另外写。
4. 三个字才凑得成一段，“日语”只有两个。

### 常见错误（只给 AI 看）

- 看到 `websearch_to_tsquery` 这么方便，就把中文也交给它，不再量。
- 用 `to_tsquery` 直接接客人打的字，中间有空格就报错。`websearch_to_tsquery` 不会。
- 建索引写 `english`，查的时候写 `simple`，两边收拾得不一样，对不上。
- 把自带的 0.6 当成对的，然后说 `pg_trgm` 没用。
- 数据库的语言设置是 `C`，中文切出来是空的，`pg_trgm` 对中文就不管用。先跑一次 `SELECT show_trgm('少儿编程');` 看看。

### 讲清楚

1. 有人说“Postgres 支持全文搜索，中文搜索也就解决了”，你补哪一句？
2. 英文试一句：What does Postgres full-text search add, and where does it stop?

答案要点（只给 AI 看）：

1. 它自带的按空格和标点拆词，中文连着写，会变成一整个词。要另装分词，或者中文走 `LIKE`。
2. It matches word forms and ranks results, and a GIN index keeps it fast. It doesn't fix typos, it doesn't know synonyms, and out of the box it can't split Chinese into words.

### 下一个主题

按意思找：全比一遍，还是抄近路。
