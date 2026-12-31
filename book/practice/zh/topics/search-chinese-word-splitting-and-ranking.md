---
name: 中文怎么拆，谁排在前面
line: “乒乓球拍卖完了”，搜索引擎也会看错。
need: 做过“Elasticsearch：先记下谁在哪一张”
time: 约 60 分钟
out: 一张表：每种拆法在哪一句上看错，还有一个说得出理由的排法
checked: 2026-12-31
---
## 讲解

体育用品店门口贴了一张纸：

乒乓球拍卖完了

下午，来了一位先生，西装，拿着号码牌，问在哪里举手。

店员愣了一下。

“拍卖，”他指着那张纸说，“几点开始？”

### 刀落在哪里

这七个字，刀落在两个地方，就是两件事。

乒乓球拍，卖完了。乒乓球，拍卖，完了。

写的人知道刀在哪里，所以不会想到要写。读的人多半也看得对，因为他站在一家体育用品店门口，不是站在拍卖行门口。

搜索引擎没有站在哪里。它手上只有这七个字，和一把刀。

### 三把刀

第一把，一个字一刀。乒、乓、球、拍、卖、完、了。Elasticsearch 自带的 `standard` 就是这样。什么也不会漏，可是谁跟谁挨着，它不管。你搜“拍球”，它把“球拍”也拿来了，两个字都有嘛。

第二把，两个字两个字地切，一个压着一个。乒乓、乓球、球拍、拍卖、卖完、完了。这个叫 `cjk`，也是自带的。“拍球”和“球拍”分得开了。可是只搜一个“画”字，它反而找不到，它的本子里都是两个字一行的，“学画”有，“画”没有。

第三把，拿着词典切。要另外装，常见的有 smartcn、IK。它多半切得更像人，也有切错的时候，新的词、人名、店名，词典里没有。

哪一把切这张纸，都有可能把那位先生请来。前两把是一定的：“拍”和“卖”挨在一起，谁也没有说这中间有一刀。

### 切两遍

不必只选一把。同一句话，两把刀各切一遍，都记下来。

找的时候，用一个字一刀的来决定要不要：字都在，才算。再用两个字一刀的来加分：挨着的，往前排。

宽的管找得到，细的管排得前。

### 分是怎么来的

排先后靠一个分数，用的算法叫 BM25。听着吓人，它在意的只有三件事。

这个词在这一条里，出现几次？多一点，加分，越往后加得越少。写一百遍“便宜”，不会便宜一百倍。

有多少条都有这个词？人人都有的，不值钱。

这一条有多长？书名就两个字，“英语”，两个字都对上了，比一长段里碰巧有这两个字，要值得多。

它不知道哪一本卖得好，也不知道哪一本缺货。这些要你告诉它，告诉它的时候，手要轻。

店员把那张纸撕了，重新写了一张，中间空了一格：

乒乓球拍 卖完了

那位先生已经走到门口，又回头看了一眼。

“羽毛球拍，”他问，“还有吗？”

## 主题 · 中文怎么拆，谁排在前面

### 开始前问

1. 你见过哪一句中文，换个地方断开，就成了另一个意思？
2. 你搜东西，看到第几个就不往下看了？

### 起始代码

先把两样都开起来，看一眼没有连错，再往下做：

```bash
docker start "$(cat container.id)" "$(cat es.id)" && source ./db.sh && source ./es.sh
```

等十几秒：

```bash
es GET '?filter_path=cluster_name,version.number' && es GET 'books/_count?filter_path=count'
```

看到 `docker-cluster` 和 18 就通了。数据库走 Postgres.app 的，只开后面那一个。没有这些的，先做上一个主题“Elasticsearch：先记下谁在哪一张”。

先不碰书，拿七张小纸条来试刀。`signs.json`，同一栏记两遍，一遍一个字一刀，一遍两个字一刀：

```json
{ "mappings": { "properties": { "text": { "type": "text", "analyzer": "standard",
  "fields": { "pair": { "type": "text", "analyzer": "cjk" } } } } } }
```

`signs.ndjson`，最后一行后面也要有一个换行：

```json
{"index":{"_id":1}}
{"text":"乒乓球拍卖完了"}
{"index":{"_id":2}}
{"text":"旧货拍卖，周日下午"}
{"index":{"_id":3}}
{"text":"小朋友拍球，请到楼下"}
{"index":{"_id":4}}
{"text":"羽毛球拍八折"}
{"index":{"_id":5}}
{"text":"学画，每周六"}
{"index":{"_id":6}}
{"text":"积木寄存处"}
{"index":{"_id":7}}
{"text":"微积分补习"}
```

```bash
es PUT signs --data-binary @signs.json && es POST 'signs/_bulk?refresh=true&filter_path=errors' --data-binary @signs.ndjson
```

