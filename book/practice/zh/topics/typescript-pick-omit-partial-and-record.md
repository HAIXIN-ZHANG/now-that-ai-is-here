---
name: Pick、Omit、Partial、Record
line: 一份类型抄了三遍，改的时候总会漏一遍。
need: 会写对象类型和联合类型
time: 约 30 分钟
out: 一份学生类型，表单和修改用的类型都从它变出来
where: ts-signup
checked: 2026-12-25
---
## 讲解

有人在公园请画家画了张像，带回家挂在客厅。画得真像，来的客人都这么说。

后来他把长头发剪了。画里那位没有。

客厅里还有一面镜子，镜子里那位，当天就剪了。

### 手抄的那份不会跟着变

存成 `mirror.ts`，放在 `ts-notes` 里，也就是《为什么要类型，怎么跑起来》开头建的那个：

```ts
type Person = {
  who: string;
  hair: 'long' | 'short';
  city: string;
  phone: string;
};

type Badge = Pick<Person, 'who' | 'city'>;

const badge: Badge = { who: '阿禾', city: '霍巴特' };
console.log(badge);
```

开会要戴胸牌，上面只有名字和城市。最顺手的办法，是照着 `Person` 抄两行，再起个名字叫 `Badge`。那就是请画家画了张像，本人以后怎么变，它不知道。

这里用的是 `Pick`，从一份类型里挑出几项，像一面只照得见这两项的镜子。它没有自己的内容，`Person` 里是什么，它就是什么。

试着变一下。把第 4 行换成：

```ts
  suburb: string;
```

```text
$ npx tsc --noEmit mirror.ts
mirror.ts:8:27 - error TS2344: Type '"city" | "who"' does not satisfy the constraint 'keyof Person'.
  Type '"city"' is not assignable to type 'keyof Person'.
```

`keyof Person` 是 `Person` 有的那几个名字。你说要照 `city`，可那边已经没有这一项了。手抄的那份碰到同样的事，会一声不响，接着挂在墙上。

### 四样现成的

TypeScript 自带了好些这样的镜子，最常用的有四样：

| 写法 | 照出来的是 |
|---|---|
| `Pick<Person, 'who'>` | 只要名字这一项 |
| `Omit<Person, 'phone'>` | 除了电话，别的都要 |
| `Partial<Person>` | 每一项都在，但都可以不给 |
| `Record<'S' \| 'M', number>` | 一张对照表，S 和 M 各配一个数字 |

它们的结果也是类型，所以能接着照。胸牌上的字想改一改，名字、城市，改哪项给哪项，就写 `Partial<Pick<Person, 'who' | 'city'>>`。套到第三层，读的人会数错尖括号，停下来给中间那层起个名字。

`Record` 和前三样不太像。它不是从谁那儿照出来的，它是印好了格子等你填。格子的名字用联合类型写，有几种就有几格。要是少填了一格，会怎么样？练习里有一张这样的表，正好缺一格。

### 拼错了，有一面不会告诉你

`Pick` 写了个没有的名字，马上报错，刚才看见了。`Omit` 不一样。写成 `Omit<Person, 'phnoe'>`，它一个字也不说，心里想的大概是：除了 `phnoe`，别的都要，好的。电话还在里面。

官方就是这么定的，你可以去掉一项本来就没有的。所以用 `Omit` 的时候，把鼠标停在新名字上，看看该走的那项真的走了没有。

### 镜子照不走真的东西

电话不想给外人看，那就 `Omit` 掉。新建 `phone.ts`：

```ts
type Contact = { who: string; phone: string };

const me: Contact = { who: '阿禾', phone: '0491 570 157' };
const shown: Omit<Contact, 'phone'> = me;
console.log(shown);
```

```text
$ npx tsc --noEmit phone.ts
$ node phone.ts
{ who: '阿禾', phone: '0491 570 157' }
```

类型里没有电话了，打印出来，一位数字也不少。

镜子换了个角度，照不见手里拿的那样东西，东西还在手里。类型只管你写代码的时候看见什么，程序跑起来，它们都不在了。真不想让人看到，就得做一样新的，只把能给的放进去：`const shown = { who: me.who };`。

这件事在密码和身份证号上，隔一阵就有人重新发现一次。

## 主题 · Pick、Omit、Partial、Record

### 开始前问

1. 报名表单要填的，和系统里存的，是一样的几项吗？

### 起始代码

这一组共用一个文件夹 `ts-signup`。做过第一个主题的，进到里面接着用，不用重建。没有的，先运行这段：

```bash
mkdir ts-signup &&
cd ts-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript
```

