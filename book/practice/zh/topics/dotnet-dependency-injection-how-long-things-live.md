---
name: 依赖注入：一样东西，该活多久
line: 八号桌的锅底，喝着有点像三号桌的。
need: 做过“第一个接口”；知道构造函数是什么
time: 约 60 分钟
out: 一家不会把两桌的菜算在一起的火锅店，和一句说得清的“为什么”
checked: 2027-01-01
---
## 讲解

火锅店开张那天，店里有三样东西要想好给几份。

一次性手套，要一副拿一副，用完就扔。锅，一桌一口，这一桌吃完就收。冰箱，全店一台，从开门到关门。

没有人会搞错。谁会两桌合用一口锅呢。

可是写成代码，锅和冰箱长得一样，都是一个类，都写着 `new`。

### 写上要什么，有人递给你

.NET 的习惯是，要用的东西不自己 `new`，写在括号里：

```csharp
class Checkout(PriceList prices, Basket basket)
```

意思是：要我干活，先给我一张价目表、一个菜篮子。谁来给？开门以前登记过的，它去找：

```csharp
builder.Services.AddScoped<Basket>();       // 每次点单一个
builder.Services.AddSingleton<PriceList>();  // 全店一张
```

这叫依赖注入（dependency injection）。好处写测试的时候就看得见：`Checkout` 要的东西都写在括号里，由你递给它。想递一张假的价目表，括号里改写成 `IPriceList`，最后那一段会讲到。

登记的时候，你顺手说了另一件事：这样东西活多久。

### 三种活法

| 登记成 | 像 | 什么时候给新的 |
|---|---|---|
| `AddTransient` | 手套 | 每要一次，一副新的 |
| `AddScoped` | 锅 | 每来一个请求，一口新的；同一个请求里，要几次都是同一口 |
| `AddSingleton` | 冰箱 | 从开门到关门，就这一台 |

一桌要了两次手套、两次锅，再看了一眼冰箱。来了两桌，打印出来：

```text
手套 1 和 2，锅 1 和 1，冰箱 1
手套 3 和 4，锅 2 和 2，冰箱 1
```

平常怎么挑？想一句话：这里面，有没有放着“这一位客人”的东西？

- 放着的，用 `Scoped`。篮子、现在登录的是谁、这一次的数据库连接。
- 大家看到的都一样、造一次又很慢的，用 `Singleton`。价目表、缓存。它要给很多人同时用。里面的东西要是会变，就得用扛得住很多人一起改的那种，比如 `ConcurrentDictionary`，普通的 `List` 和 `Dictionary` 不行。
- 小的、不记事的，用 `Transient`。

### 服务员怀里揣着一口锅

锅登记对了，还是会出事。

服务员只有一位，从早站到晚。三号桌来了，他端了一口锅，忘了放下，就这么揣着。八号桌来了，他从怀里拿出来的，还是那一口。

活得长的，抓住了活得短的。代码里是这样：

```csharp
builder.Services.AddScoped<Basket>();
builder.Services.AddSingleton<Checkout>();   // 它的括号里要一个 Basket
```

在自己电脑上，它根本不让你开门：

```text
Cannot consume scoped service 'Basket' from singleton 'Checkout'.
```

话说得很硬，是好事。因为到了正式环境，这一道检查默认是关着的，门照开，客人照来，结账打印出来：

```text
3 桌：，0 元
8 桌：，0 元
```

没有报错。`Checkout` 怀里揣着一个自己的篮子，客人的菜放进了另一个。老板第二天早上才发现，昨晚一分钱没收到。

所以本地那句红字，别用换一种登记的办法把它哄过去，去看是谁揣着谁。

### 谁揣着谁

记住一个方向：活得短的，可以拿活得长的。篮子去看价目表，没有问题，价目表一直都在。反过来不行。

真的有一位从早站到晚的，偏偏每次干活都要一口新锅呢？后台那种一直开着的程序就是这样。让他自己去开一桌，用完收掉：

```csharp
using var table = scopeFactory.CreateScope();
var basket = table.ServiceProvider.GetRequiredService<Basket>();
```

`scopeFactory` 的类型是 `IServiceScopeFactory`。不用自己登记，在括号里写上它，就有人递给你。后台干活那篇会用到。

锅是店里收，不用你洗。用完要收拾的东西，比如数据库连接，这一桌一走，容器替你收。你自己 `new` 出来的，它不管。

