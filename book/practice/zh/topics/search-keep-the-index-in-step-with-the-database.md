---
name: 搜索那一份，怎么跟数据库保持一样
line: 数据库改好了，搜索那边还是昨天的价钱。
need: 做过“中文怎么拆，谁排在前面”
time: 约 60 分钟
out: 一套断了能补、乱了能重建的同步，和一个对账的办法
checked: 2026-12-31
---
## 讲解

剧团有个提词员，姓乔。演员忘了词，她在幕布后面轻轻念半句，就接上了。

她手上有一本台词，跟导演那本一模一样。至少第一天是。

导演爱改。排练到一半，喊一声：“第三场，‘再见’改成‘明天见’！”

演员听见了，乔老师也听见了，拿笔改了。

### 喊一声，会漏

有一天她出去接电话，回来的时候，已经改过三处。谁也没有想起来告诉她。

那天晚上，演员卡在第三场。她念：“再见。”

台下没有人知道错了。台上的两个人，愣了两秒。

数据库和搜索引擎，就是这两本台词。程序先改数据库，再喊一声搜索那边，平时都好好的。可是第二声没有喊到呢？对面刚好在重开，网络断了一下，程序自己倒了。数据库改好了，搜索不知道，也没有人知道它不知道。

倒过来也不行：先改搜索，数据库没有改成，搜索里就有了一本没有的书。

### 夹子

后来，导演旁边多了一个铁夹子。规矩是：改剧本的那一笔，和写进夹子的那一张，要一起做完。没有写条子的，不算改过。

乔老师接完电话，从夹子上拿下来，一张一张照着改。改好一张，撕掉一张。

这叫 outbox，就是数据库里多一张排队的表。改书和写条子，在同一个事务里，要么都有，要么都没有。搜索那边停了一晚上也不要紧，条子都在，开了接着送。

### 送两次，来晚了

她改完一张，还没来得及撕，又有人叫她。回来看见条子还在，又改了一遍。

“再见”改成“明天见”，改两遍，还是“明天见”。所以条子上要写改成什么样，不要写“往后加一句”。加两遍，就真的多一句。

还有一种更难看出来的。第 41 张掉在地上，第 42 张先送到了，过一会儿，有人把第 41 张捡起来给她。照着改，就改回去了。

所以每一张都有号码。她在书边上记着，这一句改到第 42 张了。拿来一张 41 的，看一眼，不要。

### 总有对不上的那天

条子写得再好，也有人不守规矩，直接在她那本上划了一笔。所以隔些日子，要两本拿来，从头对一遍。

对出来差得太多，就不补了，重抄一本。抄的时候，戏还要演，她还是用旧的那本。新的抄好了，两本一换，再把抄的这几天夹子上攒下的条子，照着补一遍。

换只是一下子的事。台下谁也没有看见。

首演那天，乔老师一句也没有念，大家都没忘词。谢幕的时候，导演把她拉到台上。

她手上还拿着那个夹子，空的。

## 主题 · 搜索那一份，怎么跟数据库保持一样

### 开始前问

1. 你手上有没有一份东西，抄在两个地方？上次发现它们不一样，是谁发现的？
2. 搜索引擎停一个晚上，你的客人还能做什么？

### 起始代码

先把两样都开起来，看一眼没有连错，再往下做：

```bash
docker start "$(cat container.id)" "$(cat es.id)" && source ./db.sh && source ./es.sh
```

等十几秒：

```bash
es GET '?filter_path=cluster_name,version.number' && echo 'SELECT current_database(), count(*) FROM books;' | db
```

看到 `docker-cluster` 和 18 就通了。数据库走 Postgres.app 的，只开后面那一个。没有这些的，先做这一组前面的主题。

这一次，索引不直接叫 `books`，叫 `books_1`，外面挂一块牌子，叫 `shop`。程序只认牌子。`all.sql`，把现有的都抄一份：

```sql
\set QUIET on
\pset tuples_only on
\pset format unaligned
SELECT json_build_object('index', json_build_object('_id', id, 'version', 0, 'version_type', 'external_gte'))
  || E'\n' || json_build_object('title', title, 'note', note, 'sold', sold)
FROM books ORDER BY id;
```