用 VS Code 打开它，新建 `tsconfig.json`：

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "types": []
  },
  "include": ["*.ts"]
}
```

两条命令：`node 文件名` 真的运行，`npx tsc` 只检查类型。`npx tsc` 会检查这个文件夹里所有的 `.ts`，别的文件报的错，这次先不管。

新建 `utility.ts`：

```ts
type Student = { id: string; name: string; email: string; status: 'paid' | 'waiting' | 'cancelled' };
type StudentPatch = { name?: string; mail?: string };

const labels = { paid: '已付款', waiting: '等候中' };

function update(student: Student, patch: StudentPatch): Student {
  return { ...student, ...patch };
}

const lin: Student = { id: 's1', name: '小林', email: 'lin@example.com', status: 'cancelled' };
console.log(update(lin, { mail: 'new@example.com' }));
console.log(labels);
```

### 跳过小题

1. （第 2 步）`Omit<Student, 'id'>` 得到什么？
2. （第 2 步）`Partial<Student>` 得到什么？
3. （第 3 步）`Record<'a' | 'b', string>` 少写一项，会报吗？

### 学完能做到

- 从一份类型变出别的，不抄第二遍。
- 用 `Record` 保证每一种都写到了。

### 不讲

自己写这类工具、`Readonly`、`ReturnType`。

### 依据

[TypeScript：自带的工具类型](https://www.typescriptlang.org/docs/handbook/utility-types.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，再跑 `npx tsc`，找出邮箱为什么没改成 | 看到结果里多了一项 `mail`，`email` 还是旧的，`npx tsc` 没说话 |
| 2 | 从 `Student` 变出 `StudentForm`（没有编号和状态）和 `StudentPatch`（表单里的每一项都可以不给） | `npx tsc` 指着 `mail`，问是不是想写 `email`；改好后邮箱真的换了 |
| 3 | 给 `labels` 写上类型：每种状态都要有一句话 | 报错说少了 `cancelled`；补上以后不报 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`StudentPatch` 是照着 `Student` 手抄的，抄的时候写错了一项。
- 必讲：用三个点合并时，多出来的那一项它不会提醒，所以错一直藏着。
- 提示：① 结果里有几项？本来该有几项？ ② 哪一项是新冒出来的？ ③ 和 `Student` 的写法比一比。
- 过关前问：要是以后 `email` 改名叫 `contactEmail`，要改几处？
- 参考答案：手抄的话，每一份都要改，漏了也不一定报。

**第 2 步**
- 先讲：TypeScript 自带几样工具，从一份类型变出另一份。原来的改了，变出来的跟着改。
- 必讲：`Pick` 挑出几项，`Omit` 去掉几项，`Partial` 把每一项都变成可以不给。它们能套着用。
- 提示：① `type StudentForm = Omit<Student, 'id' | 'status'>;` ② 修改用的，是表单再加一层什么？ ③ 删掉原来手抄的那份。
- 过关前问：`StudentForm` 用 `Pick` 写，怎么写？你选哪个？
- 参考答案：`Pick<Student, 'name' | 'email'>`。以后 `Student` 加了一项内部用的，`Omit` 会把它也带进表单，`Pick` 不会。给外面用的，`Pick` 更稳。

**第 3 步**
- 先讲：每种状态配一句话，这种一一对应的表，用 `Record`。
- 必讲：`Record<键的类型, 值的类型>`。键是一个联合类型时，少一种就报。
- 提示：① 三种状态，`Student` 里已经写过，别再抄。 ② `Student['status']` 就能取出那一项的类型。 ③ `const labels: Record<Student['status'], string> = …`
- 过关前问：以后加一种“已退款”，会发生什么？
- 参考答案：`labels` 马上报少了一项，不会等到页面上显示空白才发现。

### 跳过小题的答案（只给 AI 看）

1. 除了 `id`，别的都在。
2. 每一项都还在，但都可以不给。
3. 会，说少了哪一项。

### 常见错误（只给 AI 看）

- `Omit` 里的名字拼错了，它不报，等于什么都没去掉。`Pick` 拼错会报。
- 一层套一层，套到没人看得懂。超过两层，就起个名字，或者干脆写清楚。
- 以为 `Omit` 会把数据里的那一项也删掉。它只改类型，密码之类的要自己在代码里去掉。

### 讲清楚

1. 后端要把学生资料发给网页，不能带身份信息。只写 `Omit<Student, 'idNumber'>` 够吗？
2. 英文试一句：Why derive types instead of writing them again?

答案要点（只给 AI 看）：

1. 不够，那只是类型。真的要在代码里挑出能发的几项，再发出去。
2. Because there is one source of truth. When the original type changes, the derived ones change too, and mistakes show up right away.

### 下一个主题

any、unknown 和 never。
