---
id: warehouse
checked: 2026-12-30
---
## 全貌 · 数据仓库：报表信得过

### 开始前问

1. 同一个数，有没有在两张报表上看到过两个样子？
2. 去年打印的报表，今年再跑一遍，应该一样吗？

### 要回答的大问题

表都在数据库里，句子也没写错，为什么报表上的数，跟银行对不上？

### 贯穿的例子

周末学校的报表。校长看收了多少钱，教务看有几个人报名，每个人手里的数都不一样。这份全用 Postgres 讲，不用另外买什么。

### 几个部分

- **粒度（grain）：** 一张表里，一行说的是什么。一次付款，还是一科。
- **事实（fact）：** 发生了什么，带着能加的数。
- **维度（dimension）：** 谁、哪天、哪间教室，用来分组和挑选。
- **以前的样子：** 老师搬了楼，旧的那行留着，写上从哪天到哪天。
- **迟到的数：** 事情是二号发生的，四号才知道。两个日子都要记。
- **对账：** 一步一步数行数、加总数，看从哪一步开始不一样。

### 讲的顺序

| 段 | 讲什么 | 问什么 |
|---|---|---|
| 1 | 先说清一行是什么。一次付款管两科，接到科目上，钱就抄成了两份 | 收了三千五，报表上六千，钱多出来了吗？ |
| 2 | 发生了什么放一张，说明它的放在旁边。改一处，每张报表都跟着改 | 八张报表各写各的“北楼”，哪天改名怎么办？ |
| 3 | 老师今年搬了楼。去年的钱，要照去年他在的那栋楼算 | 只留一个“现在在哪栋楼”，去年的报表会怎样？ |
| 4 | 有的数晚两天才到。看新到的是哪几天的事，把那几天整天重算 | 昨天的数今天变了，是谁改过吗？ |
| 5 | 三月有几个人报名，教务、财务、校长要的不是一回事。各起一个名字，写清楚 | 九个、六个、七个，会不会都对？ |
| 6 | 报表不对，从头一段一段查，数到哪里变了，毛病就在哪里 | 直接去改最后那张报表，行不行？ |

### 答案要点（只给 AI 看）

1. 没有。报两科的那笔付款，跟着每一科算了一次。先收拾成一样粗细，再接。
2. 放在一张表里只写一次，报表都来查它，改一处就够了。
3. 去年的钱会跟着搬到新楼，跟当时打印的那张对不上。
4. 多半是晚到了。事情是昨天的，今天才知道，补进了昨天。
5. 会。数的东西不同，用的日子不同，不算的人也不同。麻烦的是都叫“报名人数”。
6. 不行。毛病在前面，明天照样算错。改在出错的那一步，后面的重跑。

### 容易误会的地方（只给 AI 看）

- 以为要买一套专门的系统，才叫数据仓库。先是一种放法。
- 以为 `DISTINCT` 能治钱算了两遍。两笔一样多的付款，会被它并成一笔。
- 以为一个词，大家说的都是同一件事。
- 以为数变了就是有人动过。

### 听懂了的样子

对方能指着报表上的一个数，说出它的一行是什么，照哪个日子算，谁不算在里面，还有明天会不会再变。

### 依据

[Kimball Group：粒度](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/)、[Kimball Group：第二种，添一行](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/)、[Kimball Group：晚到的事实](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/late-arriving-fact/)、[Postgres：表是怎么接的](https://www.postgresql.org/docs/current/queries-table-expressions.html)
