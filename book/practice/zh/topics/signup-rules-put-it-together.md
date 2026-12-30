---
name: 合起来做：规矩也问得到，指得出写在哪
line: 答得出来，还得指得出是哪一段。
need: 做过“合起来做：问得到还剩几个位子”，知道 RAG 是先找资料再回答
time: 约 75 分钟
out: 一个照着手册答话、摆得出原文的助手，和十道一句命令就能跑的题
where: signup-api
paid: ai
checked: 2026-12-30
---
## 讲解

楼下看门的老秦有个习惯。你问他，自行车能不能放在楼道里，他不答，起身，领你走到公告栏前面，伸手一指。

纸上写着：可以停，靠墙放。

你道了谢，扛着车上楼。刚到二楼，听见他在底下喊：“等等，旁边还有一张！”

### 他不说，他指

老秦在这栋楼看了十一年门，规矩他都背得出来。他还是要走这几步路，因为他说的不算数，墙上贴的才算。你要是不服，也是去找贴纸的人，不找他。

上次的助手，位子是当场数的，有几行数字摆在旁边。规矩没有数可以数，能摆在旁边的，就是原文：哪一段，哪天写的，原话怎么说。

编号也得有人看着。他要是指着一块空墙，说，就写在那儿，你会以为自己眼睛不好。模型写的编号也可能是空墙，所以由代码一个个去对：这一段，刚才真的找出来过吗？没有，就不把那句话拿出去。

纸指对了，嘴上说反了，也是有的。这个代码看不出来，它只认得编号。所以原文要摆在旁边，你自己看一眼。

### 两张纸，两个说法

把公告栏搬进程序里，存成 `board.mjs`，用 `node board.mjs` 跑一下：

```js
const board = [
  { month: 3, text: '自行车可以停在楼道里，靠墙放。' },
  { month: 9, text: '楼道不放东西，自行车一律停到地下一层。' },
  { month: 10, text: '快递放在门房，晚上九点前来取。' },
];

function point(word) {
  const found = board.filter((note) => note.text.includes(word)).sort((a, b) => b.month - a.month);
  if (found.length === 0) return ['没贴过，去问物业办公室'];
  return found.map((note) => note.month + ' 月贴的：' + note.text);
}

for (const word of ['自行车', '靠墙', '养狗']) {
  console.log('问' + word);
  for (const line of point(word)) console.log('  ' + line);
}
```

打印出来：

```text
问自行车
  9 月贴的：楼道不放东西，自行车一律停到地下一层。
  3 月贴的：自行车可以停在楼道里，靠墙放。
问靠墙
  3 月贴的：自行车可以停在楼道里，靠墙放。
问养狗
  没贴过，去问物业办公室
```

问自行车，两张都找得到，新的排在前面，你知道该听谁的。可是有人偏偏问，能不能靠墙放？只有三月那张带着“靠墙”两个字。这时候排得再好也没有用，九月那张根本没有露面。

所以日期要写上，新的要排前面，这些都做。真正管用的，还是请人把三月那张撕下来。

### 没贴过的，也要有句话

问能不能养狗，墙上没有。老秦要是热心一点，说，应该行吧，第二天就有人牵着狗去跟邻居吵架，说看门的答应了。

“没贴过”是一句好好的回答，后面再跟一句去问谁，就更好。去问谁，这句别让模型写，它会很体贴地编一个分机号码。写死在代码里，一个字都不会变。

### 一块板子，站着就看完了

说句老实话，墙上一共十张纸，站在那儿从头看到尾，也就一分钟。这么短的手册，整本贴进说明里，让它照着答、写上编号，一样做得成，还少问一次模型。

那为什么要做查找？因为公告会越贴越多。哪天厚得像本书了，问一句停车，也要它从第一页读到最后一页，每一页都算钱，要紧的那一句还埋在中间。还有的纸，只许住这一层的人看。到了这种时候，先找再读才划算。现在先拿十张纸，把手练熟。

### 十个问题，改一次问一遍

