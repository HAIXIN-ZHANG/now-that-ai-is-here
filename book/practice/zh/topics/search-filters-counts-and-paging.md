---
name: 筛、数、翻页
line: 翻到第二页，又是刚才那一位。
need: 做过“Elasticsearch：先记下谁在哪一张”
time: 约 50 分钟
out: 一个能筛、旁边有数目、往后翻不重不漏的搜索
checked: 2026-12-31
---
## 讲解

公园东边那一角，周日上午，撑着一排伞。伞上夹着纸，一张纸是一个人：属什么，多高，做什么工作，喜欢什么。

纸是爸爸妈妈夹的。本人多半不知道。

秦阿姨替儿子来看。她带着一张单子，上面有两种字。

### 一定，和最好

第一种字写得很重：不抽烟。住本市。

第二种写得轻一点：喜欢爬山，最好。

看纸的时候，她用两种办法。不抽烟，是就看，不是就过，没有“比较不抽烟”这回事。爬山呢，两个都合适的，喜欢爬山的那位往前放一放。

搜索里也分这两种。`filter` 是一定，只回答是不是，不算分，答过的还可以记住，下次更快。`must` 和 `should` 管的是有多像，要算分，用来排先后。

价钱、类别、有没有货，放进 `filter`。客人打的那几个字，才拿去算分。放错了也能搜，只是价钱合适的，莫名其妙多得了几分。

### 旁边那几个数

伞下面有个志愿者，拿着本子，谁来问，他就报：“属龙的十二位，属兔的九位，属马的三位。”

秦阿姨说：“我看属兔的。”

志愿者低头一算，说：“属兔的九位，属龙的没有了，属马的也没有了。”

她吓了一跳。刚才不是还有十二位吗？

人都还在。是他拿着已经挑剩下的来数，那自然只剩属兔的。

网站上筛选旁边的数字，也常常这样，点了一个，别的全没了，像是下架了一样。要数的，是“别的条件都算上，就这一样先不算”。

### 第 21 张

看了二十张，她去买水。

回来接着看第 21 张。一看，还是刚才最后那一位。

她走开的这会儿，有人来了，在最前面夹了一张新的。所有的人，往后挪了一个。

“从第几张开始”，这个办法，前面一动就乱。多一张，会看到重的；少一张，就漏掉一位，而且你不会知道漏了。

她后来不记第几张了。她记：看到张小姐。回来先找到张小姐，从后面一张接着看。

前面加多少张，都不要紧。

### 没有人翻到一万

Elasticsearch 有一条规矩，默认只让你往后翻到第一万条。再往后，它不肯。

不是它小气。要给你第一万零一条，它得先把前一万条都排好，再扔掉。真的有人翻到那里，多半不是在找东西，是在抄东西，那要用别的办法。

它报的总数也有一条类似的：超过一万，它默认就说“一万以上”，不往下数了。

秦阿姨看完了四十张，抄了三个电话。收伞的时候，志愿者问她，儿子知道吗？

“知道，”她说，“他在那边，替我撑伞呢。”

## 主题 · 筛、数、翻页

### 开始前问

1. 你在网上买东西，点了一个筛选以后，旁边别的数字是变了，还是没了？
2. 你做过的列表，下一页用的是“第几条”，还是“从哪一条后面”？

### 起始代码

这次只用搜索，数据库拿来造书。先开起来：

```bash
docker start "$(cat container.id)" "$(cat es.id)" && source ./db.sh && source ./es.sh
```

等十几秒，`es GET '?filter_path=cluster_name,version.number'`，看到 `docker-cluster` 才往下。数据库走 Postgres.app 的，只开后面那一个。

造三万本，放进另一个索引 `many`，不碰原来的书。`many.json`：

```json
{ "mappings": { "properties": {
  "title": { "type": "text", "fields": { "pair": { "type": "text", "analyzer": "cjk" } } },
  "kind":  { "type": "keyword" },
  "price": { "type": "integer" },
  "code":  { "type": "integer" }
} } }
```

`many.sql`：

```sql
\set QUIET on
\pset tuples_only on
\pset format unaligned
-- 三万本造出来的书：每一本的类别、价钱都算得出来。
SELECT json_build_object('index', json_build_object('_id', n)) || E'\n' || json_build_object(
  'title', (ARRAY['英语','数学','编程','画画','跑步'])[1 + n % 5] || (ARRAY['入门','练习','故事'])[1 + n % 3] || ' 第 ' || n || ' 册',
  'kind', (ARRAY['课本','小说','漫画','工具书'])[1 + n % 7 % 4],
  'price', 5 + n % 40, 'code', n)
FROM generate_series(1, 30000) AS n;
```

