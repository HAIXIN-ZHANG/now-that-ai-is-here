---
name: 看懂一份 offer
line: 价牌上写着 12,990，后面跟着一颗很小的星星。
need: 手上有一份 offer，或者想先看看它长什么样；这里讲的是在澳大利亚上班
time: 约 40 分钟
out: 一份看过了的 offer，工资那一份算过，要问他们的话写好了
checked: 2027-01-01
---
## 讲解

二手车行门口停着一辆白色的小车，挡风玻璃上贴着 12,990。

我跟老穆说，这个不贵啊。老穆没有看车，凑到玻璃跟前去看那张纸。

他说，你看这颗星。

12,990 后面有一颗星星，小得像苍蝇停过。顺着找到纸的最下面，一行灰字：不含上路的费用。

隔壁那辆写着 13,900，drive away，开走就是这个数。

### 那颗星星在哪里

offer 上也有一个大数字，大家先看它，看完就去告诉妈妈了。

星星多半在养老金上。“95,000”，有两种写法：

| 纸上写的 | 意思 | 工资那一份 |
|---|---|---|
| 95,000 plus super | 养老金另外给 | 95,000 |
| 95,000 total package, including super | 养老金在里面 | 大约 84,821 |

同一个数，差了一万出头。算法不难，2026 年 7 月到 2027 年 6 月，雇主要按 12% 交养老金：

```js
const quoted = 95000;
const rate = 0.12;
const base = quoted / (1 + rate);

console.log('工资：', Math.round(base));
console.log('养老金：', Math.round(quoted - base));
```

打印出来：

```text
工资： 84821
养老金： 10179
```

没有写清楚的，就问一句。这一句谁都问过，不会显得你小气。

### 你是哪一种人

大数字旁边，常常有一个词，小小的，管的事比数字还多。

- **full-time / part-time，permanent。** 长期的。有年假，有病假。
- **fixed term。** 有到期的那一天。大多数不能超过两年，续的也算在里面，有例外。
- **casual。** 有活叫你。没有带薪的年假和病假，每个钟头的工钱会高一点，补的就是这个。
- **contractor。** 说的是不请你上班，跟你做买卖，常常会叫你去办一个 ABN。真是这一种，带薪的假没有，税要自己留出来。养老金不一定没有，主要是请你这个人来干活的，他们可能还是要交，税务局有一页专门讲。

最后这一种要多看两眼。叫你办了 ABN，开了发票，不等于你就成了做买卖的，要看活实际上是怎么干的。每天几点到、做什么、用谁的电脑都是他们说了算，又说你是自己做生意的，那就要去问一问了。写在纸上叫什么，不一定就是什么。

### 有些东西，纸上没有写也有

长期全职的，一年四个礼拜年假，十天病假和照顾家人的假。一个礼拜最多三十八个钟头，再多，得是合理的才行。这些是国家定的底，合同里写得比它少，也不作数。

所以看到“享有四周年假”，不用感动。那就跟价牌上写着“有四个轮子”差不多。

上班前后，他们还该给你一份 Fair Work Information Statement，几页纸，讲的就是这些底。没有给，可以要。

### 慢一点再说好

看车那天，卖车的说，今天有人要来看，你们要就趁早。

offer 上也常常有个日子。可以说一声谢谢，问能不能礼拜四答复。拿回家，把每一行念一遍，念到不懂的就写下来。试用期多长，不合适了提前几天说，可不可以在家，晚上值班算不算钱，自己下班写的东西归谁。

看不懂的，去问看得懂的人。AI 可以帮你把一条翻成大白话，它不知道你的事，也会把别的国家的规矩当成这里的讲给你听。

老穆最后买了 13,900 那一辆。开出去两个路口，发现没有备胎。纸上也写了，在星星的下面。

## 主题 · 看懂一份 offer

### 开始前问

1. 你手上有真的吗？有就先把名字、地址、公司名和签字拿掉，只说条款；没有就用下面编的这份。
2. 在澳大利亚上班吗？别的地方规矩不一样，只练读法，数字不要照用。
3. 你最想弄明白的是哪一行？

### 起始代码

不用运行。这一份是编的，全程用它：

