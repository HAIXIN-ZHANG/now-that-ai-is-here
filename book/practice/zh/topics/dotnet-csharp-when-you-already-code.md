---
name: C#：会别的语言，先看这几处
line: 打了十年羽毛球的人，第一次去打网球，球飞进了隔壁停车场。
need: 会一门语言，JavaScript 或者 Python 都行；会在终端里进一个文件夹、敲命令
time: 约 60 分钟
out: 一段算对了钱的 C# 小程序，和一张“手会往老地方伸”的单子
checked: 2027-01-01
---
## 讲解

老魏打了十年羽毛球，周末被同事拉去打网球。

第一拍，手腕一抖，球越过围栏，落进了隔壁停车场。

同事说，你别甩手腕。老魏说，我没甩。又一拍，又去捡球了。他是真的觉得自己没甩。

会一门语言的人来读 C#，眼睛很快就认得，`if`、`for`、花括号都在。手要慢一点，它还记着原来那副拍子。

### 两个整数相除，还是整数

```csharp
var hours = 7 / 2;
Console.WriteLine(hours);
Console.WriteLine(7 / 2.0);
```

打印出来：

```text
3
3.5
```

没有报错，也没有提醒。7 和 2 都是 `int`，除出来也得是 `int`，那半个就扔了。JavaScript 里只有一种数，Python 里 `/` 给小数，都没有教过你要防这一手。

`var` 也不是 JavaScript 那个 `var`。它说的是“这个类型你看得出来，我就不写了”，`hours` 从这一行起就是 `int`，后面再想放一句话进去，编译都过不了。

### 钱用 decimal

```csharp
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1m + 0.2m == 0.3m);
```

打印出来：

```text
False
True
```

上面那种是 `double`，差一点点，你在别的语言里见过。下面那种是 `decimal`，照十进制一位一位记，算钱用它。数字后面那个 `m`，就是在说“这是 decimal”。

两种不能混着算。`double` 乘 `decimal`，编译当场就停，要你先说清楚到底是哪一种。这回它倒是很严。

### 一样的两辆车，它说不一样

```csharp
var left = new Car("ABC-123");
var right = new Car("ABC-123");
Console.WriteLine(left == right);

var first = new Plate("ABC-123");
var second = new Plate("ABC-123");
Console.WriteLine(first == second);

class Car(string number)
{
    public string Number { get; } = number;
}

record Plate(string Number);
```

打印出来：

```text
False
True
```

`class` 比的是“是不是同一个东西”，跟 JavaScript 比两个对象一样。`record` 比的是“里面写的一不一样”，跟两张名片似的，字一样就当是一张。

一份数据，进来、传走、打印出来，多半用 `record`，一行就写完了。有自己的脾气、会变的，用 `class`。

顺手还有一件：这样一行写完的 `record`，写好就不能改里面的字，只能抄一份新的，抄的时候换一个字。

```csharp
Console.WriteLine(first with { Number = "XYZ-789" });
```

打印出来：

```text
Plate { Number = XYZ-789 }
```

### 问号是写给人看的

`string` 后面跟一个问号，`string?`，意思是“这里可能什么都没有”。

你把一个带问号的东西直接拿来用，编译的时候会有一行黄字：

```text
warning CS8602: Dereference of a possibly null reference.
```

它只是提醒，程序照样跑。跑到真的没有的那一天，就停在那里，说 `Object reference not set to an instance of an object`。写 .NET 的人，这句话都背得出来。

所以那行黄字要当真。先问一声有没有，再用：

| 写法 | 意思 |
|---|---|
| `who?.Length` | 有就问长度，没有就算了，给你一个空 |
| `who ?? "散客"` | 有就用它，没有就用后面这个 |
| `who!` | “我保证有，别说了。”编译器就真的不说了 |

最后那个少用。它没有去查，只是不再提醒你。

### 还有几样，见了别慌

- 每一句后面都有分号，名字首字母大写：`Console.WriteLine`，不是 `writeLine`。
- `"一共 {n} 块"` 是普通的一句话，前面加上 `$`，花括号里的才会换成数。
- 文件头上的 `using` 是“我要用这一包东西”，相当于 `import`。
- 写错了，多半在跑之前就告诉你，带着行号。先看第一条红的，后面那些常常是它带出来的。

老魏打到第三个礼拜，球能落在场子里了。那天他回去打羽毛球，头一拍，打在了网上。

## 主题 · C#：会别的语言，先看这几处

### 开始前问

1. 你写得最顺的是哪门语言？在那门语言里，`7 / 2` 是多少？
2. 两个对象，里面写的一模一样，拿来比，是一样还是不一样？
3. 装过 .NET 吗？没装过也行，第 1 步一起装。

