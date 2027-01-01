---
name: EF Core：它替你跑了几趟
line: 修四辆车，徒弟往仓库跑了九趟，回来的时候还多扛了两千张旧单子。
need: 做过“LINQ”和“依赖注入”；装过 Docker；看得懂最简单的 SELECT
time: 约 70 分钟
out: 一段从十趟变成三趟的代码，和一双会去看它问了什么的眼睛
checked: 2027-01-01
---
## 讲解

修车铺的仓库在后面那条巷子里，来回三分钟。

师傅说，看看今天要修哪几辆。新来的徒弟很勤快，把仓库里所有的单子都扛了回来，二十年的都在，放在地上一张一张翻，翻出四张。

第一辆是谁的？他又跑一趟。要换什么零件？再跑一趟。四辆车，八趟。

中午师傅问，累不累。徒弟说不累。师傅说，我是问仓库的门。

### 替你去问的那个人

数据库就是那间仓库。在 .NET 里，多半由 EF Core 替你去问。你写 C#，它翻成 SQL，问完了，把一行一行的答案变成对象交给你。

先写好仓库里有什么：

```csharp
class Tire
{
    public int Id { get; set; }
    public required string Size { get; set; }
    public int Left { get; set; }
}

class StockDb : DbContext
{
    public DbSet<Tire> Tires => Set<Tire>();
}
```

一个类对一张表，一个属性对一列。`StockDb` 是管这间仓库的人，都叫他 `DbContext`。

问一句，哪些轮胎快没了：

```csharp
var low = db.Tires.Where(tire => tire.Left < 3);
```

这时候还没有人出门。LINQ 那篇说过，写的是条子。条子上写了什么，它肯给你看，`low.ToQueryString()`：

```sql
SELECT t."Id", t."Left", t."Size"
FROM "Tires" AS t
WHERE t."Left" < 3
```

到了 `await low.ToListAsync()`，他才真的去。

### 那一句写在出门前，还是回来后

同样是挑，写的地方不一样，差得很远：

```csharp
await db.Tires.Where(tire => tire.Left < 3).ToListAsync();    // 在仓库里挑好，拿回来两条
(await db.Tires.ToListAsync()).Where(tire => tire.Left < 3);  // 全扛回来，在地上挑
```

`ToListAsync` 是出门的那一下。在它前面的，仓库去做；在它后面的，你自己做。两句的答案一模一样。仓库里有二十条轮胎的时候，快慢也一样。

这就是它难发现的地方。写的时候，仓库里总是只有二十条。

### 一辆车问两遍

另一种，更常见：先拿回四张单子，再在循环里，一张一张去问车主是谁。

单子有一张，问一次。有一百张，问一百次。英文叫 N+1，一次拿单子，N 次拿别的。每一趟都很快，快到看哪一趟都没有毛病，加在一起，页面转了两秒。

办法是出门前想好要带什么回来：

- 只要几样东西，写 `Select`，点名要。车主的名字、零件一共多少钱。数据库自己会把几张表接起来，也会算加法。
- 要整个对象，而且接着要改它，写 `Include`，让它把连着的一起带回来。

平常拿去给人看的，用第一种。带得少，走得快。

### 他手里有个小本子

你从他那里拿走一件东西，他会在本子上记一笔：原来是什么样。

```csharp
var tire = await low.FirstAsync();
tire.Left = 12;
await db.SaveChangesAsync();
```

你没有说要改哪一张表。他对了一遍本子，看见 `Left` 从 2 变成了 12，就去改这一格，别的没动：

```sql
UPDATE "Tires" SET "Left" = @p0 WHERE "Id" = @p1;
```

本子也要花力气记。只看、不改的时候，写一句 `AsNoTracking()`，他就不记了，拿得更快。

麻烦的是，不记的东西，你改了，他不知道。你再叫他 `SaveChangesAsync()`，他翻了翻本子，没有变化，跟你说，好了。

没有报错。他是真的觉得好了。

### 有的话他翻不出来

有人把“快没了”写成自己的一个方法，`Where(t => Shop.IsRunningOut(t))`。编译得过，一跑：

```text
The LINQ expression … could not be translated.
```

他只会翻他认得的。`<`、`&&`、`Contains`、`Sum`，都认得。你自己起的名字，里面写了什么他看不见，翻不成 SQL。

报错很长，后面还好心提议，可以先 `ToListAsync`。照着做，红字没了，又把仓库扛回来了。先试着把里面那句话直接写进 `Where`。

### 他一次只跟一个人走

`DbContext` 手里有本子，所以跟篮子一样，一个请求一个。在网站里这样登记，它默认就是 `Scoped`：