```text
Letter of offer

Position:       Junior Software Developer
Employment:     Full time, fixed term, 12 months
Package:        $95,000 per annum, inclusive of superannuation
Location:       Perth office, some work from home by agreement
Hours:          38 hours per week, plus reasonable additional hours
Probation:      6 months
Leave:          In accordance with the National Employment Standards
On call:        One week in four
Notice:         In accordance with the National Employment Standards
Other work:     Any software you write during your employment belongs
                to the Company
Confidential:   You must not discuss your pay with other employees

Please sign and return by Friday.
```

### 跳过小题

1. （第 1 步）“inclusive of superannuation”，工资那一份怎么算？
2. （第 2 步）permanent、fixed term、casual，哪一种没有带薪年假？
3. （第 3 步）“on call: one week in four”，至少要问哪两件事？

### 学完能做到

- 从大数字算得出工资那一份。
- 看得出自己是哪一种人，跟着少了什么、多了什么。
- 分得出哪些是国家定的底，哪些是他们另外给的。
- 写得出三到五个该问的问题，语气平常。

### 不讲

某一份合同能不能签、合不合法，找律师、工会或 Fair Work。税怎么报、签证的条件、工资该开多少、养老金投在哪里，也不讲。

### 依据

都是 2027 年 1 月 1 日看的，规定会改，用之前再打开看一眼：

