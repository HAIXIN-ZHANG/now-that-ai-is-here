---
name: async：别举着电话等
line: “您前面还有九位。”他把电话夹在肩膀上，一上午什么也没干。
need: 做过“第一个接口”；别的语言里用过 `await`
time: 约 60 分钟
out: 一张自己量出来的表：同样两百个人来，哪种写法会把“您好”也卡住
checked: 2027-01-01
---
## 讲解

老方打电话给燃气公司。里面放着音乐，说，您前面还有九位。

他不敢挂，把电话夹在肩膀上，坐着。水开了，没有去关。

隔壁阿宁也打了。她听完头一句，按了个 1：“轮到您的时候，我们打给您。”挂了电话，去晾衣服。

两个人是同一时刻办好的。差的是这一上午。

### 一间办公室，一些接线员

.NET 的程序里有一群干活的人，叫线程池（thread pool）。来一个请求，派一个人去接。开始的时候人不多，差不多是这台电脑有几个核就几个。不够了会再招，招得不快。

一个请求，大半时间在等：等数据库，等别人家的接口。等的时候，这个人在干什么，看你怎么写。

```csharp
app.MapGet("/hold", () => { CallGas().Wait(); return "轮到您了"; });

app.MapGet("/callback", async () => { await CallGas(); return "轮到您了"; });

// 假装打给燃气公司，要一秒
static Task CallGas() => Task.Delay(1000);
```

`.Wait()` 是举着电话等。人还在，手占着。

`await` 是“轮到了打给我”。这个人放下电话就去接别的，等有了回音，再来一个人，接着往下做。

### 一个人试，量不出来

两条各问一次，都是一秒。

换两百个人一起来，同时再有一个人进来说声“您好”，那一条什么都不用等，本来该马上回。在一台十二个核的电脑上量，是这样：

| | 一个人来 | 两百个人一起来 | 那声“您好”等了多久 |
|---|---|---|---|
| `/hold` | 1.0 秒 | 4.9 秒 | 3.6 秒 |
| `/callback` | 1.0 秒 | 1.0 秒 | 0.0 秒 |

`/hold` 那边，人全举着电话。来说“您好”的，没有人接。

这就是最气人的地方。CPU 是闲的，内存是够的，也没有报错。网站就是慢，连跟它无关的那几条都慢。

你的电脑核多核少，数会不一样。两行的差别会在。

### 认得出举着电话的

除了 `.Wait()`，还有几种样子：

| 看到 | 换成 |
|---|---|
| `GetAsync(…).Result` | `await GetAsync(…)` |
| `.GetAwaiter().GetResult()` | `await` |
| `Thread.Sleep(1000)` | `await Task.Delay(1000)` |
| `reader.ReadToEnd()`，读文件、读网络 | 找名字后面带 `Async` 的那一个 |

换了一处，外面那层也要跟着改成 `async`，再外面那层也是，一直改到接口那里。有点烦。中间哪一层偷懒用 `.Result` 接住，就又有一个人举着电话。

方法不返回东西的，写 `async Task`，别写 `async void`。`void` 的意思是没有人等它，它里面出了错，也没有人接得住，能把整个程序带倒。

### 一件一件等，还是一起等

三样东西，互相不靠着，可以一起去问：

```csharp
var stock = AskStock();
var price = AskPrice();
var page = $"{await stock} 件，{await price} 元";
```

前两行把两个电话都打出去，第三行才等。一样一秒，合起来还是一秒。

写成 `await AskStock()` 换行再 `await AskPrice()`，就是两秒。不算错，只是老实。

### 对方已经挂了

有人点了“查全部”，等不及，把网页关了。你的程序不知道，还在一页一页地翻旧账单。

.NET 会告诉你，只要你肯听。接口的括号里加一个 `CancellationToken`，它就有人给，一路传下去：

```csharp
app.MapGet("/bills", async (CancellationToken hungUp) =>
{
    for (var page = 1; page <= 5; page++)
    {
        await Task.Delay(1000, hungUp);
        Console.WriteLine($"翻完第 {page} 页");
    }
    return "都翻完了";
});
```

两秒半的时候对方挂了，打印出来只有：

```text
翻完第 1 页
翻完第 2 页
```

能传的地方都传下去，查数据库的、问接口的，多半都收。有一种不要传：已经收了钱，正在记账的那几步。对方挂不挂，都得做完。不传，也只是不会因为他挂了就停；店里忽然停电，还是会断在一半。所以钱的事，动手以前先记一笔，来了电好接着对。