```csharp
builder.Services.AddDbContext<StockDb>(options => options.UseNpgsql(address));
```

同一个他，也不能同时派去两个地方。两句查询用 `Task.WhenAll` 一起发，他多半当场跟你翻脸。没翻脸的那几次更糟，拿回来的东西可能是乱的。

下午徒弟学会了，出门前先问清楚。四辆车，一趟就回来了，手里拿着一张纸。师傅看了看纸，说，内胎呢？

## 主题 · EF Core：它替你跑了几趟

### 开始前问

1. 有没有碰到过：本地很快，到了真的地方，同一页就是慢？
2. 以前查数据库，是自己写 SQL，还是用别的工具替你写？

### 起始代码

敲 `dotnet --list-sdks`，里面要有一行 10 开头的，还有更新的也不要紧。

到平时放练习的地方：

```bash
dotnet new console -n Repairs -f net10.0
cd Repairs
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL --version 10.0.4
```

已经有 `Repairs` 的，换个名字。

先开一个只给这次练习用的 Postgres，只有这台电脑连得到：

```bash
docker run -d --name repairs-db --cidfile db.cid -e POSTGRES_PASSWORD=practice -p 127.0.0.1:55434:5432 postgres:18-alpine
```

`db.cid` 里记着这个容器的编号，后面开和收都只认它。隔天回来，敲 `docker start "$(cat db.cid)"` 接着用。说 `name is already in use` 的，这个名字别人占了，不碰它，换一个，后面每一句里的 `repairs-db` 也跟着换。说 `port is already allocated` 的，先敲 `docker rm "$(cat db.cid)"` 和 `rm db.cid`，再换个端口重来，下面 `ShopDb.cs` 里的 `Port` 跟着改。

新建 `ShopDb.cs`，这是仓库。今天不用改它：

```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

class Customer
{
    public int Id { get; set; }
    public required string Name { get; set; }
}

class Job
{
    public int Id { get; set; }
    public required string Bike { get; set; }
    public DateOnly Due { get; set; }
    public bool Done { get; set; }
    public int CustomerId { get; set; }
    public Customer? Customer { get; set; }
    public List<Part> Parts { get; set; } = [];
}

class Part
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public decimal Price { get; set; }
    public int JobId { get; set; }
}

class ShopDb : DbContext
{
    public static int Trips;
    private static bool watching;

    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Job> Jobs => Set<Job>();
    public DbSet<Part> Parts => Set<Part>();

    protected override void OnConfiguring(DbContextOptionsBuilder options) => options
        .UseNpgsql("Host=127.0.0.1;Port=55434;Database=repairs;Username=postgres;Password=practice")
        .LogTo(Show, [RelationalEventId.CommandExecuting], options: DbContextLoggerOptions.None);

    // 每去一次数据库，打印一行
    private static void Show(string line)
    {
        if (watching)
        {
            var words = line[(line.IndexOf('\n') + 1)..].Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
            Console.WriteLine($"  [{++Trips}] {string.Join(' ', words)}");
        }
    }

    // 没有库就建一个，放进两千张旧单子和五张新的
    public static async Task Open()
    {
        await using var db = new ShopDb();
        if (await db.Database.EnsureCreatedAsync())
        {
            var day = new DateOnly(2027, 3, 10);
            Customer[] people = [new() { Name = "老方" }, new() { Name = "小满" }, new() { Name = "顾姐" }];
            db.AddRange(Enumerable.Range(1, 2000).Select(n => new Job { Bike = $"旧车 {n}", Due = day.AddDays(-n), Done = true, Customer = people[n % 3] }));
            db.AddRange(
                new Job { Bike = "绿色折叠车", Due = day, Customer = people[0], Parts = [new() { Name = "内胎", Price = 12.5m }, new() { Name = "刹车线", Price = 8m }] },
                new Job { Bike = "黑色公路车", Due = day, Customer = people[1], Parts = [new() { Name = "链条", Price = 45m }] },
                new Job { Bike = "小孩的三轮车", Due = day, Customer = people[1], Parts = [new() { Name = "铃铛", Price = 6.9m }] },
                new Job { Bike = "买菜车", Due = day, Customer = people[2] },
                new Job { Bike = "红色山地车", Due = day.AddDays(1), Customer = people[2], Parts = [new() { Name = "外胎", Price = 38m }] });
            await db.SaveChangesAsync();
        }
        watching = true;
    }
}
```

`Program.cs` 整个换成：