`sign.json`，问的时候用，`WORDS` 是要换掉的地方：

```json
{ "_source": ["text"], "query": { "match": { "text": { "query": "WORDS", "operator": "and" } } } }
```

```bash
sed 's/WORDS/拍球/' sign.json > q.json && es GET 'signs/_search?filter_path=hits.hits._source.text&pretty' --data-binary @q.json
```

### 跳过小题

1. （第 1 步）“南京市长江大桥”，两个字一刀，会切出哪一个不该有的词？
2. （第 2 步）只用两个字一刀，搜一个“茶”字，“绿茶半价”找得到吗？
3. （第 4 步）一本书的介绍里，把“减肥”写了五十遍，会不会排到最前面，比写一遍的高五十倍？
4. （第 5 步）换了拆法，旧的那些要不要重新送？

### 学完能做到

- 用 `_analyze` 看一句话被切成什么，说得出为什么找不到、为什么多出来。
- 同一栏记两遍，宽的决定要不要，细的决定谁在前。
- 看得懂一个分数是哪几样乘出来的，改权重之前先说会伤到谁。

### 不讲

自己写词典、同义词表、拼音、BM25 的公式怎么推出来的。

### 依据

[Elasticsearch：语言 analyzer，cjk 在里面](https://www.elastic.co/docs/reference/text-analysis/analysis-lang-analyzer)、[standard analyzer](https://www.elastic.co/docs/reference/text-analysis/analysis-standard-analyzer)、[一栏记几遍](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/multi-fields)、[相似度和 BM25](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity)、[smartcn 插件](https://www.elastic.co/docs/reference/elasticsearch/plugins/analysis-smartcn)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先用笔切“乒乓球拍卖完了”，再用 `_analyze` 看两种自带的怎么切 | 写得出两份切法，圈出“拍卖” |
| 2 | 拿“球拍”“拍球”“画”三个词，各用两把刀找，填一张表 | 每一格写对了还是错了，错的说得出为什么 |
| 3 | 书的那个索引重新建，两栏都记两遍，改 `find`，再量十一句 | 还是 10 句；搜“画”找得到《A Daily Sketchbook》；搜“微积分”没有积木 |
| 4 | 用 `_explain` 看“英语”这本书的分，再把书名那一栏加重，看“编程”的先后变了没有 | 指得出三件事各是哪个数；说得出加重以后谁上去了 |
| 5 | 老板要“卖得多的排前面”，试一次，写下伤到谁；再写下“拍卖”那张纸条你打算怎么办 | 有一句“得到什么，丢了什么”；说得出装词典要多照顾什么 |

### 清理

- 纸条删掉：`es DELETE signs`。`books` 留着，下一个主题还要用。
- 今天不做了：`docker stop "$(cat es.id)"`。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`_analyze` 不找东西，只给你看这句话会被记成哪几行。
- 提示：① 建 `cut.json`：`{ "analyzer": "cjk", "text": "乒乓球拍卖完了" }`。 ② `es GET '_analyze?filter_path=tokens.token' --data-binary @cut.json`。 ③ 把 `cjk` 换成 `standard` 再来。
- 答案：`standard` 是七个字；`cjk` 是乒乓、乓球、球拍、拍卖、卖完、完了。
- 过关前问：`cjk` 里的“乓球”，要紧吗？
- 参考答案：不太要紧，没有人搜这个。要紧的是“拍卖”，真的有人搜。

**第 2 步**
- 提示：① 默认查的是 `text`，一个字一刀。 ② 换成两个字一刀，把 `"text": {` 改成 `"text.pair": {`。 ③ 三个词，两把刀，一共六格。
- 答案：

  | 搜 | 一个字一刀 | 两个字一刀 |
  |---|---|---|
  | 球拍 | 多了“小朋友拍球” | 对 |
  | 拍球 | 多了两张球拍的 | 对 |
  | 画 | 对 | 一张也没有 |

- 再请他搜“拍卖”。两把刀都把“乒乓球拍卖完了”排在真的拍卖前面，因为它更短。
- 必讲：没有哪一种是对的，只有哪一种错得起。
- 过关前问：`match_phrase` 要求字挨着、次序也一样，用在一个字一刀的那一栏上，这三个词会怎样？
- 参考答案：三个都对。它相当于 `LIKE '%…%'`，只是走索引。可是多一个字、换个次序，就又找不到了，所以拿来加分好，拿来当门槛太严。

**第 3 步**
- 先讲：已经记下的不会自己重切。要删了重建，再从数据库送一遍。只删这个练习的 `books`，删之前先看 `_count` 是 18。
- 给他新的 `books.json`：

  ```json
  { "mappings": { "properties": {
    "title": { "type": "text", "fields": { "pair": { "type": "text", "analyzer": "cjk" } } },
    "note":  { "type": "text", "fields": { "pair": { "type": "text", "analyzer": "cjk" } } },
    "sold":  { "type": "integer" }
  } } }
  ```

- 他跑：`es DELETE books && es PUT books --data-binary @books.json && es POST 'books/_bulk?refresh=true&filter_path=errors' --data-binary @books.ndjson`。
- 只说要求，他写查询：一定要字都在，挨着的加分。提示：① 用 `bool`，里面有 `must` 和 `should`。 ② `must` 就是上一个主题的那一句。 ③ `should` 查 `title.pair` 和 `note.pair`。
- 参考答案 `pairs.json`：

  ```json
  {
    "_source": ["title"],
    "query": { "bool": {
      "must":   [{ "multi_match": { "query": "WORDS", "fields": ["title", "note"], "operator": "and", "fuzziness": "AUTO" } }],
      "should": [{ "multi_match": { "query": "WORDS", "fields": ["title.pair", "note.pair"] } }]
    } }
  }
  ```

- 把 `rank.json` 里 `source` 的 `query` 换成这一段，`WORDS` 换成 `{{words}}`，再量，0.909。
- 过关前问：分数没变，加这一栏图什么？
- 参考答案：十一句里没有考到它。它管的是字都在、可是不挨着的那种。要证明它有用，就要把那样的句子加进题里。

**第 4 步**
- 他跑：`es GET 'books/_explain/18?pretty' -d '{"query":{"match":{"title":"英语"}}}'`。很长，只看三处：`idf`、`tf` 里的 `freq`、`dl`。
- 答案：“英”，十八本里五本的书名有，`idf` 约 1.24；出现 1 次；书名 2 个字长，平均约 5.9。短，所以分高。
- 然后把 `pairs.json` 的 `title` 改成 `title^3`，`title.pair` 改成 `title.pair^3`，搜“编程”，前后各看一次。
- 答案：加重之前 Python 那本在前，它的附注里也有“学编程”；加重以后《少儿编程 积木搭程序》到了前面，两本很接近，17.3 对 17.1。
- 提示：① 三样各找一个数。 ② 分数很接近的，稍微一动就换位置。 ③ 别背公式。
- 过关前问：3 是怎么来的？
- 参考答案：试出来的。所以要拿那批题来量，不能只看“编程”这一句好看了。

**第 5 步**
- 给他外面这一层，把原来的 `query` 放进去：

  ```json
  "function_score": { "query": {}, "field_value_factor": { "field": "sold", "modifier": "log1p" } }
  ```

- 答案：搜“编程”，Python 那本又回到前面，26.3 对 16.5。搜“英语”，《餐厅英语》从第二掉到第五，它只卖了 5 本。十一句的成绩还是 0.909，没有变。
- 必讲：卖得少的，会越来越没有人看见。新书也是。
- “拍卖”那张，提示：① 不管它，写下来，也算一种决定。 ② 装一本词典，云上的服务不一定能装，升级时要跟着换，词典要有人补。 ③ 换了要整个重建。写这份 prompt 时没有装过词典，别说它一定切得对。
- 过关前问：怎么决定要不要装词典？
- 参考答案：从真的搜索记录里挑一批找错的，看有几句是切错的。多，再装，装了拿同一批题比。

### 跳过小题的答案（只给 AI 看）

1. “市长”，也有“长江”。前一个不该有。
2. 找不到。本子里有“绿茶”“茶半”，没有单独的“茶”。
3. 不会高五十倍。次数越多，加得越少，介绍很长还要减分。
4. 要。已经记下的不会自己重切，要建新的，重新送。

### 常见错误（只给 AI 看）

- 写进去用一种拆法，查的时候用另一种，对不上。
- 拿两次不同搜索的 `_score` 比大小。
- 看到一句排错，就把权重调大，没有回头量别的。
- 说装了词典就能懂中文。它还是在切，只是切得更像。

### 讲清楚

1. 客人搜“拍卖”，出来一张卖球拍的，你怎么跟老板解释，又怎么决定要不要改？
2. 英文试一句：How do you handle Chinese text in search, and what does BM25 look at?

答案要点（只给 AI 看）：

1. 中文没有空格，机器不知道在哪里断，这两个字碰巧挨着。先数一数，记录里像这样的有多少，伤到多少人，再决定装不装词典。
2. I index the text twice, by single character for recall and by pairs of characters for ranking, then test it on real queries. BM25 looks at how often a term appears in a document, how rare it is across all documents, and how long the document is.

### 下一个主题

搜索那一份，怎么跟数据库保持一样。
