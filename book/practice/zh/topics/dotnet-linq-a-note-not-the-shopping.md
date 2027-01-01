---
name: LINQ：写下来的是条子，不是结果
line: 条子还在口袋里，鱼还在水里。
need: 做过“C#：会别的语言，先看这几处”；用过 `filter` 和 `map`，或者 Python 的列表推导
time: 约 55 分钟
out: 一份不会给同一个人打两次电话的催书名单，少跑了九趟书架
checked: 2027-01-01
---
## 讲解

早上出门，外婆塞给我一张条子：把名字里有“鱼”字的都买回来。

我揣着条子去菜市场。条子在口袋里，鱼还在水里。

走到摊子前面，老板刚好又搬来一筐黄鱼。外婆写条子的时候，是没有黄鱼的。

我买不买？

### 等你要了，它才去拿

C# 里从一堆东西挑几样，用的是 LINQ。看着跟 `filter`、`map` 一个样子：

```csharp
List<string> fish = ["鲈鱼", "带鱼", "虾"];

var wanted = fish.Where(name =>
{
    Console.WriteLine($"  翻到 {name}");
    return name.EndsWith("鱼");
});

Console.WriteLine("条子写好了");
fish.Add("黄鱼");

Console.WriteLine($"一共 {wanted.Count()} 条");
Console.WriteLine(string.Join("、", wanted));
```

打印出来：

```text
条子写好了
  翻到 鲈鱼
  翻到 带鱼
  翻到 虾
  翻到 黄鱼
一共 3 条
  翻到 鲈鱼
  翻到 带鱼
  翻到 虾
  翻到 黄鱼
鲈鱼、带鱼、黄鱼
```

看三处。

“条子写好了”排在最前面。`Where` 那一句跑完，一条鱼也没有翻。

黄鱼是后来才加的，也在里面。它拿着条子去看的，是那一刻摊子上有什么。

“翻到”有两遍。问了一次几条，又问了一次是哪些，它就老老实实从头翻了两遍。

JavaScript 的 `filter` 是当场就买回来的。用惯了那边的人，都以为 `wanted` 是一袋鱼。它是一张条子。

### 买回来，就是 ToList

要鱼，不要条子，在后面加一句 `.ToList()`。它当场去翻一遍，把结果装进袋子，以后怎么问，都是看袋子，不再跑。

什么时候加？

- 后面要用不止一次的。
- 翻一遍很贵的，里面要查数据库、读文件、问别人的接口。
- 要的是“这一刻的样子”，后面那堆东西还会变。

只用一次，接着就去循环它，不加也行，还少装一个袋子。

### 只要一个，有四种要法

| 写法 | 没有的时候 | 有好几个的时候 |
|---|---|---|
| `First(…)` | 报错停下 | 给头一个 |
| `FirstOrDefault(…)` | 给你一个空 | 给头一个 |
| `Single(…)` | 报错停下 | 也报错停下 |
| `SingleOrDefault(…)` | 给你一个空 | 报错停下 |

这个“空”，是对类和 `record` 说的。一堆 `int` 里没有找到，给你的是 0，看着像真的，这时候先用 `Any` 问有没有。

照编号找一个人，本来就该只有一个，用 `Single` 那一种。多出来一个，是出了事，早点停下来好。

找不到很平常的，比如“他今天有没有借书”，用 `OrDefault`，然后记得先看是不是空。写成 `First`，平时没事，哪天真的没有，就是一句 `Sequence contains no matching element`。

### 归堆

把一堆东西按某一样分开，是 `GroupBy`。一位客人买了三样，就是他名下一小堆。

```csharp
foreach (var person in orders.GroupBy(order => order.Who))
{
    Console.WriteLine($"{person.Key} 买了 {person.Count()} 样");
}
```

`person.Key` 是分堆用的那个名字，`person` 自己就是那一小堆，还可以接着挑、接着排。

### 换到数据库，还是这张条子

后面用 EF Core 接数据库，写的也是 `Where`、`OrderBy`、`First`，样子一点不变。只是条子不在你手上翻了，它被翻成一句 SQL，送到数据库去。

送出去的时刻一样：不是写下来的时候，是你要的时候。循环了两次，就送两次。

所以先在这里把它认清楚，到那边会少掉很多夜里的电话。

我把黄鱼买了。外婆看了看，说，我没说要黄鱼啊。我把条子拿出来，她看了半天，说，哦。