- [National Employment Standards](https://www.fairwork.gov.au/employment-conditions/national-employment-standards)、[Fair Work Information Statement](https://www.fairwork.gov.au/employment-conditions/information-statements/fair-work-information-statement)
- [年假](https://www.fairwork.gov.au/leave/annual-leave)、[病假和照顾家人的假](https://www.fairwork.gov.au/leave/sick-and-carers-leave/paid-sick-and-carers-leave)、[上班的钟头](https://www.fairwork.gov.au/employment-conditions/hours-of-work-breaks-and-rosters/hours-of-work)
- [定期合同](https://www.fairwork.gov.au/starting-employment/types-of-employees/fixed-term-contract-employees)、[casual](https://www.fairwork.gov.au/starting-employment/types-of-employees/casual-employees)、[contractor](https://www.fairwork.gov.au/find-help-for/independent-contractors)、[contractor 的养老金（税务局）](https://www.ato.gov.au/businesses-and-organisations/super-for-employers/work-out-if-you-have-to-pay-super/super-for-independent-contractors)
- [试用期](https://www.fairwork.gov.au/starting-employment/probation)、[提前通知](https://www.fairwork.gov.au/tools-and-resources/fact-sheets/minimum-workplace-entitlements/notice-of-termination-and-redundancy-pay)、[谈不谈工资](https://www.fairwork.gov.au/pay-and-wages/pay-secrecy)
- [养老金的比例（税务局）](https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 找出大数字的星星，算出工资那一份和养老金 | 两个数都算对；说得出“plus super”和“including super”差在哪 |
| 2 | 说这份是哪一种雇法，跟长期的比，有什么不一样 | 说得出到期那天、年假和病假有没有、续约先问什么 |
| 3 | 一行一行过，每行标：底、另外给的、没说清楚 | 每行都有标记；找出那行多半不作数的 |
| 4 | 写一封回信：谢谢、三到五个问题、哪天答复 | 问题都是能答的；没有一句像在审人；不超过一百五十个英文字 |

### 每步怎么带（只给 AI 看）

带的时候都守住这几条：

- 只讲这一份编的，或者他拿掉了名字的条款。不说“可以签”“不能签”，也不说“这样不合法，去告他们”。说官方页面上怎么写，请他自己打开看，再告诉他可以问谁。
- 数字和规定只用“依据”里的页面。跟你记得的不一样，照页面的来。打不开，就说这一条没有核对。
- 他不在澳大利亚，就只练怎么读，规定请他找当地的官方页面。

**第 1 步**
- 先讲：先找养老金在里面还是在外面，再谈多少。
- 必讲：12% 是工资那一份的 12%，不是大数字的 12%，所以是除以 1.12，不是乘 0.88。
- 提示：① 工资加上工资的 12%，等于 95,000。工资是多少？ ② 用计算器除一次。 ③ 另一家写 88,000 plus super，哪一家工资高？
- 过关前问：有人用 95,000 × 0.88 算出 83,600。错在哪里？
- 参考答案：他拿大数字的 12% 当养老金了。应该是 95,000 ÷ 1.12，约 84,821，养老金约 10,179。
- 88,000 plus super 的那家工资高，88,000 对 84,821。这里都是没有扣税的数。

**第 2 步**
- 先讲：先找那个小词，再看别的。
- 必讲：全职定期的，年假、病假跟长期的一样有；不一样的是有到期的那天。十二个月，没有超过两年。
- 提示：① 哪一个词告诉你它会结束？ ② 结束以前多久，会谈续不续？ ③ 要是这一行写的是 casual，后面哪一行就要改写？
- 过关前问：六个月试用期，十二个月的合同。你想问什么？
- 参考答案：到期以后通常怎么办、什么时候会谈、为什么是定期的，是顶别人的产假还是项目只有一年。都是平常话。

**第 3 步**
- 先讲：每行三种标记，底、另外给的、没说清楚。
- 必讲：底不用谢，也不能少。没说清楚的不一定是坏事，常常是模板上抄下来的。
- 提示：① 哪两行写着“照国家的标准”？那标准是多少，去页面上找。 ② “some work from home by agreement”，跟谁说好？几天？ ③ 不许跟同事说工资那行，去看“谈不谈工资”那一页。
- 过关前问：“合理的额外钟头”，多少算合理？
- 参考答案：没有一个数，要看情形，像身体、家里、有没有补钱、这一行平常怎样。可以问一句，上个月组里一般几点走。
- 通知那一行要多看一眼：写着照国家的标准，可是那条标准有例外，定期合同干到期就不用另外通知。中途结束、自己想走，各要提前几天，这一行没有说，要问。
- 参考标记：年假，底；雇法，写清楚了；通知、在家、值班、额外的钟头、写的软件归谁，没说清楚；谈工资那行，多半不作数，现在的规定是可以说也可以不说，看官方页面上的例外。
- 软件归公司那行，要问的是：下班以后，用自己的电脑，写跟公司没有关系的东西，算不算。

**第 4 步**
- 先讲：先谢谢，说你很想来，再问。一次问完，不要今天一个明天一个。
- 必讲：礼拜五来不及，就说一个自己做得到的日子。写在信里的回答，留着。
- 只说要求，不替他写。写完再改，改短，改平常。
- 提示：① 哪三样答案，会让你改主意？先问那三样。 ② 值班那一周，电话响了几次算平常？怎么补？ ③ 把“我要求”换成“想确认一下”。
- 过关前问：他们回信说，“都是标准合同，大家都签了”。你怎么办？
- 参考答案：谢谢，再问一次没有答到的那一两样。还不清楚，就在签以前找看得懂的人看，Fair Work 的网站和电话，或者律师、工会。
- 参考写法（他写完再对）：“Thank you for the offer. I'd love to join the team. Before I sign, could I check a few things? Is the $95,000 inclusive of super, so about $84,800 base? What usually happens at the end of the 12 months? How often does the on-call phone ring, and how is that time paid? Does the software clause cover things I write at home on my own computer? I can give you an answer by Tuesday, if that works.”

### 跳过小题的答案（只给 AI 看）

1. 除以 1.12，约 84,821。
2. casual。
3. 平常响几次，怎么补，钱还是调休。问得出哪几个钟头要守着，也算。

### 常见错误（只给 AI 看）

- 用乘 0.88 算工资。
- 凭记得的说“试用期内没有年假”。官方页面写的是，试用期里一样攒着。
- 把别的国家的规矩讲给他听。
- 替他下结论签还是不签。
- 让他把整份带着名字的 offer 贴进来。

### 讲清楚

1. 讲给家里人听，一分钟：工资多少，做多久，有哪一样还没有问清楚。
2. 英文试一句：Could you confirm whether that figure includes super?

答案要点（只给 AI 看）：

1. 说的是工资那一份，不是大数字。说得出到期那天，和一件在等回信的事。
2. 语气平常，说完就停，不用先道歉。

### 下一个主题

投了二十份，没有回音。
