---
id: airflow
checked: 2026-12-31
---
## 全貌 · Airflow：到哪一步了

### 开始前问

1. 用 cron 定时跑过东西吗？断在中间的那次，你是怎么找到断在哪的？
2. 你手上有没有哪个脚本，不敢跑第二遍？

### 要回答的大问题

夜里要做的不是一件，是好几件，一件等一件。断了，怎么知道断在哪；再跑一遍，怎么知道不会多算？

### 贯穿的例子

一家小图书馆，每天早上六点出一张单子：哪些书今天到期。先从借书的系统里搬昨天的记录，再查一遍有没有缺了日子的，最后写进单子。八点开门，前台照着单子打电话。

### 几个部分

- **Airflow：** 按点叫人、记着到哪一步的程序。真的搬和算，还是别人在做。
- **DAG：** 一张图，写着有哪几步，谁等谁。
- **task：** 图上的一步。每一步有自己的状态，自己的日志。
- **logical date：** 这一趟算哪一天的。补跑的时候，靠它知道是哪天。
- **重试和 backfill：** 一个是断了自己再来，一个是把过去的几天补上。
- **callback：** 哪一步红了，替你叫一声。

### 讲的顺序

| 段 | 讲什么 | 问什么 |
|---|---|---|
| 1 | 把一个长脚本拆成几步，写清谁等谁。红了先找最前面那一步，修好从那里接着跑 | 搬记录那步断了，写单子那步也没有绿，它坏了吗？ |
| 2 | 一趟跑一遍和跑十遍，结果要一样。先做到这个，才敢让它自己重试，才敢补过去的几天 | 写单子写到一半断了，再跑一遍，会不会一本书打两次电话？ |
| 3 | 页面上红了，要有人看见。改这张图以前，先念一遍，再对着假的库跑一天 | Airflow 自己停了，谁来告诉你？ |

### 答案要点（只给 AI 看）

1. 没有坏，是没有叫它，写着 `upstream_failed`。去看搬记录那步的日志。
2. 要看怎么写的。只管往里加，就会有两份；先把那天的拿掉，再放新的，两件事一起成，就不会。
3. 它自己说不出来。要有一个不在它里面的，每天看一眼单子出来了没有。

### 容易误会的地方（只给 AI 看）

- 以为用了 Airflow，数就会对。它只管次序和记着，一步绿了，只说明那一步没有报错。
- 以为什么毛病都该多试几次。网断了，等一等会好；日子写错了，再试还是错，只是晚点才知道。
- 以为在里面写“今天”就行。补上个月的时候，“今天”还是今天。
- 以为有了它，就不用 cron 了。一个脚本，十秒跑完的，cron 够用。
- 网上的例子常常没有写是哪一版。Airflow 2 和 3，同一种写法，拿到的日子可能差一天。

### 听懂了的样子

星期三早上没有单子。对方说得出先看哪一步，从哪里接着跑，为什么不会有人接到两个电话，下次怎么不用等前台来问。

### 依据

[Airflow：DAG](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html)、[Airflow：task 和它的状态](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html)、[Airflow：好的做法](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html)、[Airflow：backfill](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html)、[Airflow：callback](https://airflow.apache.org/docs/apache-airflow/stable/administration-and-deployment/logging-monitoring/callbacks.html)