### 有人登记了个名字

老项目里还常见这种，前面多一个 `I` 开头的：

```csharp
builder.Services.AddScoped<IPriceList, PriceList>();
```

读作：谁要 `IPriceList`，就给他 `PriceList`。`I` 开头的叫接口（interface），只写着会做哪几件事。想换一家供应商，改这一行。

不用每个类都配一个。只有一种、也不打算换的，直接登记它自己就行。

那天晚上八号桌的客人尝了一口，问，你们这锅底，是不是有点羊肉味？服务员低头看了看怀里。

## 主题 · 依赖注入：一样东西，该活多久

### 开始前问

1. 有没有碰到过：一个人试都好，两个人一起用，东西就串了？
2. 在你会的语言里，一个只造一次、大家共用的东西，你会怎么写？

### 起始代码

`dotnet --version` 要 10 以上。到平时放练习的地方：

```bash
dotnet new web -n Orders
cd Orders
```

已经有 `Orders` 的，换个名字。`Program.cs` 整个换成：

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<Basket>();
builder.Services.AddSingleton<Checkout>();
builder.Services.AddSingleton<PriceList>();

var app = builder.Build();

app.MapPost("/orders", (string table, string dishes, Basket basket, Checkout checkout) =>
{
    foreach (var dish in dishes.Split(','))
    {
        basket.Add(dish);
    }
    return checkout.Close(table);
});

app.Run();

class PriceList
{
    public PriceList() => Console.WriteLine("读了一遍价目表");

    public decimal Of(string dish) => dish switch { "lamb" => 48m, "tofu" => 12m, "cabbage" => 9m, _ => 0m };
}

class Basket
{
    private readonly List<string> dishes = [];

    public void Add(string dish) => dishes.Add(dish);

    public IReadOnlyList<string> Dishes => dishes;
}

