---
name: 打开一个 .NET 项目，里面都是什么
line: 书架装好了，地上还剩四颗螺丝。
need: 做过“C#：会别的语言，先看这几处”，电脑上有 .NET 10 的 SDK
time: 约 60 分钟
out: 一个别人留下的、现在开得起来的解决方案，和一份写给下一个人的“怎么开”
checked: 2027-01-01
---
## 讲解

网上买的书架到了，一个扁扁的箱子，很沉。

阿宁把东西倒在地上：几块板，一袋螺丝，一张纸。纸上画着每样东西有几个，哪块板接哪块板。她把纸放到一边，先装起来。

装到晚上十点，书架立住了。地上还剩四颗螺丝。

她把那张纸又找了出来。

### 纸在哪里

接手一个 .NET 项目，文件夹里几十个文件，先找纸。

```text
Shelf.slnx                     一整套有哪几箱
global.json                    要用哪一版的工具来装
src/Shelf.Prices/
  Shelf.Prices.csproj          这一箱的纸
  PriceTag.cs                  板子
src/Shelf.Shop/
  Shelf.Shop.csproj            这一箱的纸
  Program.cs                   从这里开始跑
```

**`.csproj`，一箱一张。** 一个文件夹里有这个，就是一个项目（project）。它写着用哪一版 .NET，要哪些外面的包，要接哪几箱。

```xml
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="..\Shelf.Prices\Shelf.Prices.csproj" />
  </ItemGroup>
</Project>
```

先看第一行。结尾有 `.Web` 或者 `.Worker` 的，自己能跑，一种开网页、开接口，一种在后台干活。都不是的，往下找一行 `<OutputType>Exe</OutputType>`，有，也能自己跑；没有，多半是给别的箱子用的，或者是一箱测试。

它不写有哪些 `.cs` 文件。放在文件夹里的都算，写 JavaScript 的人会有点不习惯：不用 `import` 某个文件，写对名字空间（namespace）就看得见。

**`.sln` 或者 `.slnx`，一整套的单子。** 叫解决方案（solution）。老的是 `.sln`，新的是 `.slnx`，意思一样。在这一层敲 `dotnet build`，就照着单子一箱一箱装。

单子上没有的那箱，它不装，也不说。

### 接哪一箱，用哪个包

两种“要别人的东西”，写在同一张纸上：

| 写的是 | 说的是 | 敲的命令 |
|---|---|---|
| `ProjectReference` | 隔壁那一箱，自己家写的 | `dotnet add 这一箱 reference 那一箱` |
| `PackageReference` | 外面买的，从 NuGet 来，写着版本 | `dotnet add 这一箱 package 名字` |

NuGet 就是 .NET 的 npm。没有 `node_modules` 那样一个大文件夹，包下载到你的用户目录里，几个项目一起用。

只在 `.cs` 里写了 `using Shelf.Prices;`，纸上没有接，就是这一句：

```text
error CS0246: The type or namespace name 'Shelf' could not be found
(are you missing a using directive or an assembly reference?)
```

它问了你两件事，头一件多半没错，是第二件。

### 锯末和成品

跑过一次，每一箱里多出两个文件夹：

- `obj`：装到一半的，锯末、量过的线，工具自己用。
- `bin`：装好的。`.dll` 就是成品，真正跑的是它。

两个都能删，再装一次就有。也都不该进 Git，敲一句 `dotnet new gitignore`，它会写好。

碰上“我明明改了，怎么还是旧的”，把这两个删掉重装，常常就好了。删以前看清楚，删的是 `bin` 和 `obj`，不是它们外面那层。

### 工具的版本，也写在纸上

`global.json` 说的是，装这套要用哪一版的 SDK。写着 `8.0.100`，你电脑上只有 10，它就不动手：

```text
A compatible .NET SDK was not found.

Requested SDK version: 8.0.100
global.json file: /work/shelf/global.json
```

这一段报错很长，开头还说什么“你是不是想跑一个程序”。别管，往下找 `Requested` 和 `Installed` 那两行，一个是它要的，一个是你有的。

这时候有两条路，装一个它要的，或者改这张纸。改纸会影响所有人，先去问一声：这一行是谁写的，为什么？

阿宁后来知道，那四颗是用来把书架固定在墙上的。她又把书都搬了下来。

## 主题 · 打开一个 .NET 项目，里面都是什么

### 开始前问

1. 接手过别人的项目吗？头一天卡在哪里？
2. `package.json` 或者 `requirements.txt`，你会先看哪几行？

### 起始代码

先敲 `dotnet --list-sdks`，里面要有一行 10 开头的。只有更新的，再装一个 .NET 10 的 SDK，两个可以一起放着。