老方的电话通了。他说，啊，我忘了要问什么了。

## 主题 · async：别举着电话等

### 开始前问

1. 在你会的语言里，`await` 一件要等的事，别的请求还接不接得进来？
2. “网站慢，可是 CPU 才百分之五”，见过没有？

### 起始代码

`dotnet --version` 要 10 以上。到平时放练习的地方，建一个文件夹 `hotline`，已经有的就换个名字，进去建两个项目：

```bash
dotnet new web -n Calls
dotnet new console -n Crowd
```

`Calls/Program.cs` 整个换成：

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/hello", () => "您好");

app.MapGet("/hold", () =>
{
    AskWarehouse().Wait();
    return "查到了";
});

app.MapGet("/callback", async () =>
{
    await AskWarehouse();
    return "查到了";
});

app.MapGet("/long", async () =>
{
    for (var shelf = 1; shelf <= 5; shelf++)
    {
        await AskWarehouse();
        Console.WriteLine($"翻完第 {shelf} 排");
    }
    return "都翻完了";
});

app.Run();

// 假装去问仓库，要一秒
static Task AskWarehouse() => Task.Delay(1000);
```

`Crowd/Program.cs` 是带一群人来的，整个换成：

```csharp
using System.Diagnostics;

// 用法：dotnet run -- hold 200
var path = args[0];
var people = int.Parse(args[1]);
using var client = new HttpClient { BaseAddress = new Uri("http://127.0.0.1:5090"), Timeout = TimeSpan.FromMinutes(2) };
await client.GetStringAsync("/hello");

var clock = Stopwatch.StartNew();
var calls = Enumerable.Range(1, people).Select(_ => client.GetStringAsync($"/{path}")).ToList();
await Task.Delay(300);
var before = clock.ElapsedMilliseconds;
await client.GetStringAsync("/hello");
Console.WriteLine($"有人来说声您好，等了 {(clock.ElapsedMilliseconds - before) / 1000.0:F1} 秒");
await Task.WhenAll(calls);
Console.WriteLine($"{people} 个人都办完，{clock.ElapsedMilliseconds / 1000.0:F1} 秒");
```

一个终端开 `Calls`，留着：

```bash
cd Calls
dotnet run -- --urls http://127.0.0.1:5090
```

另一个终端带人来，只对自己电脑上这个地址，不拿去打别人的网站：

```bash
cd Crowd
dotnet run -- hold 1
```

### 跳过小题

1. （第 2 步）`/hold` 慢的时候，为什么跟它无关的 `/hello` 也慢？
2. （第 3 步）`.Result` 换成 `await`，外面那层方法要跟着改什么？
3. （第 5 步）对方关了网页，你的程序怎么才会知道？

### 学完能做到

- 在一段代码里，认得出哪一句是举着电话等。
- 会用很多人一起来的办法量，不靠一个人试。
- 把“对方挂了”这件事一路传下去，也说得出哪几步不该停。

### 不讲

锁、`ValueTask`、`ConfigureAwait`、自己开线程。算得很久的活（压图片、算报表）不是等，`await` 帮不上，要搬到后台，“后台干活”那篇里有。

### 依据

[微软：异步编程](https://learn.microsoft.com/zh-cn/dotnet/csharp/asynchronous-programming/)、[微软：ASP.NET Core 的做法，别堵住](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/best-practices)、[微软：查线程池不够用](https://learn.microsoft.com/zh-cn/dotnet/core/diagnostics/debug-threadpool-starvation)、[微软：取消](https://learn.microsoft.com/zh-cn/dotnet/standard/threading/cancellation-in-managed-threads)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 一个人试：`hold 1`、`callback 1`，都记下来 | 两条都是一秒左右，看不出差别 |
| 2 | 先猜再量：`hold 200`、`callback 200`，填一张表 | 有四个自己量的数；说得出 `/hello` 为什么被连累 |
| 3 | 把 `/hold` 改好，再量一次 | 两百个人，一秒多办完，“您好”马上有回音 |
| 4 | 加一条 `/both`，一次要问两件事，各一秒，一共不超过一秒半 | `curl` 计时在一秒半以内 |
| 5 | 让 `/long` 知道对方挂了 | 两秒半就挂断，终端里没有出现“第 3 排” |
| 6 | 读一段别人的代码，圈出举着电话的地方 | 三处都圈到，各写了换成什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 第一次会慢一点，是程序刚醒。跑两遍，记第二遍。
- 过关前问：这时候要是有人来审代码，说两条一样快，你信不信？
- 参考答案：一个人来的时候是一样快，这句话没错。没量过的是很多人一起来。

**第 2 步**
- 一定先写下猜的数。
- 量到的数照他的电脑。核多的，差别小一点；不明显，就把 200 换成 500。别再往上加了，量得出差别就停。
- `hold` 第二次跑会快一些：上一次招来的人还没走。想再看一次，把 `Calls` 关了重开。
- 提示：① 来一个请求，派一个人。两百个都来了，人够不够？ ② 举着电话的那个，能不能抽空去说声您好？ ③ 不够了会再招，可是一次只添一点。
- 过关前问：加机器能不能解决？
- 参考答案：能拖一阵子。人多了，等的也多了，还是都举着电话。先把那一句改了，再谈加机器。

**第 3 步**
- 改两处：`() =>` 前面加 `async`，`.Wait()` 换成前面的 `await`。
- 过关前问：只加 `async`，里面还是 `.Wait()`，行不行？
- 参考答案：不行。`async` 只是允许你写 `await`，站着等的还在站着等。编译会有一行黄字提醒。

**第 4 步**
- 提示：① 先写老实的，两个 `await` 一前一后，用 `curl -w '%{time_total}\n' -s -o /dev/null http://127.0.0.1:5090/both` 看是两秒。 ② 先把两个都叫出去，放进两个名字，再去等。 ③ 或者 `await Task.WhenAll(one, two);`。
- 过关前问：什么时候不能一起问？
- 参考答案：后一件要用前一件的答案。还有同一个数据库连接（`DbContext`）不能同时做两件事，真接上数据库时会碰到。

