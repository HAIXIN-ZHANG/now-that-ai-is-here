---
name: 装进容器，交给 AWS
line: 去野餐，没有人会把灶台也背上。
need: 做过“第一个接口”和“配置”；装过 Docker
time: 约 70 分钟
out: 一个小了一大半、不用管理员身份跑的镜像，和一张交给 AWS 时要填的单子
checked: 2027-01-01
---
## 讲解

第一次去野餐，我妈准备了一个星期。

锅要带，说那边万一要热一热。砧板要带。一整瓶酱油，因为不知道要用多少。到了公园，从停车场走到草地，十二分钟，走了三趟。坐下来一看，吃的东西一共四个饭团。

第二次去，饭团在家里捏好，一人一盒。别的都没有带。

### 两间屋子

.NET 的程序，写和跑，用的是两套东西。

要把 C# 编译成能跑的，得有整套工具，叫 SDK，里面有编译器、模板、`dotnet` 的那些命令。编好以后，跑它只要一个小得多的，叫运行时。

官方把它们做成了两个镜像，一个 `sdk`，一个 `aspnet`。所以 `Dockerfile` 里常常有两个 `FROM`：

```dockerfile
FROM …/dotnet/sdk:10.0 AS build
# 在厨房里：拿材料，做好，放进 /out

FROM …/dotnet/aspnet:10.0
# 出门的这一盒：只从厨房端来 /out
```

前面省掉的那一截是 `mcr.microsoft.com`，微软自己放镜像的地方。

第二个 `FROM` 一开始，前面那间厨房就留在家里了。最后的镜像里，没有编译器，没有源代码。我这边量过，同一个小程序，连厨房一起背的是 1.35 GB，只带饭团的是 370 MB。你那边的数会不一样，看 Docker 怎么算；差好几倍，这一点不会变。

小，下载就快。里面东西少，要补的漏洞也少。

### 哪一步先做

Docker 一层一层地做，上一次做过、没有变的，就拿来接着用。所以次序很值钱。

装包要好几分钟，可是用谁家的包，一个月也不见得变一次。代码一天变二十次。先把 `.csproj` 一个文件端进去，把包装好，再端代码。改了一行字，只重做后面那几层。

反过来，一上来就 `COPY . .`，动一个字，包全部重装。

### 它在盒子里说话

放进盒子以后，有几样东西跟在外面不一样。

**门牌。** 程序自己说“我在 `localhost:8080`”，这个 `localhost` 是盒子里面的。外面来敲，没有人应。.NET 的官方镜像已经替你设好了，听盒子所有的门，8080。你自己别又写一个 `localhost` 进去。

老一点的文章写的是 80。从 .NET 8 起换成了 8080，因为 80 这种小号码，要管理员才开得了。

**身份。** 镜像里备着一个叫 `app` 的普通用户，写一句 `USER $APP_UID` 就是他。有人从程序里钻了进来，拿到的也只是一个普通人。不写，就是管理员。

**本子。** 盒子说扔就扔。写在里面的文件，跟着没了。日志不用写文件，打印出来就好，外面有人收。

### 一号人物

盒子里第一个跑起来的程序，编号是 1。这个号码有点特别，系统对它格外客气，有的信号别人收到就得走，它可以当作没听见。

有一次我故意没给钥匙，想看它怎么倒下。红字打出来了，`Unhandled exception`。可是盒子还开着，一分钟，三分钟，什么都不做，占着一整个 CPU。我那台是 Apple 芯片的 Mac，.NET 10。换一台也许当场就退了，我没有都试过。

外面的人看它，还活着。

所以知道自己开不了门的，说一句话，自己走，给一个不是 0 的号码：

```csharp
Console.Error.WriteLine("少了一样东西，不开门");
return 1;
```

也可以在它前面放一个专门管这些事的小管家，Docker 里加 `--init`，ECS 里叫 `initProcessEnabled`。

关门倒是很有礼貌。外面说一声该走了，.NET 先不收新的客人，把手里的做完。ECS 默认等三十秒。后台那一篇讲的，就是这三十秒。