到平时放练习的地方，新建文件夹 `shelf`，已经有同名的就换个名字。照下面放八个文件。这是一家卖书架的小店，写它的人上个月走了。

`Shelf.slnx`：

```xml
<Solution>
  <Project Path="src/Shelf.Prices/Shelf.Prices.csproj" />
  <Project Path="src/Shelf.Shop/Shelf.Shop.csproj" />
</Solution>
```

`global.json`：

```json
{
  "sdk": {
    "version": "8.0.100"
  }
}
```

`src/Shelf.Prices/Shelf.Prices.csproj`：

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
</Project>
```

`src/Shelf.Prices/PriceTag.cs`：

```csharp
namespace Shelf.Prices;

public static class PriceTag
{
    public static decimal ForOne(decimal cost) => decimal.Round(cost * 1.4m, 1);

    public static decimal ForMany(decimal cost, int count) => ForOne(cost) * count;
}
```

`src/Shelf.Shop/Shelf.Shop.csproj`：

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
</Project>
```

`src/Shelf.Shop/Program.cs`：

```csharp
using Shelf.Prices;

Console.WriteLine($"一块层板 {PriceTag.ForOne(12.5m)} 元");
Console.WriteLine($"四块层板 {PriceTag.ForMany(12.5m, 4)} 元");
```

第三箱，店长每个月最后一天手动跑一次。`src/Shelf.Stocktake/Shelf.Stocktake.csproj`：

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="..\Shelf.Prices\Shelf.Prices.csproj" />
  </ItemGroup>
</Project>
```

`src/Shelf.Stocktake/Program.cs`：

```csharp
using Shelf.Prices;