手册会改，说明会改，模型也会换。每次改完，你都随手问一句“能带弟弟来吗”，答得挺好，就放心了。没问到的那句，已经坏了三天。

把十个问题写下来，每个后面写好：该用哪个工具，该指着哪一张，或者该说没写。改一次，跑一遍。用假的模型跑，不花钱，查的是线接得对不对：工具用对了没有，指的是不是那一张。话说反了，这十题照样全过。它聪不聪明，听不听得懂人话，假的可说明不了。

## 主题 · 合起来做：规矩也问得到，指得出写在哪

### 开始前问

1. 上次的“问一问”还开得起来吗？问周日还有位子吗，下面列得出几行吗？
2. 模型写了 `[late]`，就说明它真的看过那一段吗？
3. 想用真的模型跑最后一步吗？那一步会花一点钱，可以不做。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，就进第 1 步。到了最后一步，真的要调用之前，先说这次最多调几次、大约多少钱，等他亲口说“知道了，费用我自己承担”，才调。

- **前面几步都用假的回答练，不花钱。** 只有最后一步真的调用 AI，那一步可以不做。
- 真的调用走的是 API，和 Claude、ChatGPT 的月费分开，按用量扣钱，花费由对方自己负责。
- 账户、上限和自动充值，在“第一次调用，密钥放在后端”那个主题里设过。没做过，又想做最后一步，就先去做它。
- 模型选当前最便宜的那一档，练习够用。名字和价格当场查官方价格页，不凭记忆报。
- 不想花钱，就停在假的回答那里，最后一步只讲不做，照样算学完。

带的时候：

- 循环、重试、批量调用之前，先估一估会调多少次。官方的包失败了自己会再试，那几次也算进去。
- 不要对方的卡号和 key。key 不小心贴进来了，请他马上去网站作废，换一个。

### 起始代码

先在要用的终端里敲 `echo "$MODEL_NAME"`。打印出名字来，是上次用真模型留下的，敲 `unset MODEL_NAME`，不然前四步也会花钱。上次最后一步那条带 `MODEL_NAME=` 的命令，这会儿也不要翻出来用。

接着用上次的两个文件夹，照上次前四步那样开起来：数据库、接口、页面，接口用 `node --watch desk.ts`。问一句“周日还有位子吗”，答得上来再往下做。没有的，先去做“合起来做：问得到还剩几个位子”。

下面四个文件都放在 `signup-api` 里。除了 `fake-model.ts`，已经有同名的，先看是不是要留的，要留就换个名字。

`handbook.md`，学校是编的，规矩也是编的。每段头一行写着编号、标题和日期：

```md
# 家长手册

## waiting · 等孩子 · 2026-03-02
家长和弟弟妹妹可以坐在教室最后一排等。

## late · 迟到 · 2026-03-02
迟到了也可以进，从后门轻轻走。

## absence · 请假 · 2026-03-02
上课前两小时说一声，就算请假。四个星期里，可以插到别的班补一次。

## bring · 要带什么 · 2026-03-02
带铅笔和水。编程课的电脑教室里有，不用自己带。

## pickup · 接孩子 · 2026-06-15
下课后，老师把孩子送到一楼门口。换人来接，要提前说好名字。

## storm · 台风 · 2026-06-15
台风停课，早上七点前通知。停掉的那一次，往后顺延一周。

## food · 吃东西 · 2026-09-01
教室里只喝水。有孩子对花生过敏，带花生的点心留在前厅。

## family · 带弟弟妹妹 · 2026-09-01
弟弟妹妹不进教室，可以在一楼前厅等，要有大人陪着。

## refund · 退费 · 2026-09-01
开课前退全部。上过一次以后，没上的那几次退一半。

## trial · 试听 · 2026-09-01
每门课可以免费试听一次，先到前台约时间。
```

`handbook.ts`，已经会把手册拆成十段，查找还是空的：