`first.json`，挂牌子：

```json
{"actions":[{"add":{"index":"books_1","alias":"shop"}}]}
```

`books.json` 用上一个主题的。照次序跑：

```bash
es PUT books_1 --data-binary @books.json
```

```bash
db < all.sql > all.ndjson && es POST 'books_1/_bulk?refresh=true&filter_path=errors' --data-binary @all.ndjson
```

```bash
es POST _aliases --data-binary @first.json
```

对账用三个文件。`left.sql`：

```sql
COPY (SELECT id, sold, title FROM books ORDER BY id::text COLLATE "C") TO STDOUT WITH CSV;
```

`right.json`：

```json
{ "query": "FROM shop METADATA _id | SORT _id | KEEP _id, sold, title | LIMIT 10000" }
```

`compare.sh`，一样就说一样，不一样就把两边都打出来：

```bash
source ./db.sh; source ./es.sh
db < left.sql > left.csv
es POST '_query?format=csv' --data-binary @right.json | tr -d '\r' | tail -n +2 > right.csv
diff left.csv right.csv && echo '两边一样'
```

跑 `source ./compare.sh`，应该是“两边一样”。

### 跳过小题

1. （第 1 步）先通知快递公司，再把订单存进数据库，哪一种情况会送出一单没有的货？
2. （第 2 步）条子上写“库存减一”，送了两次，会怎样？该写什么？
3. （第 4 步）送来一张号码更小的条子，不收，会不会丢了东西？
4. （第 5 步）新的索引抄了一个小时，这一个小时里改过的，去哪儿找？

### 学完能做到

- 说得出改两个地方为什么总有一天会不一样，条子要跟着哪一笔一起写。
- 做一个断了能接着送、送两次也没事、晚到的不会改回去的同步。
- 会对账，也会不停店整个重建。

### 不讲

用 Debezium 这类工具读数据库的日志、很多台一起送、几千万条怎么抄得快。

### 依据

