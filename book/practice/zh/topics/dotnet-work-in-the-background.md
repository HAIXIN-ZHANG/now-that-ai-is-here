---
name: 后台干活：先说收到，再慢慢做
line: 单子插在钉子上，店要关门了，还剩三张。
need: 做过“依赖注入”和“async：别举着电话等”
time: 约 70 分钟
out: 一间关门前会把收下的都烤完的蛋糕店，和一句说得准的“断电了会怎样”
checked: 2027-01-01
---
## 讲解

柜台后面的墙上有根钉子。有人来订蛋糕，店员写一张单子，往钉子上一插，说，收到了，下午来拿。

烤的人在里面，从钉子上取一张，烤一个，再取一张。

前面的人走得快，后面的人不慌。这根钉子，是店里最便宜的一样东西。

### 最省事的写法

接口里要做一件慢的事，又不想让人等。最容易想到的是，丢出去，不管了：

```csharp
app.MapPost("/cakes", (string cake) =>
{
    _ = Task.Run(() => Bake(cake));
    return "收到";
});
```

试一次，真快。

然后发现三件事。烤坏了，没有人知道，连一行报错都没有，因为没有人在等它。来了一百张单子，一百个一起塞进烤箱。店一关，正在烤的那些，全都不见了。

### 钉子和烤的人

.NET 里，钉子叫 `Channel`，烤的人是 `BackgroundService`。

```csharp
builder.Services.AddSingleton(Channel.CreateBounded<Order>(100));
builder.Services.AddHostedService<Baker>();
```

```csharp
class Baker(Channel<Order> nail) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken closing)
    {
        await foreach (var order in nail.Reader.ReadAllAsync(closing))
        {
            await Bake(order, closing);
        }
    }
}
```

接口那边只做一件事，`await nail.Writer.WriteAsync(order)`，插上去，回一个 202，意思是“收下了，还没有做”。

`await foreach` 是钉子上没有单子的时候，站在旁边等，不占人。

那个 100，是钉子上最多插一百张。满了，来插的人就在那里等一等。没有这个数，单子会一直往上插，直到墙塌下来。

### 一个烤坏了，别把店关了

有人订了一个没有模子的。烤的人停下来，说，没有这种模子。

然后整家店关门了。

```text
crit: The HostOptions.BackgroundServiceExceptionBehavior is configured to StopHost.
      A BackgroundService has thrown an unhandled exception, and the IHost instance is stopping.
```

这是 .NET 故意的。一直开着的那一位倒了，与其外面照样收单、里面没有人烤，不如整个停下，让人看见。

所以烤每一个的时候，各自接住：记一行，接着烤下一个。坏的那一张，也要有个去处，不能喊一声就算了。

### 要关门了

换新的一版，旧的那个程序会收到一声“准备关门”。`closing` 就是这一声。

上面那样写，把 `closing` 一路交给了烤箱，是听见就走。烤到一半的扔下，钉子上的也扔下：

```text
开始烤 1 号 lemon
烤好了 1 号
开始烤 2 号 lemon
      Application is shutting down...
```

四张单子，只有一张做完。客人手里都有一句“收到”。

换一种走法：听见以后，不再插新的，把钉子上剩下的做完再走。

```text
      Application is shutting down...
烤好了 2 号
开始烤 3 号 lemon
烤好了 3 号
开始烤 4 号 lemon
烤好了 4 号
```

也不能一直赖着。.NET 默认等三十秒，放容器的地方也有自己的耐心，到了时候就拉闸。所以这个办法只够做几秒钟的小活。

### 断电

上面都是好好关门。要是断电呢，或者机器坏了？

钉子在墙上，单子是纸。程序里的那根钉子，在内存里，一断电，什么都没有。

客人的钱已经收了的，这样不行。单子得插到店外面去，插在一个关了门也还在的地方：

| 插在哪里 | 适合 |
|---|---|
| 自己数据库里的一张表 | 已经有数据库，单子不太多，想跟订单一起存 |
| Amazon SQS | 已经在 AWS 上，几个程序要分着做 |
| Azure Service Bus | .NET 的团队在 Azure 上，多半就是它 |

后两样做的是同一件事：存住单子，一次给一个人，做完了说一声才划掉，没有说的，过一会儿再给别人。做了几次都不行的，移到另一根钉子上，那叫死信队列（dead-letter queue）。

不一样的地方也有。两边都能照次序给、认出重复的，可是都要你开口：Service Bus 建队列的时候打开 sessions 和重复检测，最便宜的 Basic 那一档没有；SQS 选 FIFO 那一种。名字对得上，脾气要各看各的说明。

不管插在哪，有一件事省不掉：同一张单子，有可能给你两次。烤以前看一眼，这个号是不是已经烤过了。

六点了，店员把门上的牌子翻过来。里面的人探出头，问，还有吗？店员看了看钉子，说，还有三张。他又把围裙系上了。