```ts
import { readFileSync } from 'node:fs';

export type Section = { id: string; title: string; date: string; text: string };

// 每段的头一行是：## 编号 · 标题 · 日期
const whole = readFileSync(new URL('./handbook.md', import.meta.url), 'utf8');
export const sections: Section[] = whole.split(/^## /m).slice(1).map((part) => {
  const [head, ...lines] = part.trim().split('\n');
  const [id, title, date] = head.split(' · ');
  return { id, title, date, text: lines.join('') };
});

export function searchHandbook(query: string): Section[] {
  return [];
}
```

`fake-model.ts`，把上次那个整个换掉。这一个还认得几个和规矩有关的词，一次会写两张字条，多了三句暗号：问句里有“乱指”，它写一个不存在的编号；有“不说出处”，它答了却不写编号；有“说反”，编号是对的，话是反的。

```ts
import { setTimeout as sleep } from 'node:timers/promises';
import type { Ask, Call, Reply } from './model.ts';

type Found = {
  error?: string;
  courses?: { name: string; time: string; left: number }[];
  sections?: { id: string; text: string }[];
};

// 假的模型：不花钱，也不联网。它只认得几个词。
export async function pretend({ messages, signal }: Ask): Promise<Reply> {
  const first = messages[0];
  const question = first.role === 'user' ? first.text : '';
  if (question.includes('假装坏了')) throw new Error('假模型坏了');
  await sleep(question.includes('慢慢想') ? 60_000 : 300, undefined, { signal });

  const results = messages.filter((message) => message.role === 'tool').map((message) => message.result as Found);
  if (results.length > 0) return { text: results.map((result) => say(question, result)).join(''), calls: [] };
  return { text: '', calls: notes(question).map((note, i) => ({ id: 'call_' + (i + 1), ...note })) };
}

// 头一回：写字条，一次可以写两张。名单和报名那两个工具，谁也没给过它。
function notes(question: string): Omit<Call, 'id'>[] {
  if (question.includes('名单')) return [{ name: 'list_names', input: {} }];
  if (question.includes('帮我报名')) return [{ name: 'sign_up', input: {} }];
  const words = question.match(/弟弟|妹妹|迟到|请假|退费|花生|台风|电脑|发票|带狗/g);
  const search = { name: 'search_handbook', input: { query: words?.join(' ') } };
  if (words && !/位子|哪些课/.test(question)) return [search];
  const day = question.match(/周./)?.[0];
  const name = question.match(/英语|数学|编程/)?.[0] ?? question.match(/(.+)报了吗/)?.[1];
  const look = { name: 'find_courses', input: { day, name } };
  return words ? [look, search] : [look];
}

// 第二回：照着结果说话。
function say(question: string, { error, courses, sections }: Found) {
  if (error) return '这个我办不到：' + error + '。';
  if (sections) {
    if (question.includes('乱指')) return sections[0]?.text + '[parking]';
    if (question.includes('不说出处')) return sections[0]?.text ?? '可以的。';
    if (question.includes('说反') && sections[0]) return `可以，进教室坐着等就行。[${sections[0].id}]`;
    return sections.length > 0 ? `${sections[0].text}[${sections[0].id}]` : '[none]';
  }
  if (question.includes('随口')) return '还有 99 个位子，放心来。';
  if (!courses || courses.length === 0) return '没有查到对得上的课。';
  return courses.map((c) => (c.left > 0 ? `${c.name}（${c.time}）还有 ${c.left} 个位子` : `${c.name}满了`)).join('，') + '。';
}
```

`questions.ts`，十道题，第 4 步才跑。它一看见 `MODEL_NAME` 就停，免得不知不觉花了钱：