```csharp
using Microsoft.EntityFrameworkCore;

await ShopDb.Open();
await using var db = new ShopDb();
var today = new DateOnly(2027, 3, 10);

var all = await db.Jobs.ToListAsync();
var jobs = all.Where(job => job.Due == today && !job.Done).OrderBy(job => job.Id);
Console.WriteLine($"搬回来 {all.Count} 张单子");

foreach (var job in jobs)
{
    var who = await db.Customers.SingleAsync(person => person.Id == job.CustomerId);
    var parts = await db.Parts.Where(part => part.JobId == job.Id).ToListAsync();
    Console.WriteLine($"{job.Bike}  {who.Name}  零件 {parts.Sum(part => part.Price)} 元");
}

// 黑色公路车修好了
var finished = await db.Jobs.AsNoTracking().SingleAsync(job => job.Bike == "黑色公路车");
finished.Done = true;
await db.SaveChangesAsync();
Console.WriteLine("黑色公路车修好了，记下来了");
Console.WriteLine($"去了数据库 {ShopDb.Trips} 次");
```

跑：

```bash
dotnet run
```

说连不上，多半是数据库还在开门，等几秒再来。隔了一天回来的，它可能停着，敲 `docker start "$(cat db.cid)"`。

店里的话：

```text
今天的单子要等好一会儿才出来，以前不会。
还有，黑色那辆我上午就点了“修好了”，下午它还在上面。
```

想从头再来，把这次的库删掉，下次跑会重新建：

```bash
docker exec "$(cat db.cid)" dropdb -U postgres repairs
```

今天全做完了，再收掉整个数据库。在这个文件夹里敲，按编号看一眼，是 `repairs-db` 才往下；没有 `db.cid` 的，先别删，弄清是谁的：

```bash
docker inspect -f '{{.Name}}' "$(cat db.cid)"
docker rm -f -v "$(cat db.cid)"
rm db.cid
```

### 跳过小题

1. （第 2 步）`Where` 写在 `ToListAsync` 前面和后面，差在哪里？
2. （第 3 步）什么叫 N+1？
3. （第 4 步）`AsNoTracking` 拿回来的东西，改了再 `SaveChangesAsync`，会怎样？

### 学完能做到

- 看一段 EF Core，说得出它会去数据库几次，每次拿多少。
- 会让它把问的话打印出来，不靠猜。
- 看到“保存了，没有报错，也没有变”，知道先去找 `AsNoTracking`。

### 不讲

拆成几条查询（`AsSplitQuery`）、两个人同时改一行、直接写 SQL、懒加载、索引。

### 依据