```bash
es PUT many --data-binary @many.json && db < many.sql > many.ndjson && es POST 'many/_bulk?refresh=true&filter_path=errors' --data-binary @many.ndjson
```

看到 `"errors":false`，再问一声 `es GET 'many/_count?filter_path=count'`，是 30000。

下面每次跑，都是这一句，换文件名：

```bash
es GET 'many/_search?filter_path=hits.total,hits.hits._score,hits.hits._source,aggregations&pretty' --data-binary @find.json
```

### 跳过小题

1. （第 1 步）租房网站上，“两室以上”和“离海近一点”，哪一个放 `filter`？
2. （第 2 步）客人点了“红色”，旁边“蓝色（0）”，仓库里明明有蓝的，数的时候错在哪里？
3. （第 3 步）页面写“找到 10000 件”，天天都是这个数，可能是怎么回事？
4. （第 4 步）按价钱从低到高翻页，记住“看到 20 块了”，下一页从大于 20 的开始，会漏掉谁？

### 学完能做到

- 分得清一定要的和最好有的，各放在哪里。
- 筛选旁边的数字，点了一个，别的不会变成零。
- 翻页不重不漏，也说得出为什么不给人翻到第一万条。

### 不讲

很多台机器上数出来的数为什么可能差一点、把几十万条整批抄走、地图上按距离找。

### 依据

