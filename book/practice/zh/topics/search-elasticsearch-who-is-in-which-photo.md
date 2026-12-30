---
name: Elasticsearch：先记下谁在哪一张
line: 八百张照片，找一个孩子，不用翻八百次。
need: 装好 Docker，做过“LIKE 什么时候不够用”
time: 约 55 分钟
out: 一个跑在自己电脑上的搜索引擎，和十一句的成绩
checked: 2026-12-31
---
## 讲解

学校开运动会，请了一位摄影师，拍了八百张，编好号，放在电脑里。

晚上，第一位妈妈来问：“有我们家小雨的吗？”

他翻了八百张，找到三张。

第二位来问阿明。他又翻了八百张。

第三位在路上的时候，他不翻了。他拿出一个本子。

### 反过来记

原来是一张照片一行，里面有谁，要看了才知道。他把它反过来，一个名字一行，后面写着在哪几张：

```js
const photos = { 12: '小雨 阿明', 87: '小雨', 203: '阿明 小雨 老师' };
const book = {};

for (const [number, names] of Object.entries(photos)) {
  for (const name of names.split(' ')) (book[name] ??= []).push(number);
}

console.log(book['小雨'].join(' '));
console.log(book['小雨'].filter((n) => book['阿明'].includes(n)).join(' '));
```

打印出来：

```text
12 87 203
12 203
```

第一行，小雨的三张，一眼就有。第二行，两个孩子都在的，把两行对一对，也有了。八百张照片，他一张都没有再打开。

这个本子叫倒排索引（inverted index）。书最后面那几页，“某某词，见第 12、87 页”，也是它。Elasticsearch 做的事，说到底就是替你记这个本子，记得很快，记得很大。

### 写进去的是什么，才找得到什么

第四位妈妈来了：“有没有戴红帽子的？”

有。他记得很清楚，跑道边上，好大一顶红帽子。可是本子上没有“红帽子”这一行。他当时只写了名字。

所以搜索引擎最要紧的一步，不在找的时候，在写进去的时候：一段话，拆成哪几个词，记到哪几行。做这件事的叫 analyzer。找的时候，你打的话也照样拆一遍，再去对。

它自带的那一种，英文按空格拆，变成小写。中文呢，一个字一行。

“微积分”，记在“微”“积”“分”三行。

### 有一个字对上，也算

问的时候也拆成三个字。它默认的规矩很宽：三个字里对上一个，就算找到，对上得多的排前面。

于是你搜“微积分”，第一本是《微积分》，对。第二本是《少儿编程 积木搭程序》。

它没有坏。积木的“积”，也是积。

要它严一点，就说三个都要有。

### 刚写的，要等一下

摄影师把新的照片记到草稿上，过一会儿才誊进本子。Elasticsearch 也这样，写进去的东西，默认大约一秒以后才搜得到。所以它适合拿来找，不适合拿来当唯一的一份。照片还是在电脑里，本子丢了，可以再记一本。

到了十点，来问的人都走了。摄影师翻了翻本子，发现有一行特别长，八百张里有七百多张都有。

是校长。

## 主题 · Elasticsearch：先记下谁在哪一张

### 开始前问

1. 一本厚书，你要找一个词在哪几页，会怎么找？
2. 电脑还剩多少内存和硬盘？

### 起始代码

“搜索”这一组共用一个文件夹 `books-search` 和里面那个数据库。打开终端，进到这个文件夹，跑下面这句，它会说连的是哪个库、里面有几本书：

```bash
source ./db.sh && echo 'SELECT current_database(), count(*) FROM books;' | db
```

看到 18，就通了。走 Docker 的，说容器没开（`is not running`），先敲 `docker start "$(cat container.id)"`。走 Postgres.app 的，再敲 `db < which.sql | diff made.txt -`，什么也没打出来才接着做。没有这个文件夹，或者不是 18 的，先去做这一组的第一个主题“LIKE 什么时候不够用”，再回来。下面会改表、加函数，别用在别人的库上。