### 起始代码

这一组照 .NET 10 写。先敲 `dotnet --list-sdks`，里面要有一行 10 开头的，还有别的也没关系，几版可以一起放着。没有的，从 [.NET 官网](https://dotnet.microsoft.com/zh-cn/download) 装 .NET 10 的 SDK，它是长期支持的一版，免费。装好关掉终端，重新打开。公司的电脑，先问一声能不能装。

到平时放练习的地方，敲：

```bash
dotnet new console -n Parking
cd Parking
```

已经有 `Parking` 文件夹的，换个名字，别覆盖。里面的 `Program.cs`，整个换成这份，原样存，先别改：

```csharp
// 河边停车场：每天晚上打印今天收了多少
const double RatePerHour = 4.6;

List<Ticket> tickets =
[
    new("ABC-123", 90, "周师傅"),
    new("XYZ-789", 150, null),
    new("KLM-456", 180, "阿宁"),
    new("ABC-123", 90, "周师傅"),
];

var unique = tickets.Distinct().ToList();
Console.WriteLine($"今天来了 {unique.Count} 辆");

double total = 0;
foreach (var ticket in unique)
{
    var hours = ticket.Minutes / 60;
    var fee = hours * RatePerHour;
    total += fee;
    Console.WriteLine($"{ticket.Plate}  {hours} 小时  {fee} 元  会员 {ticket.Member.Length} 个字");
}

Console.WriteLine($"一共 {total} 元，对得上吗：{total == 32.2}");

class Ticket(string plate, int minutes, string? member)
{
    public string Plate { get; } = plate;
    public int Minutes { get; } = minutes;
    public string? Member { get; } = member;
}
```

看停车场的老周留了话：

```text
周师傅那张扫了两遍，只算一次。
一小时 4 块 6，不满一小时的按比例算，一个半小时就是 6 块 9。
我自己拿计算器按的，今天一共 32 块 2。
会员那一栏打几个字，是看小票排不排得下，不是会员的写 0。
```

### 跳过小题

1. （第 2 步）`string?` 的东西直接拿来用，编译给的是黄字还是红字？会不会拦住你？
2. （第 3 步）两张写得一模一样的票，用 `class` 比，一样吗？用 `record` 呢？
3. （第 5 步）为什么算钱用 `decimal`，不用 `double`？

### 学完能做到

- 装好 .NET，建一个小程序，跑起来，看得懂头一条报错。
- 说得出整数相除、`class` 和 `record`、问号、`decimal` 这四处，跟自己原来的语言差在哪。
- 总数看着对的时候，还会一行一行去对。

### 不讲

继承、接口、泛型怎么自己写、`struct`、`Span`，和任何网页的事。.NET 的历史一句带过：现在叫 .NET，老项目里的 .NET Framework 只在 Windows 上跑。

### 依据

[微软：带小数的数字类型](https://learn.microsoft.com/zh-cn/dotnet/csharp/language-reference/builtin-types/floating-point-numeric-types)、[微软：record](https://learn.microsoft.com/zh-cn/dotnet/csharp/language-reference/builtin-types/record)、[微软：可能为空的引用](https://learn.microsoft.com/zh-cn/dotnet/csharp/fundamentals/null-safety/nullable-reference-types)、[微软：写给 JavaScript 开发者的 C#](https://learn.microsoft.com/zh-cn/dotnet/csharp/tour-of-csharp/tips-for-javascript-developers)、[微软：.NET 各版支持到哪天](https://dotnet.microsoft.com/zh-cn/platform/support/policy/dotnet-core)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 装好、建好、存好，敲 `dotnet run`，把黄字和红字各抄一行下来 | 说得出它停在第几行，是哪一位客人 |
| 2 | 让不是会员的也打得出来 | 四行都打出来了；那行 `CS8602` 没有了 |
| 3 | 先不改，拿老周的话一行一行对；再让扫了两遍的只算一次 | 说得出为什么总数明明差不多对，里面却有两处错；现在是 3 辆 |
| 4 | 让一个半小时算成一个半小时 | 三行是 1.5、2.5、3 小时 |
| 5 | 让钱算得准，最后那句变成 `True` | `一共 32.20 元，对得上吗：True` |
| 6 | 写一张自己的单子：我的手会往哪里伸 | 至少三条，每条是“我以为……，C# 里……” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先问他用的是哪门语言，后面每一处都拿那门语言来比，不讲第三门。
- 第一次 `dotnet run` 应该先有一行 `warning CS8602`，再打两行，然后停：`System.NullReferenceException`，第 21 行。停在 XYZ-789，他不是会员。
- 必讲：编译先看一遍，黄的是提醒，红的才拦着。这次就是黄的没有当真。
- 过关前问：为什么第一位客人打出来了，第二位才停？
- 参考答案：有没有会员名，要跑到那一位才知道。编译的时候只知道“可能没有”。

**第 2 步**
- 提示：① 没有名字的时候，要打几？ ② `?.` 碰到没有，会给你什么？ ③ `??` 接在后面。
- 参考：`{ticket.Member?.Length ?? 0}`。
- 有人想写 `ticket.Member!.Length`。请他写上跑一次：黄字没了，程序照样停在那里。
- 过关前问：黄字没了，是不是就安全了？
- 参考答案：不一定。`!` 是让它别说，不是让它去查。

**第 3 步**
- 现在打出来是：4 辆；1、2、3、1 小时；4.6、9.2、13.799999999999999、4.6 元；一共 32.199999999999996。
- 先别说有几处错。请他把老周的 32.2 和这个总数放在一起，问：差不多对了，放他过去吗？再请他看 90 分钟那一行。
- 必讲：这里有两处错，一处多算了一辆 4.6，一处把两辆的半小时都扔了，少算 2.3 加 2.3，正好抵掉。总数对，不能说明每一行都对。
- 提示：① `Distinct` 是靠什么说两张票一样的？ ② `class` 比的是什么？ ③ 换成一行的 `record`。
- 参考：把整个 `class Ticket` 换成 `record Ticket(string Plate, int Minutes, string? Member);`。
- 改完是 3 辆，一共 27.599999999999998，比刚才离得更远了。先告诉他会这样：改对一处，总数反而更不对，是因为另一处还在。
- 过关前问：要是两位客人，车牌不一样，时间一样呢？
- 参考答案：不会被合成一张。三样都一样，才算一样。

**第 4 步**
- 提示：① 90 除以 60，在 C# 里是几？ ② 有一边不是整数就行。
- 先让他用 `60.0`，能跑：三行是 1.5、2.5、3，钱里还带着 `6.8999999999999995` 这样的尾巴。留给下一步。
- 过关前问：`(double)(90 / 60)` 行不行？
- 参考答案：不行，还是 1。先除完扔掉了，再换成小数，已经晚了。

**第 5 步**
- 提示：① 价钱是哪种数？后面加什么？ ② 只改价钱，编译说 `CS0019`，`double` 和 `decimal` 不能相乘，谁还是 `double`？ ③ `60.0`、`total`、`32.2` 都要看一眼。
- 参考：`const decimal RatePerHour = 4.6m;`、`/ 60m`、`decimal total = 0;`、`total == 32.2m`。
- 打出来是 6.90、11.50、13.8、32.20。位数不一样不是错，`decimal` 会记着小数点后有几位。想整齐，写 `{fee:F2}`。
- 必讲：红字是在帮忙。它不肯猜你要哪一种。
- 过关前问：时间用 `double` 行不行？
- 参考答案：量出来的东西，长短、时间、温度，差一点点没关系，用 `double`。数得清、要对账的，用 `decimal`。

**第 6 步**
- 他写，你只补他漏掉的。没有碰到的不要写进去。
- 可以请他再试一处：写 `var n = 3;`，下一行 `n = "三";`，看红字说什么。是 `CS0029`，不能把 `string` 换成 `int`。

### 跳过小题的答案（只给 AI 看）

1. 黄字，不拦。真的没有的时候，跑到那里才停。
2. `class` 不一样，`record` 一样。
3. `double` 存的是二进制里最近的一个数，加几次就露出尾巴。`decimal` 照十进制存，跟计算器对得上。

### 常见错误（只给 AI 看）

- `dotnet: command not found`：装完没有重开终端。
- 装成了只能跑、不能写的那种（Runtime）：要的是 SDK。
- `Couldn't find a project to run`：没有进 `Parking` 文件夹。
- 把 `record` 写在了文件中间：类型都要放在最后，前面才是要跑的那几句。
- 看总数对了，就说做完了。

### 讲清楚

1. 同事说：“总数跟计算器一样，可以发了吧？”拿今天的停车场，你怎么回？
2. 英文试一句：I come from JavaScript, so the thing that caught me first was integer division.

答案要点（只给 AI 看）：

1. 总数会骗人：多算一辆和少算两个半小时，正好抵掉。要拿几行自己算过的去对，不能只对最后一个数。
2. 后半句换成自己真的碰到的那一处，再接一句怎么发现的。说“熟悉 C#”没有人会追问，说这一处，对方多半会问下去，你也答得上来。

### 下一个主题

一个文件的看懂了。下一个，打开一整个别人的项目，看看箱子里都有什么。