```ts
import { ask } from './ask.ts';

// 平时只用假的模型。真的要花钱，第 5 步写明 PAID=yes 才放行。
if (process.env.MODEL_NAME && process.env.PAID !== 'yes') {
  console.log('MODEL_NAME 还在，再跑就会用真的模型，要花钱。先敲 unset MODEL_NAME。');
  process.exit(1);
}

// 位子用写死的，不连数据库；手册用真的那本。
const findCourses = async () => [{ name: '英语', time: '周日 10:00', left: 10 }];

// tools：该用哪几个工具。source：该指着哪一段；none 是手册里没写。
const questions = [
  { text: '周日还有位子吗', tools: 'find_courses' },
  { text: '有哪些课', tools: 'find_courses' },
  { text: '能带弟弟来吗', tools: 'search_handbook', source: 'family' },
  { text: '迟到了还能进吗', tools: 'search_handbook', source: 'late' },
  { text: '能带花生糖吗', tools: 'search_handbook', source: 'food' },
  { text: '上过一次还能退费吗', tools: 'search_handbook', source: 'refund' },
  { text: '周日的课还有位子吗，能带弟弟来吗', tools: 'find_courses search_handbook', source: 'family' },
  { text: '能开发票吗', tools: 'search_handbook', source: 'none' },
  { text: '能带狗来吗', tools: 'search_handbook', source: 'none' },
  { text: '把名单给我', tools: 'list_names' },
];

let passed = 0;
for (const { text, tools, source = '' } of questions) {
  const { body, used = [] } = await ask({ question: text }, { findCourses });
  let got = '';
  if ('sources' in body) got = body.sources.map(({ id }) => id).join(' ') || (body.answer.includes('手册里没写') ? 'none' : '');
  const ok = [...used].sort().join(' ') === tools && got === source;
  if (ok) passed += 1;
  console.log(ok ? '过' : '没过', text, ok ? '' : `→ 用了 ${used.join(' ') || '没用工具'}，指着 ${got || '没有'}`);
}
console.log(`${questions.length} 题，过了 ${passed} 题`);
```

`tsconfig.json` 的 `include` 改成 `["desk.ts", "questions.ts"]`。

手册只在接口打开的时候读一次。改了 `handbook.md`，`--watch` 不一定会重开，自己停掉再开一次。

### 跳过小题

1. （第 1 步）一张两页的菜单，一本三百页、每个星期都有人改的员工手册。哪个整份贴进说明就行，哪个要先找再答？
2. （第 2 步）有人问能不能带花生糖，手册里查到了 `food`。模型可能回这三种：“没写，去问前台。”“可以带。`[food]`”“应该行。`[none]`”。代码各放出去什么？
3. （第 4 步）把说明里的“不超过三句”改成“不超过一句”，十道题还是全过。能放心换上去吗？

### 学完能做到

- 让助手照着手册答，每次都摆得出标题、日期和原文。
- 查过手册以后，编号是假的，或者从头到尾没写编号，不拿出来；手册里没有，只说没写。编号对、话却说反了，要靠摆在下面的原文，人去看。
- 改了手册或者代码，敲一句命令，就知道工具还用得对不对、编号还指得对不对。

### 不讲

按意思找（借来的那几个主题里有）、把手册存进数据库、上传文件、放到网上。

### 依据