再开一个 Elasticsearch。镜像在硬盘上占大约 1.7 GB，跑起来用大约 1 GB 内存，没有这么多空的，先关掉别的：

```bash
docker run -d --name books-es -p 127.0.0.1:9200:9200 -m 1g -e discovery.type=single-node -e xpack.security.enabled=false -e ES_JAVA_OPTS="-Xms512m -Xmx512m" elasticsearch:9.6.0 > es.id
```

`xpack.security.enabled=false` 是不用密码。只因为前面写了 `127.0.0.1`，只有这台电脑连得到，练习才可以这样。真的服务不能关。

`es.sh`，少打几个字：

```bash
es() { curl -sS -X "$1" "http://127.0.0.1:9200/$2" -H 'Content-Type: application/json' "${@:3}"; }
```

等十几秒，问一声它是谁，里面有没有东西：

```bash
source ./es.sh && es GET '?filter_path=cluster_name,version.number' && es GET '_cat/indices?h=index'
```

第一行有 `docker-cluster` 和 `9.6.0`，后面什么也没有，才往下做。说端口有人用了的，先看是谁，别停别人的。

### 跳过小题

1. （第 3 步）一家公司的通讯录进了 Elasticsearch，只把名字和部门写了进去，有人搜“会弹吉他的”，找得到吗？
2. （第 4 步）默认的规矩下，搜“红色雨伞”，为什么会出来一把红色的椅子？
3. （第 5 步）程序刚写进去一条，马上去搜，没有，是不是丢了？

### 学完能做到

- 说得出倒排索引记的是什么，为什么快。
- 用 `_bulk` 把资料送进去，用 `match` 找，看得懂多出来的是怎么来的。
- 拿同样十一句，说出它比数据库自己找好在哪，又多了什么要照顾。

### 不讲

好几台一起跑、密码和权限、怎么拆中文才好、怎么跟数据库保持一样。后面两样，下面两个主题再讲。

### 依据