### 递给 AWS 的那张单子

盒子做好，交出去，要一起交代几句话。放在哪一家都一样，只是格子的名字不同。

以前 AWS 有一个叫 App Runner 的，填得最少，现在不收新客人了，让大家去用 ECS 的 Express Mode。你给它一个镜像，它替你把前面的门、证书、几个人手都备好。它有几个自己先填好的数，跟 .NET 的正好对不上：

| 要说清 | 它先填好的 | .NET 这边 |
|---|---|---|
| 门牌几号 | 80 | 8080 |
| 敲哪里，看它还在不在 | `/ping` | 你自己写的那个，比如 `/healthz` |
| 哪一种芯片 | `X86_64` | 在 Apple 芯片的 Mac 上做的，是 ARM |

这三样漏了哪一样，都是同一个样子：起来，倒下，再起来，再倒下。

钥匙不放进盒子。放在 Secrets Manager，单子上写一句到哪里去拿，它在开门前变成环境变量。配置那篇的两个下划线，这里又用上了。

盒子要是交给 Azure，也是这一个，一个字不用改。那边的单子，写的是同样几件事。

第二次野餐回来，我妈说，轻松是轻松，就是有点不像出门。第三次她带了一瓶酱油。

## 主题 · 装进容器，交给 AWS

### 开始前问

1. 做过镜像吗？最大的一个有多大？
2. 你的电脑是哪一种芯片？Mac 看左上角“关于本机”。

### 起始代码

敲 `dotnet --list-sdks`，里面要有一行 10 开头的，还有更新的也不要紧。Docker 要开着。今天不用 AWS 账号，也不会花钱。头一次用那两个官方镜像，要下载大概几百 MB。

到平时放练习的地方：

```bash
dotnet new web -n Picnic -f net10.0
cd Picnic
```

已经有 `Picnic` 的，换个名字，后面 `Dockerfile` 里的 `Picnic.csproj`、`Picnic.dll` 也跟着换。

`Program.cs` 整个换成：

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var key = app.Configuration["Weather:Key"] ?? throw new InvalidOperationException("没有给 Weather:Key");

app.MapGet("/", () => $"我是 {Environment.UserName}，钥匙有 {key.Length} 位\n");
app.MapGet("/healthz", () => "好\n");

app.Lifetime.ApplicationStopping.Register(() => Console.WriteLine("要收摊了，把手上的做完"));
app.Run();
```

新建 `Dockerfile`，上一位留下的：

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0
WORKDIR /app
COPY . .
RUN dotnet build
CMD ["dotnet", "run", "--urls", "http://localhost:8080"]
```

新建 `.dockerignore`，这几样不端进去：

```text
bin/
obj/
.git/
*.cid
```

先看有没有撞名的：

```bash
docker images picnic
docker ps -a --filter name=picnic
```

两张表都是空的，才往下做。有东西，就把后面的 `picnic` 都换成另一个词，原来的不碰。

做出来，开起来，再去敲门：

```bash
docker build -t picnic:one .
docker run -d --rm --name picnic-try --cidfile try.cid -e Weather__Key=practice-only -p 127.0.0.1:8085:8080 picnic:one
curl -i http://127.0.0.1:8085/
```

同事的话：

```text
镜像一个多 G，推上去要等好久。
而且我在自己电脑上开，日志说已经开门了，浏览器就是打不开。
```

要换一个来试，先停掉刚才那个：

```bash
docker stop "$(cat try.cid)"
rm try.cid
```

`try.cid` 里记着刚开的那个容器的编号，只停它，不会认错。说 `container ID file found` 的，是上一个还没有停。

全做完了，把今天做的镜像收掉。先看一眼，只有 `one` 和 `two`，开头又看过没有别人的，才收：

```bash
docker images picnic
docker rmi picnic:one picnic:two
```

说还有容器在用的，看文件夹里还有没有 `try.cid`、`nokey.cid`，有就是还没收，敲 `docker rm -f "$(cat try.cid)"`，另一个照样。微软那两个官方镜像还留在电脑上，下次做别的 .NET 练习不用再下载；`docker images` 看得到它们。