[Elasticsearch：_bulk，版本号和 external_gte](https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-bulk)、[alias](https://www.elastic.co/docs/manage-data/data-store/aliases)、[Postgres：触发器](https://www.postgresql.org/docs/current/plpgsql-trigger.html)、[Microsoft：outbox 是怎么回事](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-out-box-cosmos)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 假装程序在改完数据库以后倒了：只改数据库的一本价钱或书名，然后对账 | 对出那一行；说得出客人看到什么，谁会先发现 |
| 2 | 加上排队的表和触发器，改两本、加一本、删一本，看表里多了几行 | 改在一个回滚的事务里，表里不多；真的改了，表里才有 |
| 3 | 用 `sync.sh` 送过去，对账；停掉 Elasticsearch 再改一本，送一次，开回来再送一次 | 停的时候说“没送到，留着下次”；开回来以后，两边一样 |
| 4 | 把一批旧的条子留到最后才送，看它收不收；再把同一批送两次 | 旧的那一批回 409，书没有改回去；送两次还是一样 |
| 5 | 建 `books_2`，抄的时候照样有人改，换牌子，补上攒下的，对账 | 全程 `shop` 都搜得到；最后两边一样；说得出旧的那个什么时候删 |

### 清理

- 触发器留着，以后每改一本都会多一行。不做了就拿掉：`DROP TRIGGER books_changed ON books; DROP FUNCTION note_change; DROP TABLE changes;`。
- `es DELETE books_1`、`es DELETE books_2`，一个一个写名字，别用星号。
- 今天不做了：`docker stop "$(cat es.id)" "$(cat container.id)"`。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 提示：① 只跑一句 `UPDATE books SET sold = 0 WHERE id = 1;`，别的都不做，这就是“倒了”。 ② 跑 `source ./compare.sh`，小于号是数据库的，大于号是搜索的。 ③ 有没有哪里报错？
- 参考答案：哪里都没有报错。客人在搜索里看到旧的，点进去是新的。多半是客人先发现。
- 过关前问：“改完数据库，失败了就重试几次”，够不够？
- 参考答案：不够。程序自己倒了，就没有人去重试。得有一样东西留在数据库里，记得还有这件事。
- 这一次的差别先留着，第 3 步会补上。

**第 2 步**
- 给他 `queue.sql`：

  ```sql
  -- 一张排队的表：哪一本改过了。书改了，这里一定多一行，要么都有，要么都没有。
  CREATE TABLE changes (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    book_id integer NOT NULL
  );

  CREATE FUNCTION note_change() RETURNS trigger LANGUAGE plpgsql AS $$
  BEGIN
    INSERT INTO changes (book_id) VALUES (coalesce(NEW.id, OLD.id));
    RETURN NULL;
  END $$;

  CREATE TRIGGER books_changed AFTER INSERT OR UPDATE OR DELETE ON books
  FOR EACH ROW EXECUTE FUNCTION note_change();
  ```

- 提示：① 先试 `BEGIN; UPDATE …; ROLLBACK;`，再看 `SELECT * FROM changes;`。 ② 再真的改：改 1 号的 `sold`，改 18 号的书名，加一本 19 号，删掉 15 号。 ③ 一件事一行，数一数。
- 必讲：用触发器，是谁来改都会写条子，手动改的也算。代价是藏在后面，看程序的人不知道有它，要写在说明里。很多项目在程序里自己写这一行，也对，只要在同一个事务里。
- 必讲：第 1 步那次改在触发器之前，没有条子，所以要再改一次 1 号，或者靠第 5 步整个重抄。
- 删 15 号要是说还有别的表用着它，是前面主题的 `meanings` 或 `tries` 没有清掉，照那一篇的清理做，再删。
- 过关前问：条子上为什么只写编号，不写改成了什么？
- 参考答案：送的时候再去看最新的样子，改了五次也只送一次。只记编号，就不会有旧的内容留在条子上。

**第 3 步**
- 给他 `take.sql`，把排着的变成 `_bulk` 要的样子：

  ```sql
  \set QUIET on
  \pset tuples_only on
  \pset format unaligned
  -- 同一本改了几次，只送最后的样子。号码当成版本。
  WITH waiting AS (
    SELECT book_id, max(id) AS version
    FROM (SELECT * FROM changes ORDER BY id LIMIT 500) AS c GROUP BY book_id
  )
  SELECT CASE WHEN b.id IS NULL
    THEN json_build_object('delete', json_build_object('_id', book_id, 'version', version, 'version_type', 'external_gte'))::text
    ELSE json_build_object('index', json_build_object('_id', book_id, 'version', version, 'version_type', 'external_gte'))
         || E'\n' || json_build_object('title', b.title, 'note', b.note, 'sold', b.sold) END
  FROM waiting LEFT JOIN books AS b ON b.id = book_id ORDER BY version;
  ```

- 给他 `sync.sh`：

  ```bash
  source ./db.sh; source ./es.sh
  db < take.sql > batch.ndjson || return 1
  if [ ! -s batch.ndjson ]; then echo '没有要送的'; return 0; fi
  es POST 'shop/_bulk?refresh=true&filter_path=errors,items.*._id,items.*.status,items.*.error.type' --data-binary @batch.ndjson > answer.json || { echo '没送到，留着下次'; return 1; }
  if grep -q '"errors":false' answer.json; then
    # 送到了，才划掉。只划这一批里送过的。
    sed -nE 's/.*"_id" : ([0-9]+), "version" : ([0-9]+),.*/DELETE FROM changes WHERE book_id = \1 AND id <= \2;/p' batch.ndjson > done.sql
    db < done.sql > /dev/null && echo '送到了，划掉了'
  else
    cat answer.json; echo; echo '有没收下的，都留着'; return 1
  fi
  ```

- 请他先读，回答：哪一行是送，哪一行是划掉？反过来写会怎样？
- 参考答案：先划掉再送，送的时候倒了，就真的丢了。先送再划，最多送两次。
- 提示：① `source ./sync.sh`，再 `source ./compare.sh`。 ② 停：`docker stop "$(cat es.id)"`，改一本，送。 ③ 开：`docker start "$(cat es.id)"`，等十几秒，再送。
- 必讲：这里是手动跑。真的要有一个一直在跑的程序，隔一两秒看一次，也要有人知道排了多少、最老的一张等了多久。
- 过关前问：划掉的时候，为什么要写 `id <= 版本`，不直接清空整张表？
- 参考答案：送的这一会儿，又有人改了。清空，就把刚写的那一张也丢了。

**第 4 步**
- 请他照这个次序做：改 1 号的 `sold` 成 100，`db < take.sql > old.ndjson`，先不送；再改成 200，`source ./sync.sh`；最后把旧的那一批送过去：`es POST 'shop/_bulk?refresh=true&filter_path=errors,items.*.status,items.*.error.type' --data-binary @old.ndjson`。
- 答案：旧的回 409，`version_conflict_engine_exception`，1 号还是 200。
- 必讲：号码来自数据库，越改越大，Elasticsearch 只收一样大或更大的。409 在这里是好事。可是 `sync.sh` 看到 `errors` 就不划，正常只开一个，不会碰到；开了两个，要把 409 当成“有人送过更新的了”。
- 送两次：改一本，`db < take.sql > batch.ndjson`，自己送一次，再 `source ./sync.sh`。
- 提示：① `external_gte` 的意思是大于或等于。 ② 等于也收，所以同一批能再送。 ③ 看 `es GET 'shop/_doc/1?filter_path=_version,_source.sold'`。
- 过关前问：删掉的那一本，也要带号码吗？
- 参考答案：要。不带，旧的条子晚到，就把删掉的又放了回来。Elasticsearch 默认只记得删掉的号码大约一分钟，所以晚太多的还是挡不住，要靠对账。

**第 5 步**
- 给他 `switch.json`：

  ```json
  {"actions":[{"remove":{"index":"books_1","alias":"shop"}},{"add":{"index":"books_2","alias":"shop"}}]}
  ```

- 次序：① 先别跑 `sync.sh`。`es PUT books_2 --data-binary @books.json`，再 `db < all.sql > all.ndjson`。 ② 这时候改一本、删一本，再把 `all.ndjson` 送进 `books_2`。 ③ `es POST _aliases --data-binary @switch.json`，对一次账，差的正是刚才那两本；跑 `source ./sync.sh`，再对，一样了。
- 必讲：抄的那一份，号码写 0，所以后面补的条子都比它大，都收。
- 必讲：抄的时候停了同步，客人搜到的会旧一会儿。不能旧的，就两边都送，换完再停旧的。
- 提示：① 拿掉旧的、挂上新的，写在同一个请求里，中间没有空着的时候。 ② 旧的先别删。 ③ 新的不对，把牌子挂回去，再把这中间的补上。
- 过关前问：旧的什么时候删？
- 参考答案：对过账，用了几天没有事，再删。挂着牌子的那个，删之前先看 `es GET '_cat/aliases?h=alias,index'`。

### 跳过小题的答案（只给 AI 看）

1. 通知发出去了，数据库却没有存成。快递来了，订单找不到。
2. 会减两次。写“库存现在是 7”，或者带上号码，收过的不再收。
3. 不会。号码更大的已经到了，那是更新的样子。
4. 在排队的表里。抄完、换好以后，照着送过去。

### 常见错误（只给 AI 看）

- 改数据库和发请求写在一起，以为包了事务就行。事务管不到另一个系统。
- 只看 `_bulk` 回的是 200，不看 `errors`，就把条子划掉。
- 用时间当号码。两台机器的钟不一样。
- 用“我送到第几号了”来记。号码小的那一笔，可能比号码大的晚提交，就跳过去了。
- 说“这样就绝不会不一样了”。有人直接改了搜索那边，它不知道，所以才要对账。

### 讲清楚

1. 同事说：“改完数据库，顺手更新一下搜索，不就行了？”你问他哪一句？
2. 英文试一句：How do you keep a search index in sync with the database?

答案要点（只给 AI 看）：

1. 这两件事中间程序倒了，谁记得还有第二件没做？要有一张条子，跟第一件事一起存下来。
2. I write a row to an outbox table in the same transaction as the change. A worker sends it to the index and removes the row only after it is accepted. Versions stop old updates from winning, and I compare both sides regularly and can rebuild behind an alias.

### 下一个主题

筛、数、翻页。