## 主题 · LINQ：写下来的是条子，不是结果

### 开始前问

1. `filter` 或者列表推导，写过吗？写完那一句，结果在不在了？
2. 有没有过这样的事：同一件东西，你让程序去拿了好几次，自己不知道？

### 起始代码

先敲 `dotnet --version`，要 10 以上。到平时放练习的地方：

```bash
dotnet new console -n Library
cd Library
```

已经有 `Library` 的，换个名字。`Program.cs` 整个换成这份：

```csharp
// 晚上关门前，打印明天要打电话的人
var today = new DateOnly(2027, 3, 10);
var shelfTrips = 0;

List<Loan> loans =
[
    new("小满", "海边的房子", new DateOnly(2027, 3, 1)),
    new("老方", "修自行车", new DateOnly(2027, 3, 20)),
    new("小满", "做面包", new DateOnly(2027, 3, 4)),
    new("顾姐", "认星星", new DateOnly(2027, 3, 9)),
    new("老方", "种番茄", new DateOnly(2027, 2, 24)),
];

var late = loans.Where(loan => loan.Due < today).Select(loan => new Call(loan.Who, loan.Title, today.DayNumber - loan.Due.DayNumber, WhereIs(loan.Title)));

Console.WriteLine($"过期的 {late.Count()} 本");
if (late.Any())
{
    Console.WriteLine($"最久的是《{late.OrderBy(call => call.Days).First().Title}》");
}
foreach (var call in late)
{
    Console.WriteLine($"{call.Who}  《{call.Title}》  {call.Days} 天  {call.Shelf}");
}

var vip = loans.First(loan => loan.Who == "阿宁");
Console.WriteLine($"阿宁借着《{vip.Title}》");
Console.WriteLine($"去查了 {shelfTrips} 次书架");

// 假装很慢：每叫一次，就要去翻一遍书架
string WhereIs(string title)
{
    shelfTrips++;
    return $"{title.Length} 号架";
}

record Loan(string Who, string Title, DateOnly Due);
record Call(string Who, string Title, int Days, string Shelf);
```

图书馆的人留了三句：

```text
小满昨天接了两个电话，问我们是不是有毛病。一个人一行，书写在一起。
越久没还的排越前面。
只有四本过期，查书架却要等老半天。
```

### 跳过小题

1. （第 1 步）`var late = loans.Where(…)` 这一句跑完，书架查了几次？
2. （第 2 步）找不到也很平常的，用 `First` 还是 `FirstOrDefault`？
3. （第 3 步）什么时候该加 `.ToList()`？

### 学完能做到

- 指着一句 LINQ，说得出它什么时候才真的去拿、拿几次。
- 在 `First`、`FirstOrDefault`、`Single` 里挑对一个，说得出理由。
- 用 `GroupBy` 把一堆东西归给各自的人。

### 不讲

`from … in … select` 那种写法，认得就行；自己写一个 LINQ 方法；`IQueryable` 怎么变成 SQL。

### 依据