// 每个月最后一天，店长手动跑一次
Console.WriteLine($"仓库里的螺丝值 {PriceTag.ForPack(0.2m, 300)} 元");
```

店长的话：

```text
报价那个程序我这儿跑不起来了，你看看。
盘点那个应该没事，没有人动过。
```

都是假的店，不联网，不用下载别的包。

### 跳过小题

1. （第 1 步）`.slnx`、`.csproj`、`global.json`，各管什么？
2. （第 3 步）写了 `using`，还是说找不到，先去哪个文件里看？
3. （第 4 步）`dotnet build` 全绿，能说这个文件夹里的代码都没有问题吗？

### 学完能做到

- 打开一个没见过的 .NET 项目，十分钟里画得出有几箱、谁接谁、从哪里跑。
- 从一长段报错里，挑出要看的那两行。
- 说得出 `bin`、`obj` 是什么，为什么不进 Git。

### 不讲

自己发一个 NuGet 包、把几个项目的版本写在一处、MSBuild 怎么写、Visual Studio 的按钮。

### 依据

[微软：global.json](https://learn.microsoft.com/zh-cn/dotnet/core/tools/global-json)、[微软：项目文件里有什么](https://learn.microsoft.com/zh-cn/dotnet/core/project-sdk/overview)、[微软：dotnet sln](https://learn.microsoft.com/zh-cn/dotnet/core/tools/dotnet-sln)、[微软：dotnet reference add](https://learn.microsoft.com/zh-cn/dotnet/core/tools/dotnet-reference-add)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不敲命令，看那几张纸，再扫一眼每个 `Program.cs`，画一张图：几箱，谁接谁，哪几箱能跑 | 图上有三箱；至少圈出一处对不上的 |
| 2 | 敲 `dotnet build`，从长长的报错里找出它要什么、你有什么；改好 `global.json` | `dotnet --version` 打得出版本 |
| 3 | 再 `dotnet build`，把报价那个修好、跑起来 | 打出两行价钱：17.5 和 70.0 |
| 4 | `dotnet build` 全绿了，再单独跑一次盘点那个 | 看到它是坏的；说得出为什么刚才没有人告诉你 |
| 5 | 修好它，把它加进单子，收拾好锯末 | 三箱一起 build 过；`.gitignore` 里有 `bin` 和 `obj` |
| 6 | 写一个 `README.md`，给下一个人 | 有三样：要装什么、敲哪一句、每一箱是干什么的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先让他自己看，别急着解释。看纸的次序：`.slnx`，`global.json`，每个 `.csproj`，最后才是 `Program.cs`。
- 三处可疑：`global.json` 要 8，三箱都写着 `net10.0`；单子上只有两箱，文件夹里有三箱；`Shelf.Shop` 的纸上没有接 `Shelf.Prices`，可是 `Program.cs` 用了。看出一处就行，别的等它自己冒出来。
- 过关前问：`Shelf.Prices` 能不能自己跑？怎么看出来的？
- 参考答案：不能，纸上没有 `Exe`，也没有 `Program.cs`。

**第 2 步**
- 提示：① 报错往下找 `Requested SDK version`。 ② 再找 `Installed SDKs`，你有哪一版？ ③ 三个项目的纸上都写着 `net10.0`，那这一行 8 还有用吗？
- 改法：`"version": "10.0.100"`，再加一行 `"rollForward": "latestFeature"`，意思是 10 里面更新的也行。
- 有意让他先只改成 `10.0.100`，不加第二行试一次。要是他装的是 `10.0.4xx` 这种，照样说找不到：默认只肯在同一小段里换补丁。刚好装着 `10.0.1xx` 的就不会报，讲一句就过。
- 必讲：真的项目里，改这个文件以前先问。CI 和别人的电脑也照着它来。
- 过关前问：把 `global.json` 删了，不是更省事？
- 参考答案：能跑，那就是谁有哪版用哪版。你的是 10，他的是 11，哪天一个人有错、另一个人没有，很难找。

**第 3 步**
- 报的是 `CS0246`，在 `Shelf.Shop/Program.cs` 第 1 行。
- 提示：① 它问了两件事，`using` 写了没有？ ② 第二件，纸上接了没有？ ③ 跟盘点那张纸比一比，少了哪一段？
- 敲：`dotnet add src/Shelf.Shop reference src/Shelf.Prices`。敲完打开那张纸，看看它写了什么。
- 跑：`dotnet run --project src/Shelf.Shop`。
- 过关前问：为什么不干脆把 `PriceTag.cs` 抄一份到 `Shelf.Shop` 里？
- 参考答案：两份，改价的时候只记得改一份。

**第 4 步**
- 先问他：全绿了，店长说盘点那个没有人动过，还要不要跑？
- 跑：`dotnet run --project src/Shelf.Stocktake`。报 `CS0117`，`PriceTag` 里没有 `ForPack`。
- 必讲：不在单子上的，build 不装，也不说。有人给方法改了名字，单子上的那箱跟着改了，这一箱没有人知道。它坏了不知道多久，要等到月底那天晚上才会发现。
- 过关前问：怎么找出还有没有别的箱子漏在外面？
- 参考答案：数一数文件夹里有几个 `.csproj`，跟 `dotnet sln list` 打出来的对一遍。

**第 5 步**
- 提示：① `ForPack` 原来大概是做什么的？现在哪一个像它？ ② 改名字以前，怎么确定是同一回事？去看参数：一个多少钱，几个。 ③ 改成 `ForMany`，打出来是 90.0。
- 说清楚：这是照名字和参数猜的。真的项目里，去 Git 里看改名那一次的提交，或者问人。
- 加进单子：`dotnet sln add src/Shelf.Stocktake`。再 `dotnet build`，三箱都有。
- 收拾：`dotnet new gitignore`。再请他删掉一个 `bin` 和一个 `obj`，重新跑，看它们自己回来。删以前先念一遍要删的路径。
- 过关前问：加进单子以后，下次谁再改名字，会怎样？
- 参考答案：当场就红，他自己就看见了。

**第 6 步**
- 请他念给你听，你扮明天来的新人，只照着做。念到哪里你不知道该敲什么，就是还缺一句。
- 店长那边也回一句人听得懂的：“报价那个好了。盘点那个其实也坏了，月底会打不出来，现在两个都好了。”

### 跳过小题的答案（只给 AI 看）

1. 一整套有哪几箱；这一箱用什么、接谁；用哪一版的工具来装。
2. 那一箱的 `.csproj`，看 `ProjectReference` 或者 `PackageReference` 有没有。
3. 不能。没有写进单子的，它没有装过。

### 常见错误（只给 AI 看）

- 在错的那一层敲命令：`MSB1003`，说这里没有项目也没有解决方案。先 `ls` 看看有没有那几张纸。
- 为了让它过，把 `TargetFramework` 改低。没有改到毛病，还换了一版来跑。
- `.slnx` 打不开：IDE 太旧。命令行照样能用。
- 看见一长段报错，只贴头两行来问。请他贴 `Requested` 和 `Installed` 那几行。

### 讲清楚

1. 新来的人问：“我拉下来就跑不起来。”照今天的顺序，请他先看哪三样？
2. 英文试一句：The build was green because that project isn't in the solution.

答案要点（只给 AI 看）：

1. 先看报错里它要哪一版 SDK、自己有哪一版；再看是哪一箱、哪个文件；最后看那一箱的纸上接了谁、用了什么包。
2. 说完停一下，对方多半会问那怎么办。接得上：加进去，以后改坏了当场就知道。

### 下一个主题

箱子会开了。下一个，用 C# 写得最多的一种句子：从一堆东西里，挑出想要的那几个。