**第 5 步**
- 先看现在：`curl -m 2.5 http://127.0.0.1:5090/long`，两秒半自己挂断。`Calls` 那边还会一直翻到第 5 排。
- 提示：① 括号里加 `CancellationToken hungUp`。 ② `AskWarehouse` 也要收得下它：`static Task AskWarehouse(CancellationToken hungUp = default) => Task.Delay(1000, hungUp);`。写上 `= default`，别的几条不用改。 ③ 每一次叫它都要传。
- 过关前问：翻到第 3 排的时候顺手扣了一次款，还传不传？
- 参考答案：扣款和记账那几步不传。前面只是看看的，才可以停。不传也不保证做得完，程序会被关掉，网会断：先把这一笔存下来，同一笔带同一个号，扣两次也只算一次，事后再对账。他说得出“还可能断”就够了，不用写。

**第 6 步**
- 给他这一段，请他圈：

```csharp
public string LoadReport(int id)
{
    Thread.Sleep(200);
    var user = users.FindAsync(id).Result;
    var file = File.ReadAllText($"{user.Name}.txt");
    return file;
}
```

- 三处：`Thread.Sleep`、`.Result`、`File.ReadAllText`。改完方法变成 `async Task<string> LoadReportAsync`。这段是看的，不用跑。
- 眼尖的会说，`user.Name` 直接拼进了文件名，别人起个带 `../` 的名字就糟了。说得对，记下来，另外一件事。
- 过关前问：为什么不一次把整个项目都改掉？
- 参考答案：从一条最慢、来的人最多的接口改起，量一次，再改下一条。

### 跳过小题的答案（只给 AI 看）

1. 派去接请求的是同一群人。都举着电话，就没有人去说您好。
2. 改成 `async Task<…>`，再往外的也跟着改，一直到接口。
3. 括号里要一个 `CancellationToken`，再传给每一件要等的事。

### 常见错误（只给 AI 看）

- `Connection refused`：`Calls` 没有开，或者端口不一样。
- 忘了写 `await`：编译一行黄字 `CS4014`，那件事还在做，没有人等它，出了错也不知道。
- 见到慢就包一层 `Task.Run`：换一个人去举电话，人数一个没少。
- 对方挂断以后，日志里一堆 `OperationCanceledException`，以为出事了。多半只是有人关了网页。

### 讲清楚

1. 同事说：“CPU 才百分之五，机器肯定没问题，是网络慢。”你请他去看什么？
2. 英文试一句：Why is calling .Result on a task a problem in a web API?

答案要点（只给 AI 看）：

1. 看有没有跟别人家没关系的接口也一起慢。再去代码里找 `.Result`、`.Wait()`。人都站着等，CPU 当然是闲的。
2. It blocks a thread while it waits. Under load the pool runs out of threads, so even requests that don't wait for anything get slow.

### 下一个主题

会等了。等得最多的，是数据库。下一个，看看你写的那几行，到底让它跑了几趟。