## 主题 · 后台干活：先说收到，再慢慢做

### 开始前问

1. 网站说“处理中，稍后发邮件给你”，你觉得后面发生了什么？
2. 程序正做到一半，你按了 `Ctrl+C`，那一半去哪里了？

### 起始代码

`dotnet --version` 要 10 以上。到平时放练习的地方：

```bash
dotnet new web -n Cakes
cd Cakes
```

已经有 `Cakes` 的，换个名字。`Program.cs` 整个换成：

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Console.WriteLine($"我是 {Environment.ProcessId} 号程序");

var next = 0;
app.MapPost("/orders", (string cake) =>
{
    var order = new Order(Interlocked.Increment(ref next), cake);
    _ = Task.Run(() => Bake(order));
    return Results.Accepted(value: $"收到，{order.Number} 号");
});

app.Run();

// 假装烤一个要一秒
static async Task Bake(Order order)
{
    Console.WriteLine($"开始烤 {order.Number} 号 {order.Cake}");
    await Task.Delay(1000);
    if (order.Cake == "plain")
    {
        throw new InvalidOperationException("没有这种模子");
    }
    Console.WriteLine($"烤好了 {order.Number} 号");
}

record Order(int Number, string Cake);
```

开起来，留着这个终端，烤的情形都看它：

```bash
dotnet run -- --urls http://127.0.0.1:5102
```

另开一个终端来订：

```bash
curl -X POST 'http://127.0.0.1:5102/orders?cake=lemon'
curl -X POST 'http://127.0.0.1:5102/orders?cake=plain'
```

店主的话：

```text
有人订了 plain，网页说收到，到现在也没有蛋糕，我们一点都不知道。
烤箱一次只能放一个。
昨天下午你们换了新版，有几位客人的单子就没了。
```

### 跳过小题

1. （第 1 步）`_ = Task.Run(…)` 里面出了错，会在哪里看见？
2. （第 3 步）`BackgroundService` 里有一个错没有接住，默认会怎样？
3. （第 5 步）程序突然断电，`Channel` 里没做的单子还在不在？

### 学完能做到

- 说得出丢出去不管，会丢掉哪三样。
- 写一个一直开着的后台服务，坏一个不停店，关门前把收下的做完。
- 说得准它扛得住什么、扛不住什么，什么时候该请一个队列。

### 不讲

真的去 AWS 上建队列，在“AWS：让几样服务一起干活”那组里。Hangfire、Quartz 这些包、定时跑的活，这里只提个名字。

### 依据

[微软：ASP.NET Core 里的后台服务](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/host/hosted-services)、[微软：Channel](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/channels)、[微软：.NET 通用主机](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/generic-host)、[AWS：SQS 是什么](https://docs.aws.amazon.com/zh_cn/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html)、[微软：写给 AWS 用户的消息服务对照](https://learn.microsoft.com/zh-cn/azure/architecture/aws-professional/messaging)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照店主说的三件事，一件一件让它出现 | 看见：`plain` 坏了没有声音；三个一起烤；`Ctrl+C` 以后有单子没做完 |
| 2 | 换成钉子和烤的人 | 连着订三个，一个接一个烤；接口还是马上回 202 |
| 3 | 订一个 `plain`，看整家店停下；再让它只坏一个 | 日志里有整段报错和是几号；后面那张照样烤好 |
| 4 | 关门前把收下的做完 | 订四个，马上 `Ctrl+C`，四个都说“烤好了” |
| 5 | 断一次电 | 说得出丢了几张，为什么第 4 步的办法救不了 |
| 6 | 替店主选一根店外的钉子，写三句理由 | 有选哪个、为什么、还要防着哪一件事 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 一件一件来：先订 `plain`；再连着订三个 `lemon`，几乎同时说“开始烤”；再订一个，马上到那个终端按 `Ctrl+C`。
- 提示：① `plain` 的错去哪里了？没有人 `await` 它。 ② 前面那个 `_ =` 是什么意思？“我知道有回音，我不要。”
- 过关前问：那把 `_ =` 换成 `await` 不就好了？
- 参考答案：错看得见了，可是客人要站在那里等烤好。

**第 2 步**
- 提示：① 钉子全店一根，怎么登记？ ② 烤的人用 `AddHostedService`，跟着店开门。 ③ 接口的括号里要一根钉子，插上去就回话。
- 参考，接口那段：

```csharp
app.MapPost("/orders", async (string cake, Channel<Order> nail) =>
{
    var order = new Order(Interlocked.Increment(ref next), cake);
    await nail.Writer.WriteAsync(order);
    return Results.Accepted(value: $"收到，{order.Number} 号");
});
```

- `Baker` 照讲解里那段写。`Bake` 搬进去当它的方法，多收一个 `CancellationToken closing`，交给 `Task.Delay(1000, closing)`。文件头上加 `using System.Threading.Channels;`。
- 过关前问：烤的人要用数据库，括号里能直接写 `DbContext` 吗？
- 参考答案：不能。他从早站到晚，数据库连接是一桌一口的锅。要用 `IServiceScopeFactory`，每烤一个开一桌，用完收掉。

**第 3 步**
- 先订一个 `plain`，看日志里的 `crit` 和 `StopHost`，再去 `curl` 一次，店已经关了。
- 提示：① 接在哪一层？一张单子一层，不是包住整个循环。 ② 记的时候带上整个错和单号。 ③ 接完，循环接着走。
- 过关前问：坏的那一张，客人那边怎么办？
- 参考答案：要有个地方写着它没成：订单的状态改成“没做成”，给客人看得见，或者放到一边让人来看。只记日志，客人还是不知道。

**第 4 步**
- 提示：① 听见 `closing`，别马上扔下，先不收新的。 ② `nail.Writer.TryComplete()` 是“不再插了”。 ③ 那取单子的和正在烤的，还要不要听 `closing`？
- 参考：

```csharp
class Baker(Channel<Order> nail, ILogger<Baker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken closing)
    {
        // 听见要关门，不再插新的；已经插上的做完
        using var _ = closing.Register(() => nail.Writer.TryComplete());

        await foreach (var order in nail.Reader.ReadAllAsync(CancellationToken.None))
        {
            try
            {
                await Bake(order);
            }
            catch (Exception problem)
            {
                logger.LogError(problem, "{Number} 号没有烤成", order.Number);
            }
        }
    }

    // 假装烤一个要一秒
    private static async Task Bake(Order order)
    {
        Console.WriteLine($"开始烤 {order.Number} 号 {order.Cake}");
        await Task.Delay(1000);
        if (order.Cake == "plain")
        {
            throw new InvalidOperationException("没有这种模子");
        }
        Console.WriteLine($"烤好了 {order.Number} 号");
    }
}
```

- 先照第 2 步的样子订四个、马上关一次，看只做完一两张，再改。
- 过关前问：钉子上有四十张，每张一秒，会怎样？
- 参考答案：默认只等三十秒，后面的还是丢。可以把 `HostOptions.ShutdownTimeout` 调长，可是放容器的平台也有自己的时间，两边都要改，而且谁都不喜欢换一次版等五分钟。

**第 5 步**
- 先订四个，再在另一个终端硬关。号码用它开门时自己打的那一个，先念一遍，是自己这个程序，再敲：`kill -9 那个号码`。Windows 用 `taskkill /F /PID 那个号码`。
- 有时那个号码外面还有一层 `dotnet run`，关掉里面那个，外面自己会走。
- 重开，钉子是空的。
- 过关前问：硬关的时候，为什么连 `closing` 都没有听见？
- 参考答案：那是直接拉闸，没有人来喊一声。

**第 6 步**
- 先问三件事：有没有数据库了、跑在哪里、丢一张要不要紧。蛋糕收了钱，要紧。
- 小店，已经有数据库：单子跟订单一起写进一张表，烤的人来取，最省事。跑在 AWS 上，以后要开两家店分着烤：SQS。
- 每一种都要防着同一张来两次。请他说烤以前看什么。
- 过关前问：店员先存了订单，再去插单子，中间断电呢？
- 参考答案：订单有了，单子没有，永远不会烤。写在同一个数据库、同一次事务里，就没有这条缝。用队列的，也常常先写进一张表，再由人搬过去，这叫 outbox。

### 跳过小题的答案（只给 AI 看）

1. 哪里也看不见。没有人等它。
2. 整个程序停下，日志里一行 `crit`。
3. 不在。它在内存里。

### 常见错误（只给 AI 看）

- `ExecuteAsync` 里一上来就是一大段不等的计算。.NET 10 起，它整段都在后台跑，不挡开门；更老的版本会挡住，第一个 `await` 以前的都要快。老项目里碰到开门特别慢，可以来看这里。
- 用 `CreateUnbounded`：平时没事，忙的那天内存涨到停。
- 接口回了 200：事情还没有做完，202 才是实话。
- 开了两份程序：各有各的钉子，订单号也各数各的。要合在一起，就得到外面去。

### 讲清楚

1. 同事说：“发邮件这种小事，`Task.Run` 一下就好了。”你怎么回？
2. 英文试一句：What happens to queued jobs when you deploy a new version?

答案要点（只给 AI 看）：

1. 问他一句：没发出去，谁会知道？再说两件：换版的时候正在发的会丢；出了错没有声音。丢得起的，用后台服务接住错就够；丢不起的，先存下来。
2. With an in-memory queue, we stop taking new ones and finish what's there, within about thirty seconds. Anything that can't be lost goes to a durable queue such as SQS.

### 下一个主题

程序这一头，从窗口到后厨都走过了。下一个，坐下来听：人家开口闭口都是 Azure，你怎么听得懂。