[Elasticsearch：query 和 filter](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-filter-context)、[post_filter](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/filter-search-results)、[terms 统计](https://www.elastic.co/docs/reference/aggregations/search-aggregations-bucket-terms-aggregation)、[翻页](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/paginate-search-results)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 搜“英语”，十块以内。价钱先放 `must`，再放 `filter`，比两次的分 | 找到的一样多，分不一样；说得出价钱多给了几分 |
| 2 | 旁边加上每一类有几本，再点“漫画” | 列表里只有漫画，旁边四类的数都还在 |
| 3 | 不加条件搜一次，看总数；再叫它数清楚；再去拿第 10001 条 | 见到“一万以上”、三万、和一句不肯，各说得出为什么 |
| 4 | 一页三本，看完第一页，加一本新的，再看第二页；换成“从哪一本后面” | 第一次有一本重的，第二次没有 |
| 5 | 给搜索页写四行规矩：哪些放 `filter`、数字怎么数、怎么翻、最多给看多少 | 每一行都说得出是防哪一件事 |

### 清理

- `es DELETE many`。写全名字，别用星号。
- 这一组都做完了，不留了：`docker rm -f -v "$(cat es.id)"`，数据库照第一个主题的清理删。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 请他先写，写不出再给 `find.json`：

  ```json
  {
    "size": 5,
    "_source": ["title", "kind", "price"],
    "query": { "bool": {
      "must":   [{ "match": { "title.pair": "英语" } }],
      "filter": [{ "range": { "price": { "lte": 10 } } }]
    } }
  }
  ```

- 提示：① 先把 `range` 也放进 `must` 的方括号里，跑一次。 ② 再挪到 `filter`。 ③ 看 `hits.total` 和第一本的 `_score`。
- 答案：两次总数一样。放在 `must` 里，每一本都多 1 分，因为“是”也被当成一样算了分。
- 过关前问：每一本都多 1 分，先后又没有变，那有什么要紧？
- 参考答案：这一次没变。它白算了一遍，也不会被记住；再加上权重，或者放进 `should`，就会变了。

**第 2 步**
- 先请他把“漫画”放进 `filter`，再加统计，看旁边剩几类。只剩一类。
- 参考答案 `count.json`：

  ```json
  {
    "size": 5,
    "_source": ["title", "kind", "price"],
    "query": { "bool": {
      "must":   [{ "match": { "title.pair": "英语" } }],
      "filter": [{ "range": { "price": { "lte": 10 } } }]
    } },
    "post_filter": { "term": { "kind": "漫画" } },
    "aggs": { "kinds": { "terms": { "field": "kind" } } }
  }
  ```

- 必讲：`post_filter` 是数完了再筛，只管列表。价钱还是放在 `filter`，因为数字要跟着价钱变。
- 必讲：统计用的那一栏要是 `keyword`。拿 `title` 来数，它会报错，`text` 是拆开了的，数出来也不是书名。
- 提示：① 统计写在 `aggs` 里，类型叫 `terms`。 ② 想一想，是先数，还是先筛漫画。 ③ 点了的那一样，挪到 `post_filter`。
- 过关前问：又多一样能点的“作者”，也点了，“漫画”旁边的数怎么算？
- 参考答案：每一样，都要在别的条件算上、自己那一样不算的情况下数。要给每一个统计各包一层 `filter`，一个 `post_filter` 就不够了。

**第 3 步**
- 三个请求：`{"size":0}`；`{"size":0,"track_total_hits":true}`；`{"from":10000,"size":10}`。第三个的回答要看报错，网址只写 `many/_search?pretty`。
- 答案：第一个是 10000，旁边写着 `gte`，意思是至少；第二个是 30000，`eq`；第三个是 `Result window is too large`。
- 提示：① 看 `hits.total` 里的 `relation`。 ② 数清楚要多花力气。 ③ 报错里那句 `from + size` 要加起来看。
- 过关前问：把那个一万的上限调大，行不行？
- 参考答案：能调，不好。每一次往后翻，都要排好前面所有的再扔掉，内存先撑不住。先问是谁要翻到那里。

**第 4 步**
- 给他 `page.json`，先把 `from` 写 0，再写 3：

  ```json
  { "size": 3, "from": 3, "_source": ["price"], "sort": [{ "code": "desc" }] }
  ```

- 次序：① 看第一页。 ② 加一本：`es PUT 'many/_doc/30001?refresh=true' -d '{"title":"新到一册","kind":"小说","price":9,"code":30001}'`。 ③ 看第二页。
- 答案：第一页最后一本是 29998，加了一本以后，第二页第一本还是 29998。
- 再换成从哪一本后面：拿掉 `from`，加 `"search_after": [29998]`。第一本是 29997。
- 必讲：排序的那几样，合起来要分得出谁是谁。按价钱排，要再加一样不会重的，比如 `code`。
- 提示：① 每一条后面都带着 `sort`，下一页就抄最后一条的。 ② 它没有“跳到第 57 页”。 ③ 想要一页一页都是同一个时候的样子，另外有一种叫 PIT，点到为止。
- 过关前问：什么时候“第几条”还是够用的？
- 参考答案：只看前几页、东西不常变的，比如一家小店的书。简单，也能跳页。

**第 5 步**
- 参考答案：① 价钱、类别、有没有货放 `filter`，客人打的字才算分。 ② 每一类的数，不算自己那一样。 ③ 往下翻用 `search_after`，排序最后加编号。 ④ 最多给看前几百条，再多就请他加条件。
- 过关前问：老板说：“我要看到一共 1,284,302 件。”你怎么回？
- 参考答案：先问看这个数做什么。只是看着多，写“一万件以上”就够；要拿去报账，就去数据库里数。

### 跳过小题的答案（只给 AI 看）

1. “两室以上”。离海近一点，是用来排先后的。
2. 点了红色以后才数，剩下的自然都是红色。
3. 它默认只数到一万。看 `relation` 是不是 `gte`。
4. 也是 20 块、还没有显示的那几件。要加上编号一起记。

### 常见错误（只给 AI 看）

- 什么都放进 `must`。
- 点了一个筛选，别的数字全变成零，以为是没有货。
- 用 `from` 一直往后翻，把全部抄出来。
- 只按价钱排就用 `search_after`，一样价钱的漏掉几本。
- 网址直接收客人写的 `size`，有人写 10000。

### 讲清楚

1. 有人说：“翻页第二页有一件重复的，刷新又没了。”你猜是什么？
2. 英文试一句：Why can page two repeat an item from page one, and how do you fix it?

答案要点（只给 AI 看）：

1. 翻到第二页之前，前面多了一件，大家都往后挪了一个。记“看到哪一件”，不记“第几件”。
2. If a new item is added at the top, everything moves down by one, so an offset points to an item I've already seen. I continue after the last item instead, using a sort that includes a unique id.

### 下一个主题

这一组到这里。想看搜索怎么交给 AI 用，去“工具、RAG 和 Agent 入门”那一组。