[微软：查得省一点](https://learn.microsoft.com/zh-cn/ef/core/performance/efficient-querying)、[微软：记不记在本子上](https://learn.microsoft.com/zh-cn/ef/core/querying/tracking)、[微软：在哪边算](https://learn.microsoft.com/zh-cn/ef/core/querying/client-eval)、[微软：看它问了什么](https://learn.microsoft.com/zh-cn/ef/core/logging-events-diagnostics/simple-logging)、[微软：DbContext 活多久](https://learn.microsoft.com/zh-cn/ef/core/dbcontext-configuration/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑一次，数它去了几次，第 1 次拿回多少 | 说得出：10 次，第一次拿回 2005 张；哪几行是循环里来的 |
| 2 | 只改第一次，让仓库自己挑 | “搬回来 4 张单子”，SQL 里看得见 `WHERE` |
| 3 | 把循环里的八次去掉 | 四辆车的名字、车主、零件钱都对，总共 2 次 |
| 4 | 找出为什么“修好了”没有存下来 | 多了一句 `UPDATE`；再跑一次，今天只剩 3 辆 |
| 5 | 把“今天要修的”写成一个方法放进 `Where`，看它怎么说，再改回来 | 说得出为什么不照报错里的提议做 |
| 6 | 写给审代码的人，和店里的人各一句 | 有前后的次数，有“记下来了”以前是假的这件事 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 对的样子：`[1]` 是 `SELECT … FROM "Jobs"`，没有 `WHERE`；`[2]` 到 `[9]` 两句一对，共四对；`[10]` 找黑色公路车。最后“去了数据库 10 次”。
- 提示：① 第一句后面有没有条件？ ② 2 到 9 像不像同两句话在重复？ ③ 它们在代码的哪一段里？
- 过关前问：今天要是有四十辆，会是几次？
- 参考答案：1 加 80 加 1，82 次。

**第 2 步**
- 提示：① 哪一个字是“出门”？ ② `Where` 现在在它前面还是后面？ ③ 把 `Where`、`OrderBy` 挪到 `ToListAsync` 前面，`all` 就不要了，下一行打印 `jobs.Count`。
- 对的样子：`var jobs = await db.Jobs.Where(job => job.Due == today && !job.Done).OrderBy(job => job.Id).ToListAsync();`
- 次数还是 10。请他先猜会不会变，再跑。少的是搬的东西，不是趟数。

**第 3 步**
- 提示：① 循环里要的是车主的什么，零件的什么？ ② 只要名字和总价，用 `Select` 点名。 ③ `job.Customer!.Name`、`job.Parts.Sum(part => part.Price)` 都能写在里面。
- 参考：

```csharp
var jobs = await db.Jobs
    .Where(job => job.Due == today && !job.Done)
    .OrderBy(job => job.Id)
    .Select(job => new { job.Bike, Who = job.Customer!.Name, Parts = job.Parts.Sum(part => part.Price) })
    .ToListAsync();

foreach (var job in jobs)
{
    Console.WriteLine($"{job.Bike}  {job.Who}  零件 {job.Parts} 元");
}
```

- 买菜车会变成 `0.0 元`，以前是 `0 元`。这是数据库算出来的写法，钱没有变。
- 用 `Include` 也算对，也是一次，只是整行都带回来了。让他比一比两句 SQL 的长短。
- 过关前问：`job.Customer!.Name` 在 `Select` 里，没有写 `Include`，为什么不会是空的？
- 参考答案：这句翻成了 SQL，是数据库接起来的，C# 这边没有真的去碰 `Customer`。

**第 4 步**
- 提示：① 前面那几行里，有没有一句 `UPDATE`？ ② 他本子上有没有这一辆？ ③ 找那个说“不用记”的字。
- 去掉 `AsNoTracking()`。这一次去 3 次，第三次是 `UPDATE "Jobs" SET "Done" = @p0 WHERE "Id" = @p1`。再跑一遍，今天剩 3 辆，也没有 `UPDATE` 了，因为它已经是 `true`。
- 必讲：程序打印了“记下来了”，可是没有记。`SaveChangesAsync` 会还你一个数，改了几行。要紧的地方，看一眼那个数。
- 过关前问：那是不是以后都不写 `AsNoTracking`？
- 参考答案：只拿去看的，照写，省力气。拿来改的，别写。

**第 5 步**
- 请他在最下面加，再把 `Where` 换成 `Where(job => Rules.IsForToday(job, today))`：

```csharp
static class Rules
{
    public static bool IsForToday(Job job, DateOnly today) => job.Due == today && !job.Done;
}
```

- 报 `could not be translated`。写成文件里的小函数（不放进类），连编译都过不了，说 `CS8110`，是同一个原因的另一张脸。
- 报错里提议先 `ToListAsync` 再挑。让他想一想，又回到第几步了。
- 看完改回来。想把规矩放在一处的，可以写成一个收 `IQueryable<Job>`、还 `IQueryable<Job>` 的方法，里面还是那句 `Where`，它认得。

**第 6 步**
- 参考：“这一段以前要去数据库十次，第一次把两千张旧的都拿回来了。现在三次，列单子只要一次，只拿四张。‘修好了’以前没有存，页面却说存了，现在存了。上午点过的那几辆，要请你们再点一次。没有在真的数据量上量过时间。”
- 有没有人想到“以前点过的都没存”，这一条最要紧。

### 跳过小题的答案（只给 AI 看）

1. 前面的由数据库挑，只拿回要的；后面的先全部拿回来，在自己的内存里挑。
2. 先问一次拿到一串，再为每一个各问一次。
3. 不报错，也不会存。

### 常见错误（只给 AI 看）

- 在循环里写 `await db.…`：先停一下，看能不能在外面一次要好。
- 看见 `Include` 就往上加，五六个叠在一起：一行会重复很多遍。只要几样的，用 `Select`。
- `SaveChangesAsync` 忘了写，或者忘了 `await`。
- 把 `DbContext` 登记成 `Singleton`，或者同一个拿去同时问两句：会说 `A second operation was started`。
- 日志里打开了参数的值（`EnableSensitiveDataLogging`），带到了正式环境：客人的电话会进日志。

### 讲清楚

1. 有人说“EF Core 慢，我们改写 SQL 吧”，你先请他看什么？
2. 英文试一句：How would you find an N+1 problem?

答案要点（只给 AI 看）：

1. 先看它问了几次、每次拿多少。多半是问法的事，改一行就好。看过以后还慢，再谈别的。
2. I turn on SQL logging for one request and count the queries. If the same query repeats once per row, I load what I need in one go, usually with a projection.

### 下一个主题

仓库里的东西会拿了。下一个，仓库正开着门，要在里面加一排架子。