[微软：LINQ 查询什么时候才执行](https://learn.microsoft.com/zh-cn/dotnet/csharp/linq/get-started/introduction-to-linq-queries)、[微软：Enumerable 的方法](https://learn.microsoft.com/zh-cn/dotnet/api/system.linq.enumerable)、[微软：给数据分组](https://learn.microsoft.com/zh-cn/dotnet/csharp/linq/standard-query-operators/grouping-data)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不跑，猜最后那句会说查了几次书架；再跑一次 | 看到它停在阿宁那里；写下自己猜的数 |
| 2 | 让没借书的阿宁也打得出来 | 程序走到最后；看见真的次数，跟自己猜的比 |
| 3 | 让每本过期的书只查一次书架 | 最后一句是 4 次；说得出原来多出来的是哪几句要的 |
| 4 | “最久的是”那一行好像不对，找出来改好 | 最久的是《种番茄》，14 天 |
| 5 | 一个人一行，越久的越前面 | 三行，老方、小满、顾姐；小满那行有两本书 |
| 6 | 写一句话回给图书馆的人 | 说了小满为什么接两个电话、现在会怎样，没有提 `GroupBy` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 一定先让他猜，写下来。多数人会说 4。
- 跑出来停在 `Sequence contains no matching element`，第 26 行。
- 过关前问：停下来之前，书架查过没有？
- 参考答案：查过。前面已经问了几本、最久的、每一本，都去翻过了。

**第 2 步**
- 提示：① 找不到的时候，`First` 会怎样？ ② 换成给空的那一种。 ③ 给了空，下一句还能直接 `.Title` 吗？
- 参考：

```csharp
var vip = loans.FirstOrDefault(loan => loan.Who == "阿宁");
Console.WriteLine(vip is null ? "阿宁没有借书" : $"阿宁借着《{vip.Title}》");
```

- 现在最后一句是“去查了 13 次书架”。停一停，跟他写的数放在一起。
- 过关前问：能不能用 `Single`？
- 参考答案：不能。一个人可以借好几本，有两本它就停下来报错。

**第 3 步**
- 请他一句一句加起来：数几本、问有没有、找最久的、循环，各翻了几趟。可以在 `WhereIs` 里加一行打印，让他看着数。
- 现在的版本里分别是 4、1、4、4。其实数几本的时候可以不查书架，可是它还是照着条子把每一样都做了一遍。
- 提示：① `late` 是鱼，还是条子？ ② 在哪一句后面买回来？ ③ `.ToList()` 放在 `Select(…)` 后面。
- 改完是 4 次。
- 必讲：这里的 `shelfTrips++` 是为了看得见才写的。真的代码里，不要在 `Where`、`Select` 里偷偷改外面的东西。
- 过关前问：那是不是每一句后面都加 `.ToList()`？
- 参考答案：不是。只用一次的不用。中间加一个，多装一个袋子，接到数据库上还会先把整张表搬回来。

**第 4 步**
- 提示：① 名单里 14 天的是哪一本？ ② `OrderBy` 是从小到大，还是从大到小？ ③ `OrderByDescending`；或者 `MaxBy(call => call.Days)`，直接要最大的那个，没有的时候给空。
- 过关前问：这一行原来一直是错的，为什么没有人说？
- 参考答案：它不报错，书名也是真的。要有人拿着名单对一遍才知道。

**第 5 步**
- 提示：① 按谁分堆？ ② 每一堆里有几本，怎么串成一句？ ③ 堆跟堆之间，按每堆里最久的那本来排。
- 参考：

```csharp
foreach (var person in late.GroupBy(call => call.Who).OrderByDescending(group => group.Max(call => call.Days)))
{
    var books = person.OrderByDescending(call => call.Days).Select(call => $"《{call.Title}》{call.Days} 天，{call.Shelf}");
    Console.WriteLine($"{person.Key}  {string.Join("；", books)}");
}
```

- 对的样子：

```text
老方  《种番茄》14 天，3 号架
小满  《海边的房子》9 天，5 号架；《做面包》6 天，3 号架
顾姐  《认星星》1 天，3 号架
```

- 过关前问：两位都叫小满，会怎样？
- 参考答案：会被归成一个人。真的系统里按读者编号分，不按名字。

**第 6 步**
- 参考：“她借了两本，名单上写了两行，我们就打了两次。现在一个人一行，书写在一起。排的次序也改好了，最久的在最上面。”
- 他要是说“不会再出错了”，请他改成说得准的那句。

### 跳过小题的答案（只给 AI 看）

1. 一次也没有。要等后面有人来要。
2. `FirstOrDefault`，再看是不是空。
3. 要用好几次、翻一遍很贵，或者要留住这一刻的样子。

### 常见错误（只给 AI 看）

- 把 `.ToList()` 加在 `loans` 后面：没有用，`loans` 本来就是袋子，翻书架的是后面的 `Select`。
- 一边循环一个 `List`，一边往里加或者删：`Collection was modified`。先 `ToList()` 抄一份再循环。
- `Count` 和 `Count()`：袋子上的没有括号，是写着的数；条子上的有括号，是去数一遍。
- 为了凑成一句，写了五层。拆成两句，给中间那个起个名字。

### 讲清楚

1. 同事说：“我只写了一句查询，怎么数据库收到三次？”你先看哪里？
2. 英文试一句：Where doesn't run anything yet. It runs when you loop over it.

答案要点（只给 AI 看）：

1. 看那句的结果后来被要了几次：数过一次，问过有没有，又循环了一次，就是三次。买回来一次，后面都看袋子。
2. 接得上一个例子就好：I counted it, then I looped over it, so it ran twice.

### 下一个主题

会写一段程序，也会挑东西了。下一个，开一扇门，让别人用浏览器来问。