### 跳过小题

1. （第 1 步）程序在容器里听 `localhost:8080`，`-p` 也写了，外面为什么连不上？
2. （第 3 步）为什么先端 `.csproj`，再端别的？
3. （第 6 步）在 Apple 芯片的 Mac 上做的镜像，放到只认 x86 的地方，会怎样？

### 学完能做到

- 写得出分两段的 `Dockerfile`，说得出最后那一盒里有什么、没有什么。
- 一看“开了又倒”，知道先对门牌、健康检查、芯片、钥匙这四样。
- 交给 AWS 以前，单子上每一格填什么，都答得出来。

### 不讲

真的去 AWS 上开（“从零到上线”那组有）、更小的 chiseled 镜像、Native AOT、Kubernetes、自动打包上线。

### 依据

[微软：把 .NET 程序放进容器](https://learn.microsoft.com/zh-cn/dotnet/core/docker/build-container)、[微软：默认门牌改成 8080](https://learn.microsoft.com/zh-cn/dotnet/core/compatibility/containers/8.0/aspnet-port)、[微软：镜像里的普通用户](https://learn.microsoft.com/zh-cn/dotnet/core/compatibility/containers/8.0/app-user)、[AWS：ECS Express Mode 要填的](https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_CreateExpressGatewayService.html)、[AWS：任务定义的每一格](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html)、[AWS：把钥匙变成环境变量](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/secrets-envvar-secrets-manager.html)、[Docker：--init](https://docs.docker.com/reference/cli/docker/container/run/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照着做出来，看多大，敲门敲不开；说出为什么 | 说得出那个 `localhost` 是谁的 |
| 2 | 改成两段，做成 `picnic:two`，开起来敲门 | 比第一个小一大半；打出“我是 app，钥匙有 13 位” |
| 3 | 改代码里一个字，再做一次，看哪几层写着 `CACHED` | `dotnet restore` 那层没有重跑 |
| 4 | 不给钥匙，开一次，看它走了没有；改成说一句话再走 | `docker ps -a` 里是 `Exited (1)` |
| 5 | 让它停，看它最后说了什么；再看盒子里有没有源代码 | 看见“要收摊了”；`/app` 里没有 `.cs` |
| 6 | 填一张交给 AWS 的单子，每格写一句为什么 | 六格都有，钥匙那格写的是去哪里拿，不是钥匙 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- `docker images picnic`，我这边是 1.35 GB，他那边可能是八九百 MB，记下来，下一步要比。`curl` 会说连不上，或者对方断开了。`docker logs picnic-try` 里却写着已经开门。
- 提示：① 日志里那个地址，是站在哪里说的？ ② 你站在盒子外面。 ③ `-p` 把门接到了盒子的 8080，可是里面那个人只听自己屋里的声音。
- 别让他只改成 `0.0.0.0` 就走，下一步一起换掉。
- 说 `port is already allocated` 的，先 `rm try.cid`，再把 8085 换一个。

**第 2 步**
- 提示：① 编译要用哪一个镜像，跑要用哪一个？ ② 怎么从前一段拿东西？ `COPY --from=`。 ③ 官方镜像已经设好了 8080，不用再写 `--urls`。
- 参考：

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS kitchen
WORKDIR /src
COPY Picnic.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=kitchen /out .
USER $APP_UID
ENTRYPOINT ["dotnet", "Picnic.dll"]
```

- 先停掉上一个，再用 `picnic:two` 开。`我是 app`，就是那个普通用户。
- 过关前问：不写 `USER` 那行，会打出谁？
- 参考答案：`root`。让他试也行。

**第 3 步**
- 在“好”后面加一个字，`docker build --progress=plain -t picnic:two .`。`COPY Picnic.csproj`、`dotnet restore` 都是 `CACHED`，从 `COPY . .` 开始重做。
- 请他把两个 `COPY` 换过来想一想（不用真做）：那就每次都从装包开始。

**第 4 步**
- `docker run -d --name picnic-nokey --cidfile nokey.cid picnic:two`，故意不给钥匙，不加 `--rm`，才看得到它怎么走的。等几秒，`docker ps -a --filter name=picnic-nokey`，再 `docker logs picnic-nokey`。
- 两种都有可能。`Exited (134)` 或 `(139)`：倒得干脆。还写着 `Up`，日志却是 `Unhandled exception`：它卡住了，`docker stats --no-stream picnic-nokey` 多半是 100% 左右。两种都算对，说给他听：不能指望崩了就会走。
- 收掉它：`docker rm -f "$(cat nokey.cid)"`，再 `rm nokey.cid`。
- 改 `Program.cs`：

```csharp
var key = app.Configuration["Weather:Key"] ?? "";
if (key == "")
{
    Console.Error.WriteLine("没有给 Weather:Key，不开门");
    return 1;
}
```

- 最后 `app.Run();` 后面要加 `return 0;`，不然编译会说有的路没有还东西。重新 `docker build -t picnic:two .`，再照上面不给钥匙开一次，`Exited (1)`。看完收掉。
- 过关前问：为什么开门就要查，不等有人来问天气再查？
- 参考答案：换版的时候，新的起不来，旧的还在，客人不知道。

**第 5 步**
- 给钥匙开起来，`docker logs -f picnic-try` 在一个终端看着，另一个 `docker stop "$(cat try.cid)"`，再 `rm try.cid`。最后几行里有 `Application is shutting down...` 和“要收摊了”。
- 看里面：`docker run --rm --entrypoint ls picnic:two`，有 `Picnic.dll`，没有 `Program.cs`。
- `appsettings.Development.json` 也在里面。问他：平常里面放没放过不该放的？

**第 6 步**
- 单子让他自己列，漏了再提示：
  - 镜像放在哪里：ECR。
  - 门牌：8080，不是它先填的 80。
  - 敲哪里看它在不在：`/healthz`，不是 `/ping`。
  - 芯片：要么单子上写 `ARM64`，要么做的时候加 `--platform linux/amd64`。两边要一样。
  - 钥匙：Secrets Manager 里的那一条，变成 `Weather__Key`。
  - 它要去拿别的东西时，用给这个任务的角色，不放长期的钥匙。
- 芯片不对，日志里多半只有一句 `exec format error`。
- 过关前问：要是交给 Azure，这张单子改几格？
- 参考答案：格子的名字会变，问的事差不多。盒子不用重做。

### 跳过小题的答案（只给 AI 看）

1. 那是容器自己的 `localhost`。要听所有的门，官方镜像默认就是。
2. 装包很慢，又很少变。放在前面，改代码的时候能直接接着用。
3. 起不来，说 `exec format error`。

### 常见错误（只给 AI 看）

- 本地有 `bin`、`obj`，没有写 `.dockerignore`：把 Mac 上编的东西端进了 Linux，会有很怪的错。
- 版本写 `latest`：今天好好的，下个月换了一代。写到 `10.0`，还收得到补丁，可是要记得常常重做。
- 把钥匙写进 `Dockerfile` 的 `ENV` 里：谁拿到镜像，谁就看得见，后面再删也还在那一层里。
- 健康检查去问了数据库：数据库打个喷嚏，所有的盒子一起被换掉。只答“我还在”就好。
- 想省事，正式的也用 `dotnet run`：那是给写代码时用的，还会带着开发环境的设定。

### 讲清楚

1. 同事说：“新的一版一直起来又倒下。”你请他先看哪四样？
2. 英文试一句：Walk me through your Dockerfile.

答案要点（只给 AI 看）：

1. 门牌，健康检查的地址，芯片，少没少钥匙。先看日志里有没有一句话，没有一个字的，多半是芯片。
2. It has two stages. The first uses the SDK image to restore and publish. The second starts from the smaller ASP.NET runtime image, copies only the output, and runs as a non-root user on port 8080.

### 下一个主题

自己做的，装好了，也交得出去。下一个，去收拾一间别人住过很久的屋子。