[Elasticsearch：全文搜索是怎么回事](https://www.elastic.co/docs/solutions/search/full-text/how-full-text-works)、[match 查询](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-match-query)、[Ranking evaluation](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/search-rank-eval)、[写进去多久搜得到](https://www.elastic.co/docs/manage-data/data-store/near-real-time-search)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开起来，确认是自己这一个，再建一个叫 `books` 的索引 | 说得出 `127.0.0.1`、`-m 1g` 各是防什么；`es GET '_cat/indices?h=index'` 看到 `books` |
| 2 | 从 Postgres 拿出十八本，用 `_bulk` 送进去 | `"errors":false`；`es GET 'books/_count?filter_path=count'` 是 18 |
| 3 | 先猜“微积分 上册”会记成几行，再用 `_analyze` 看 | 说得出“积”那一行后面有哪两本 |
| 4 | 搜“微积分”，说出第二本是怎么来的，再叫它只剩一本 | 默认两本，改了以后一本；说得出改了哪一处 |
| 5 | 拿十一句量一次，再叫它认得打错的字，再量 | 8 句，然后 10 句；写下剩的是哪一句，和多养一个搜索引擎值不值 |

### 清理

- 接着做这一组的，先歇着：`docker stop "$(cat es.id)"`，下次 `docker start "$(cat es.id)"`。里面的书还在。
- 不做了，连资料一起删：`docker rm -f -v "$(cat es.id)"`。`es.id` 里是空的，它会说找不到，别改成删全部。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：Elasticsearch 里的索引（index），差不多是一张表。`mappings` 说每一栏是什么。
- 给他 `books.json`，请他自己发：`es PUT books --data-binary @books.json`。

  ```json
  { "mappings": { "properties": {
    "title": { "type": "text" },
    "note":  { "type": "text" },
    "sold":  { "type": "integer" }
  } } }
  ```

- 必讲：`text` 会拆成词，用来找；数字、类别不拆。
- 提示：① `docker logs --tail 5 "$(cat es.id)"` 看它起来没有。 ② 内存不够，它会自己退出，`docker ps -a` 看得到。 ③ `es` 后面的网址有问号，要放在引号里。
- 过关前问：把 `127.0.0.1:` 去掉，会怎样？
- 参考答案：同一个网络里的别人也可能连得到，没有密码，看得到，也删得掉。

**第 2 步**
- 给他 `bulk.sql`：

  ```sql
  \set QUIET on
  \pset tuples_only on
  \pset format unaligned
  SELECT json_build_object('index', json_build_object('_id', id))
    || E'\n' || json_build_object('title', title, 'note', note, 'sold', sold)
  FROM books ORDER BY id;
  ```

- 他跑：`source ./db.sh && db < bulk.sql > books.ndjson`，先 `head -2` 看一眼，再 `es POST 'books/_bulk?refresh=true&filter_path=errors' --data-binary @books.ndjson`。
- 必讲：两行一本，第一行说放在几号，第二行是内容。`_id` 用数据库的编号，再送一次是盖掉，不会多出一本。
- 必讲：`_bulk` 就算有几本没收下，也会回 200。要看 `errors`。
- 提示：① 数目不对，先数 `books.ndjson` 有几行，应该 36。 ② `--data-binary` 不能换成 `-d`，那样换行会没了。
- 过关前问：没有写 `_id` 的话，送两次会怎样？
- 参考答案：它自己编号，变成 36 本，每本两份。

**第 3 步**
- 给他 `look.json`：`{ "analyzer": "standard", "text": "微积分 上册" }`，跑 `es GET '_analyze?filter_path=tokens.token' --data-binary @look.json`。
- 答案：微、积、分、上、册，五行。“积”后面是第 2 本和第 11 本。
- 提示：① 猜的时候想那位摄影师，一个名字一行。 ② 换成 `Database Basics` 再看，变成小写，两个词。 ③ 去书单里找，还有谁的书名里有“积”。
- 过关前问：`databases` 对得上 `database` 那一行吗？
- 参考答案：对不上，自带的这一种不管单数复数。

**第 4 步**
- 只说要求，他写查询。提示：① 用 `multi_match`，`fields` 写 `title` 和 `note`。 ② 看第二本的书名，找相同的字。 ③ 加一个 `"operator": "and"`。
- 参考答案 `ask.json`，跑 `es GET 'books/_search?filter_path=hits.hits._score,hits.hits._source.title&pretty' --data-binary @ask.json`：

  ```json
  {
    "_source": ["title"],
    "query": { "multi_match": { "query": "微积分", "fields": ["title", "note"], "operator": "and" } }
  }
  ```

- 必讲：`_score` 只能在同一次搜索里比先后，不能说 7 分就是好。
- 过关前问：默认那么宽，是不是没有道理？
- 参考答案：有。搜一长串的时候，少对上一个词也还找得到，对得多的本来就在前面。客人只看前几本，后面多几本不一定要紧。

**第 5 步**
- 给他 `rank.json`。它自己会算：想要的那本在不在前三本里。

  ```json
  {
    "metric": { "recall": { "k": 3, "relevant_rating_threshold": 1 } },
    "templates": [{ "id": "find", "template": { "source": {
      "query": { "multi_match": { "query": "{{words}}", "fields": ["title", "note"] } }
    } } }],
    "requests": [
      { "id": "01 微积分",         "template_id": "find", "params": { "words": "微积分" },         "ratings": [{ "_index": "books", "_id": "2",  "rating": 1 }] },
      { "id": "02 python",         "template_id": "find", "params": { "words": "python" },         "ratings": [{ "_index": "books", "_id": "4",  "rating": 1 }] },
      { "id": "03  餐厅英语 ",     "template_id": "find", "params": { "words": " 餐厅英语 " },     "ratings": [{ "_index": "books", "_id": "13", "rating": 1 }] },
      { "id": "04 数学 高二",      "template_id": "find", "params": { "words": "数学 高二" },      "ratings": [{ "_index": "books", "_id": "1",  "rating": 1 }] },
      { "id": "05 雅思",           "template_id": "find", "params": { "words": "雅思" },           "ratings": [{ "_index": "books", "_id": "9",  "rating": 1 }] },
      { "id": "06 100%",           "template_id": "find", "params": { "words": "100%" },           "ratings": [{ "_index": "books", "_id": "17", "rating": 1 }] },
      { "id": "07 英语",           "template_id": "find", "params": { "words": "英语" },           "ratings": [{ "_index": "books", "_id": "18", "rating": 1 }] },
      { "id": "08 AI",             "template_id": "find", "params": { "words": "AI" },             "ratings": [{ "_index": "books", "_id": "16", "rating": 1 }] },
      { "id": "09 databases",      "template_id": "find", "params": { "words": "databases" },      "ratings": [{ "_index": "books", "_id": "10", "rating": 1 }] },
      { "id": "10 pyhton",         "template_id": "find", "params": { "words": "pyhton" },         "ratings": [{ "_index": "books", "_id": "4",  "rating": 1 }] },
      { "id": "11 小朋友学写代码", "template_id": "find", "params": { "words": "小朋友学写代码" }, "ratings": [{ "_index": "books", "_id": "11", "rating": 1 }] }
    ]
  }
  ```

- 跑：`es GET 'books/_rank_eval?filter_path=metric_score,details.*.metric_score&pretty' --data-binary @rank.json`。
- 答案：0.727，十一句里 8 句。差 `databases`、`pyhton`、“小朋友学写代码”。
- 请他在 `fields` 后面加一处，认得差一两个字母的。提示：① 叫 `fuzziness`，写 `"AUTO"`。 ② 加完再量。 ③ 0.909 就是 10 句。
- 必讲：`AUTO` 是两个字母以内要一模一样，三到五个可以差一个，再长可以差两个。中文一个字一行，永远要一样，所以它管不到中文错字。
- 必讲：拿来比要公平。`LIKE` 做到 7，数据库自己的全文搜索和 `LIKE` 分开走，做到 9，加一句“是不是”，也接得住 `pyhton`。
- 过关前问：这家店十八本书，要不要用它？
- 参考答案：不用。多一个要开着、要备份、要升级、要跟着改的东西。等书多，要筛、要数、要很多人同时搜，再说。

### 跳过小题的答案（只给 AI 看）

1. 找不到。没有写进去的，就没有那一行。
2. “红”和“色”两个字都对上了，默认对上一部分也算。
3. 多半没有丢，等一秒再搜。写的时候加 `refresh=wait_for`，它会等到搜得到了才回答。

### 常见错误（只给 AI 看）

- 看到 200 就以为 `_bulk` 全收下了。
- 把唯一的一份资料放在里面，没有别的地方可以重建。
- 建好以后想改一栏的拆法。已经记下的不会变，要建一个新的，重新送。
- 每写一本就 `refresh=true`，书一多就很慢。练习里这样写，是为了马上看得到。

### 讲清楚

1. 有人问：“数据库也能搜，为什么还要 Elasticsearch？”你用运动会的照片怎么说？
2. 英文试一句：What is an inverted index, and why did my search for one book return another?

答案要点（只给 AI 看）：

1. 它把“谁在哪几张”先记好，问的时候只看本子。数据库也有这样的索引，书不多的时候够用；书多、要筛、要数，再请它来，还要有人照顾它。
2. It lists each term with the documents that contain it, so a search only looks up terms. By default matching one term is enough, so a book sharing a single character can appear, usually lower down.

### 下一个主题

中文怎么拆，谁排在前面。