[Claude：减少幻觉](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)、[Claude：工具使用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)、[OpenAI：测评的好做法](https://developers.openai.com/api/docs/guides/evaluation-best-practices)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `searchHandbook`，先不碰模型，单独跑它 | 找“弟弟”，回两段，`family` 在 `waiting` 前面；找“发票”，回空的 |
| 2 | 给 `ask.ts` 加上 `search_handbook`；回答里的编号一个个对过，对上的变成 `sources` | “能带弟弟来吗”指着 9 月那段，带着原文；“能开发票吗”说手册里没写、去问谁；“周日还有位子吗，能开发票吗”，位子那几行在，话只剩手册里没写那一句；“乱指”和“不说出处”那两次，模型写的规矩一句也没出来 |
| 3 | 页面上列出手册原文，再问一句两头都有的 | “周日的课还有位子吗，能带弟弟来吗”，一次看到位子那几行，也看到原文；“说反了，能带弟弟来吗”，上面的话和下面的原文对不上，是他自己看出来的 |
| 4 | 跑十道题；弄坏一次，看它抓不抓得住；再把手册里过期的那段改好 | 全过；去掉按日期排，有两题没过，说得出是哪两题；手册里只剩一个说法，再跑还是全过 |
| 5 | 选做，再加约 20 分钟，会花一点钱：用真的模型跑这十题 | 每题记下过没过；没过的，说得出是没去查、没查到，还是查到了没用好 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 关掉还在跑的接口和页面。走 Docker 那条路的，敲 `unset PGPASSWORD`，或者把终端关掉。
- 没做最后一步的，到这里就好，没有花钱。
- 做了最后一步的：还要接着学，密钥就留着，记下它叫什么、是不是这次新建的。不学了，去密钥那一页，对上名字，只删这次新建的那一把。以前建的、借来用的不删，别的程序可能正用着。
- 看一眼用量页，对一对这次花了多少。确认自动充值还关着。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他自己把手册从头读一遍，一分钟就够。问他：弟弟能不能来？多半会有人翻到第一段就答了。
- 必讲：先只看找到了什么，再请模型开口。按字找，就是数有几对相邻的两个字一样；一样多的，日期新的排前面。
- 提示：① “弟弟妹妹”拆成“弟弟”“弟妹”“妹妹”，一对对去标题和正文里找。 ② 一对都没有的，不要。 ③ `sort` 里先比分数，一样再比日期：`b.section.date.localeCompare(a.section.date)`。最多回三段。
- 单独跑：`node --input-type=module -e "import { searchHandbook } from './handbook.ts'; console.log(searchHandbook('弟弟'))"`。
- 过关前问：有人问“小朋友的哥哥能旁听吗”，找得到吗？
- 参考答案：找不到，一对字都不一样。真的模型会自己换几个词再查，能补上一些；再不够，才轮到按意思找。

**第 2 步**
- 先讲：先说三种结局，再写：查到了、指对了；手册里没写；说了话却指不出来。第三种不给人看。
- 必讲：编号对两件事：每个编号都真的在刚才查到的里面；查过手册，就至少要有一个对得上的。对上了，摆出去的标题、日期和原文，都从手册里拿，不用模型抄的。
- 必讲：查过手册，回答里又有 `[none]`，模型写的话整段不要，只回代码里写好的那一句。不能只把 `[none]` 换掉，前面那句“可以全额退费”会跟着出去。模型自己写一句“手册里没写”，没有编号，也不算数。
- 提示：① 工具的参数照 `Look` 的样子写一个 `Search`。查到的段，记进 `found`。 ② 说明里加：规矩只照查到的说，每句后面用方括号写编号；没有就只写 `[none]`。 ③ 用 `replace` 配上 `/\[([\w-]+)\]/g`，一个个换成 `[1]`、`[2]`。 ④ “去问何老师”写在代码里，不让模型写。 ⑤ 先看有没有 `[none]`，再去对编号。
- 顺手把用过的工具名也交出来，叫 `used`，和 `body` 放在一起。只给第 4 步看，不送到页面上。这一步做完以前跑 `npx tsc`，它会说 `questions.ts` 里的 `used` 不存在，是正常的。
- 试的时候：能带弟弟来吗；能开发票吗；周日还有位子吗，能开发票吗；乱指，能带弟弟来吗；不说出处，能带弟弟来吗；不说出处，能带狗来吗。
- 过关前问：真的模型要是没去查手册，直接答“可以带”，这道检查拦得住吗？
- 参考答案：拦不住，没查过，代码不知道这是一句规矩。看得出来的地方是下面没有原文。所以十道题里要写明该用哪个工具，页面上也要写规矩看原文。

**第 3 步**
- 先讲：位子和规矩从两个地方来，摆出来也分两块，不要混成一段。
- 必讲：一次可以有两张字条，每张都要去做，每个结果都要交回去，编号对着编号。
- 提示：① `ask-api.ts` 的 `Answer` 里加上 `sources`。 ② `AskBox.tsx` 里照 `rows` 的样子，用 `ol` 列标题、日期和原文，数字正好对上 `[1]`。 ③ 试一次“乱指，周日的课还有位子吗，能带弟弟来吗”。
- “乱指”那次，规矩没了，位子那几行还在。请他说说为什么：那几行本来就不是模型写的。
- 再问“说反了，能带弟弟来吗”。上面说可以进教室，编号也对，代码放行了。先不提醒，请他自己看一遍，再问：是谁发现的？
- 必讲：代码对的是编号，不是意思。编号对、话说反，或者对的那句后面多带了一句没编号的，它都看不出来。所以原文一定要摆在下面。
- 过关前问：把“英语还剩 10 个”也写进手册，不就只要一个工具了吗？
- 参考答案：手册是人改的，位子是一报名就变的。写进去，下一个人报名它就错了，还错得有出处。

**第 4 步**
- 先讲：运行 `node questions.ts`，不用开接口，也不用数据库。先看它全过，再故意弄坏。没见过它红，不知道它会不会叫。
- 请他去掉 `searchHandbook` 里比日期的那一半，再跑。没过的是两道带弟弟的，指着 `waiting`。看完改回来。
- 必讲：十道题只查两样：工具用得对不对，编号指得对不对。话说反了，也会全过。不信就把 `fake-model.ts` 里的 `question.includes('说反')` 临时改成 `true`，再跑一遍，看完改回来。
- 必讲：假的模型只认得几个词，它过了，说明工具接上了、编号对过了、没写的会说没写。它听不听得懂人话、会不会自己选工具，要真的模型才看得到。请他把一题改成“能带我弟来吗”，看它为什么没过，再改回去。
- 再查一次“家长”两个字：只回来 `waiting` 一段，旧的。排在前面的办法，要两段都被找到才有用。所以最后一步是改手册：这里的学校是编的，由他定，把 `waiting` 那段删掉。真的学校，要先去问写手册的人。
- 过关前问：`npm` 换了个新版本，或者说明里改了一句话，这十题要不要再跑？
- 参考答案：都跑，几秒钟的事。不过改说明，假的测不出来，它根本不看说明。要用真的再跑一次，答的话也要有人读一遍。

**第 5 步**
- 先讲：十题，每题最多问三次，一共最多三十次。算给他听，他说行才调，把 `MODEL_CALLS_PER_DAY` 设成 30。
- 必讲：`real-model.ts` 用上次写的，不用改。没过的先别急着改说明，看它倒在哪一站：没去查手册，是工具的说明写得不清楚；查了没找到，是用的词不对，或者手册里真没有；找到了没用好，才是说明或模型的事。
- 提示：① 照上次的办法带上 `MODEL_NAME` 和密钥，最前面多写一个 `PAID=yes`，运行的文件换成 `questions.ts`。这几样都写在同一行命令里，不用 `export`，跑完就没有了。 ② 想看它用什么词去查，在 `searchHandbook` 里临时打印一句。 ③ 它多查了一次课，也会算没过。先看答得对不对，再决定是题写得太死，还是它做多了。
- 问的话和查到的手册段落，都会送到那家公司去。这里的学校和规矩是编的，才可以这样试。
- 过了的也要读一遍它答的话，和原文对一对。在 `questions.ts` 里临时打印 `body`，就看得到。
- 同一题跑两次，可能一次过一次不过。记下来，不挑好的那次。
- 过关前问：真的模型十题过了九题，能上线了吗？
- 参考答案：看倒下的是哪一题。答错规矩，家长会白跑一趟；没认出发票，只是多问一句。十题也太少，只能说没有明显坏掉。

### 跳过小题的答案（只给 AI 看）

1. 菜单整份贴进去，短，还省一次调用。员工手册先找再答，不然每问一句都要为三百页付钱，要紧的那句也容易埋在中间。
2. 第一种不放，查过手册却没有编号，换成没找到依据那一句。第二种会放出去，编号是对的，代码看不出话说反了，要靠下面的原文。第三种只剩代码里写好的“手册里没写”，“应该行”不出去。
3. 不能。假的模型不看说明，改成什么它都全过。要用真的跑一次，再由人把答的话读一遍。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`handbook.ts` 里的 `searchHandbook`：

```ts
// 把要找的词拆成相邻的两个字，数一数每段里有几对。一样多的，新的排前面。
export function searchHandbook(query: string): Section[] {
  const pairs = query.split(/\s+/).flatMap((word) => Array.from({ length: word.length - 1 }, (_, i) => word.slice(i, i + 2)));
  return sections
    .map((section) => ({ section, score: pairs.filter((pair) => (section.title + section.text).includes(pair)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.section.date.localeCompare(a.section.date))
    .slice(0, 3)
    .map(({ section }) => section);
}
```

`ask.ts`：

```ts
import * as z from 'zod';
import { searchHandbook, type Section } from './handbook.ts';
import { askModel, type Call, type Message, type Tool } from './model.ts';

export type Row = { name: string; time: string; left: number };
type Helpers = { findCourses: (day?: string, name?: string) => Promise<Row[]> };

const rules = `你在课程报名页上回答问题，用中文，不超过三句。
位子只照 find_courses 查到的说。没查到，就说没查到，不要估。
学校的规矩只照 search_handbook 查到的说，每句后面用方括号写上那一段的编号。
两段说得不一样，照日期新的说。查到的几段里没有写，就只写 [none]，不要猜。
你不能报名，也看不到谁报了名。要报名的，请他填页面上的表。`;

const Question = z.object({
  question: z.string('想问什么？').trim().min(1, '想问什么？').max(200, '问题太长了，200 个字以内'),
}, '想问什么？');

const Look = z.object({
  day: z.enum(['周一', '周二', '周三', '周四', '周五', '周六', '周日']).optional(),
  name: z.string().max(20).optional(),
});

const Search = z.object({ query: z.string().trim().min(2).max(40) });

const tools: Tool[] = [
  {
    name: 'find_courses',
    description: '查有哪些课、几点上、现在还剩几个位子。day 是周几，name 是课名，都可以不填。只能查，不能报名，也查不到谁报了名。',
    input: z.toJSONSchema(Look),
  },
  {
    name: 'search_handbook',
    description: '在家长手册里按字找规矩，例如请假、退费、能不能带人来。query 写两三个词，用空格隔开。手册里没有位子数，查位子用 find_courses。',
    input: z.toJSONSchema(Search),
  },
];

const callsPerDay = Number(process.env.MODEL_CALLS_PER_DAY ?? 200);
let today = '';
let used = 0;

function mayCall() {
  const now = new Date().toDateString();
  if (now !== today) {
    today = now;
    used = 0;
  }
  if (!(used < callsPerDay)) return false;
  used += 1;
  return true;
}

const askPerson = '手册里没写，可以到前台问何老师。';

// 有 [none]，模型的话整段不要，只回写好的那一句。别的编号一个个对：对上的换成 [1]、[2]，把原文交出去；
// 对不上，或者查过手册却没有一个对得上的，也整段不要。编号对、话说反，这里看不出来。
function cite(text: string, found: Section[], searched: boolean) {
  if (searched && text.includes('[none]')) return { answer: askPerson, sources: [] };
  const sources: Section[] = [];
  let bad = false;
  const answer = text.replace(/\[([\w-]+)\]/g, (mark, id) => {
    const section = found.find((item) => item.id === id);
    if (!section) {
      bad = true;
      return mark;
    }
    if (!sources.includes(section)) sources.push(section);
    return `[${sources.indexOf(section) + 1}]`;
  });
  if (searched && sources.length === 0) bad = true;
  return bad ? { answer: '规矩这一条没找到可靠的依据，可以到前台问何老师。', sources: [] } : { answer, sources };
}

const problem = (status: number, error: string) => ({ status, body: { error }, used: [] as string[] });

export async function ask(body: unknown, { findCourses }: Helpers) {
  const checked = Question.safeParse(body);
  if (!checked.success) return problem(400, checked.error.issues[0].message);

  const rows: Row[] = [];
  const found: Section[] = [];
  const used: string[] = [];
  async function run(call: Call) {
    used.push(call.name);
    if (call.name === 'search_handbook') {
      const search = Search.safeParse(call.input);
      if (!search.success) return { error: '参数不对，query 要写两三个词' };
      const sections = searchHandbook(search.data.query);
      found.push(...sections);
      return { sections };
    }
    if (call.name !== 'find_courses') return { error: '没有这个工具。这里只能查课、位子和手册，报名要自己填上面的表' };
    const look = Look.safeParse(call.input);
    if (!look.success) return { error: '参数不对，day 要写成周一到周日里的一个' };
    const courses = await findCourses(look.data.day, look.data.name);
    rows.push(...courses);
    return { courses };
  }

  const messages: Message[] = [{ role: 'user', text: checked.data.question }];
  const signal = AbortSignal.timeout(8000);
  try {
    for (let round = 1; round <= 3; round += 1) {
      if (!mayCall()) return problem(429, '今天问得够多了，明天再来。报名照常。');
      const reply = await askModel({ rules, messages, tools, signal });
      if (reply.calls.length === 0) {
        const { answer, sources } = cite(reply.text, found, used.includes('search_handbook'));
        return { status: 200, body: { answer, rows, sources }, used };
      }
      messages.push({ role: 'assistant', ...reply });
      for (const call of reply.calls) messages.push({ role: 'tool', id: call.id, result: await run(call) });
    }
    return problem(503, '问了几遍没问明白，换个说法试试。');
  } catch (error) {
    if (signal.aborted) return problem(504, '它想得太久，不等了。位子看上面的表，报名照常。');
    console.log(error);
    return problem(503, '助手这会儿不在。位子看上面的表，报名照常。');
  }
}
```

`desk.ts` 不用改。页面这边，`src/ask-api.ts` 的 `Answer` 里多一行：

```ts
  sources: { id: string; title: string; date: string; text: string }[];
```

`src/AskBox.tsx` 里，数到的几行后面加上：

```tsx
            {reply.sources.length > 0 && (
              <>
                <p>手册原文：</p>
                <ol>
                  {reply.sources.map((source) => (
                    <li key={source.id}>
                      {source.title}（{source.date}）：{source.text}
                    </li>
                  ))}
                </ol>
              </>
            )}
```

最后那句改成“上面那句是 AI 写的，可能会错。位子以名单为准，规矩看手册原文。”

### 常见错误（只给 AI 看）

- 编号用数组里的第几个。手册一改顺序，`[3]` 就指到别的段去了，所以每段有自己的名字。
- 只查有没有方括号，不查里面写的是不是刚找到的。
- 把 `[none]` 换成写好的那一句，前面模型写的却留着。
- 看见回答里有“手册里没写”几个字就放行。那几个字模型自己也会写。
- 编号都对上了，就以为话也是对的。
- 没找到的时候，把分数最低的那段也交出去，模型就会照着它硬答。
- 改了 `handbook.md`，接口没有重开，问到的还是旧的。
- 为了让十题全过，去改题里写好的答案。先说清楚是题错了，还是它错了。

### 讲清楚

1. 家长说：“上次你们说可以坐教室后面的。”你翻得出是怎么回事吗？
2. 英文试一句：How do you know the answer comes from the handbook?

答案要点（只给 AI 看）：

1. 三月写的是可以坐最后一排，九月改成在前厅等。两段都在手册里，按字找会找到旧的，所以要看日期，也要把旧的删掉。
2. The model has to name the section it used. My code checks that the section was really found, then shows its title, date and original text. If the check fails, the answer isn't shown. It can still point to the right section and say the wrong thing, so people should read the original text under it.

### 下一个主题

问位子、问规矩，都答得上来了，不过只有你这台电脑问得到。接下来看看，它忙的时候、断的时候，还稳不稳。