class Checkout(Basket basket, PriceList prices)
{
    public string Close(string table) => $"{table} 桌：{string.Join("、", basket.Dishes)}，{basket.Dishes.Sum(prices.Of)} 元\n";
}
```

开起来，这个终端留着：

```bash
dotnet run -- --urls http://127.0.0.1:5081
```

另开一个终端点菜，先三号桌，再八号桌：

```bash
curl -X POST 'http://127.0.0.1:5081/orders?table=3&dishes=lamb,tofu'
curl -X POST 'http://127.0.0.1:5081/orders?table=8&dishes=cabbage'
```

前台的话：

```text
八号桌只点了一份白菜，小票打出来 69 块。
早上第一桌总是对的。我重启一下就好，过一会儿又不对了。
```

### 跳过小题

1. （第 2 步）同一个请求里要两次 `Scoped` 的东西，是同一个吗？下一个请求呢？
2. （第 3 步）`Singleton` 的括号里写了一个 `Scoped` 的，本地会怎样，正式环境会怎样？
3. （第 4 步）把篮子改成 `Transient`，为什么算出来是 0 元？

### 学完能做到

- 看一个类里放着什么，说得出该登记成哪一种。
- 看到 `Cannot consume scoped service`，知道去找谁揣着谁，不是随手换一种登记。
- 说得出为什么这种错一个人试不出来。

### 不讲

别的容器（Autofac 那些）、按名字登记的、自己写一个容器、设计模式的名字。

### 依据

[微软：依赖注入](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/dependency-injection/overview)、[微软：三种活法](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/dependency-injection/service-lifetimes)、[微软：依赖注入要注意的](https://learn.microsoft.com/zh-cn/dotnet/core/extensions/dependency-injection/guidelines)、[微软：ASP.NET Core 里的依赖注入](https://learn.microsoft.com/zh-cn/aspnet/core/fundamentals/dependency-injection)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开起来，照着点两桌，看见八号桌的 69 元；说出前台为什么说“重启就好” | 说得出菜放在哪里、为什么没有人拿走 |
| 2 | 三样东西，各写一句：里面有没有这一桌自己的东西，该活多久 | 一张三行的单子，先不改代码 |
| 3 | 只把 `Basket` 改成 `Scoped`，开一次；读懂那句红字，再看正式环境会怎样 | 说得出谁揣着谁；看见了“0 元” |
| 4 | 改对，两桌分开算 | 三号桌 60 元，八号桌 9 元，再点一遍还是 |
| 5 | 看“读了一遍价目表”打了几次，再想它该不该改 | 说得出为什么它留着不动 |
| 6 | 写一段交代，给明天审代码的人 | 有：现象、原因、改了哪两行、怎么试的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 对的样子：三号桌 `lamb、tofu，60 元`；八号桌 `lamb、tofu、cabbage，69 元`。
- 提示：① 8 号桌的小票上有几样菜？ ② 前面那两样是谁的？ ③ 篮子从什么时候起就在了？
- 过关前问：两桌都用自己的手机，同一个人也没有重复点，为什么还会混？
- 参考答案：篮子全店只有一个，放在服务器里，跟谁的手机没有关系。

**第 2 步**
- 先让他写，不给表。写完再对：`Basket` 有，活一次点单；`PriceList` 没有，大家一样，活到关门；`Checkout` 自己不放东西，可是它的括号里要篮子，所以不能比篮子活得长。
- 第三个多半会写成“没有，所以 Singleton”。先别纠正，下一步它自己会撞上。

**第 3 步**
- 只改一行：`AddScoped<Basket>()`。`dotnet run` 开不起来，报错很长，请他找 `Cannot consume scoped service` 那一句。
- 再看正式环境：

```bash
dotnet run --no-launch-profile -- --urls http://127.0.0.1:5081 --environment Production
```

- 开得起来，点两桌，都是“，0 元”。
- 必讲：菜放进了这一桌的篮子，结账的人看的是他自己怀里那个。没有报错，只有钱不对。
- 过关前问：本地这道检查，能不能让正式环境也开着？
- 参考答案：能，在 `Build()` 前面写 `builder.Host.UseDefaultServiceProvider(options => { options.ValidateScopes = true; options.ValidateOnBuild = true; });`。开门慢一点点，换它当场就说。要不要加，由组里定。

**第 4 步**
- 提示：① 谁活得太长？ ② 结账的人，该跟着这一桌，还是站一整天？ ③ 改 `AddScoped<Checkout>()`。
- 有人会把 `Basket` 改成 `Transient`，红字就没了。让他试：三号桌 0 元。接口要了一个，结账的又要了一个，是两个篮子。
- 过关前问：`Transient` 为什么没有红字？
- 参考答案：它管不着。要一次给一个，是照你说的做的。红字没了，不等于对了。

**第 5 步**
- 每个请求都来一遍，那一句也只打了一次。
- 提示：① 菜价会不会因为来的是谁就不一样？ ② 读一遍要两秒的话呢？
- 过关前问：下午菜价改了，它会知道吗？
- 参考答案：不会，要重开。真的会改的，要给它一个重新读的办法，比如放进缓存，过几分钟就算旧了。

**第 6 步**
- 参考：“八号桌会收到三号桌的菜。篮子登记成了全店一个。现在篮子和结账都跟着一次点单，价目表还是一份。两桌轮着点了三遍，都对。没有试两桌同一秒点。”
- 最后一句要是他真的没有试，就留着。想试，请他把两句 `curl` 后面各加一个 `&`，一起发。

### 跳过小题的答案（只给 AI 看）

1. 同一个；下一个请求是新的。
2. 本地开不起来，说得清清楚楚；正式环境默认不查，开得起来，悄悄地错。
3. 放菜的和结账的，各拿到一个新篮子。结账的那个是空的。

### 常见错误（只给 AI 看）

- `Unable to resolve service for type 'PriceList'`：忘了登记。
- 在方法里自己 `new Checkout(…)`：绕过了登记，以后换不了，也没有人替你收拾。
- 为了省事，全部登记成 `Singleton`：第一位客人来都是对的。
- 为了保险，全部登记成 `Transient`：数据库连接会一次开好几个，同一个请求里存的东西彼此看不见。
- 用 `static` 存这一位客人的东西：跟全店一个篮子是一回事。

### 讲清楚

1. 审代码的时候，看见同事把一个带着 `currentUser` 的类登记成 `Singleton`，你怎么说？
2. 英文试一句：What happens if a singleton depends on a scoped service?

答案要点（只给 AI 看）：

1. 先问一句：两个人同时登录，这里面放的是谁？再说改成 `Scoped`，顺着看有没有活得更长的在用它。
2. It keeps the first one it gets, so it's no longer per request. In Development the container refuses to start. In Production that check is off by default, so you get wrong data with no error.

### 下一个主题

东西给对了。下一个，等别人回话的时候，别把一整个人占住。
