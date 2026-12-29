---
name: 合起来做：报名页
line: 零件都有了，今天把它们拼成一个能报名的页面。
need: 会接住表单提交，会用 `localStorage` 存数据
time: 约 60 分钟
out: 一个能报名、刷新以后还在的页面
where: course-signup
checked: 2026-12-25
---
## 讲解

雨下大了。咖啡店门口还剩最后一把公用伞，我借走了。店员在电脑上点了一下，屏幕上写着“还剩 0 把”。我走到门口，店员顺手刷新了一下网页。

又有一把了。

如果你能借到第二把，麻烦替我也借一把。我们先来查查这把伞是从哪儿冒出来的。

### 问三个地方，得到三个答案

屏幕上的数字，程序手里的借伞名单，浏览器里存着的那份名单，平常看起来像一回事。点完按钮，三处未必都知道这件事。

只把屏幕上的 1 改成 0，下一次程序拿着空名单重画，又得出 1。改了名单，忘了重画，顾客眼前还是 1。两处都改了，忘了存，能一直撑到店员刷新。刚才那个故事里，最后一种很可疑。也可能存对了，重新开张时却先把空名单又存了一遍。

怎么分辨？刷新前先看浏览器存的那一项。如果它当时就没变，回去看提交那条路。如果当时有名字，刷新后才没了，看看页面刚打开时先读了什么，又写了什么。别着急把浏览器里的东西一股脑儿清掉。那是案发现场。

### 让第二个人来借一次

先把页面搁在一边。只给程序一张名单和一位来客，让它说出决定。把下面整段存成 `umbrella.mjs`，放在练习文件夹里，用 `node umbrella.mjs` 跑。`slip` 是张纸条，借它演一回浏览器里存的那串文字。

```js
{
  let slip = '[]';
  let loans = JSON.parse(slip);
  function lend(raw) {
    const name = raw.trim();
    if (!name) return '请留个名字';
    if (loans.includes(name)) return '伞已经在你手上了';
    if (loans.length >= 1) return '伞都借走了';
    loans.push(name);
    slip = JSON.stringify(loans);
    return '借到了';
  }
  for (const who of ['  ', ' 阿雨 ', '阿雨', '小晴']) {
    console.log(lend(who), slip);
  }
  loans = JSON.parse(slip);
  console.log('重读后还剩', 1 - loans.length);
}
```

打印出来：

```text
请留个名字 []
借到了 ["阿雨"]
伞已经在你手上了 ["阿雨"]
伞都借走了 ["阿雨"]
重读后还剩 0
```

第三行有点意思。阿雨再来借的时候，伞确实也借光了。把两句判断换个顺序，名单一模一样，店员说出来的话却变了。你希望他听到哪一句？这得由开店的人定。还有，两个都叫阿雨的人走进店来，名单认不出来。试做时拿名字当凭据，别真靠它追伞。

### 再把按钮接上去

纸条也有演不下去的时候。程序一跑完，`slip` 跟着就没了。页面要从 `localStorage` 读上次写入的字符串，第一次来还没有，才用起始名单。读完就画一次。此后每次提交，先拦住表单默认的跳转，找到这次选中的那一项，再问能不能借。拒绝时给出理由，到此为止。成功时才改名单、照着名单重画，再把名单存下来。存储也会失败，没存上就别向人保证刷新后还在。

换回报名页，拿张纸记下你准备试的几种情况。每试一次，除了看提示，也记下哪门课的人数变了，哪门没变。尤其试试这一门刚满，换到另一门再报。要是每次都在改第一门，守着第一门测一天也看不出来。

再用一个很长的假名报一次，看看确认消息有没有把窄屏撑宽。人数算得对，人家却看不见最后几个字，也算个问题。

页面还只在电脑上跑，手机这一项就记作没试。如果已经公开了练习页，请一位朋友用自己的手机打开同一个网址，你俩都用假名试试。你俩要是都能借到最后一把伞，先别怪他手快。你们拿到的是同一套开店的家伙，各自在自己的柜台后面坐下了。下一篇写使用说明，这句话值得给朋友留着。

## 主题 · 合起来做：报名页

### 开始前问

1. 你的页面现在点“报名”会怎样？刷新以后还记得名额吗？
2. 放上过 GitHub Pages 吗？没放过也能做，最后一步在自己电脑上看。

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`。先看他的 `app.js` 里有没有这几样：存取数据、`seatsLeft`、`showSeats`、接住表单的 `submit`。缺哪样，就照下面补哪样，不整份换掉。没有这个文件夹，就请他新建，照下面建好两个文件：

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程报名</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <header>
      <h1>课程报名</h1>
    </header>
    <main>
      <article id="english">
        <h2>英语</h2>
        <p>周日 10:00</p>
        <p class="left">还剩 10 个位子</p>
      </article>
      <article id="maths">
        <h2>数学</h2>
        <p>周六 14:00</p>
        <p class="left">还剩 2 个位子</p>
      </article>
      <article id="coding">
        <h2>编程</h2>
        <p>周六 10:00</p>
        <p class="left">已满</p>
      </article>
      <h2>报名</h2>
      <form id="signup">
        <label for="name">名字</label>
        <input id="name" name="name" required>
        <label for="course">课程</label>
        <select id="course" name="course">
          <option value="english">英语</option>
          <option value="maths">数学</option>
          <option value="coding">编程</option>
        </select>
        <button>报名</button>
      </form>
      <p id="message" role="status"></p>
    </main>
  </body>
</html>
```

`app.js`：

```js
const firstCourses = [
  { id: 'english', name: '英语', seats: 10, signed: [] },
  { id: 'maths', name: '数学', seats: 3, signed: ['阿明'] },
  { id: 'coding', name: '编程', seats: 2, signed: ['小林', '小周'] },
];
const saved = localStorage.getItem('course-signup');
const courses = saved ? JSON.parse(saved) : firstCourses;

function save() {
  localStorage.setItem('course-signup', JSON.stringify(courses));
}

function seatsLeft(course) {
  return course.seats - course.signed.length;
}

function showSeats() {
  for (const course of courses) {
    const line = document.querySelector('#' + course.id + ' .left');
    const left = seatsLeft(course);
    if (left > 0) {
      line.textContent = '还剩 ' + left + ' 个位子';
    } else {
      line.textContent = '已满';
    }
  }
}

function findCourse(id) {
  for (const course of courses) {
    if (course.id === id) {
      return course;
    }
  }
}

function handleSubmit(event) {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const course = findCourse(document.querySelector('#course').value);
  document.querySelector('#message').textContent = '收到：' + name + '，' + course.name;
}

document.querySelector('#signup').addEventListener('submit', handleSubmit);
showSeats();
```

### 跳过小题

1. （第 1 步）报名成功以后，数据、页面、`localStorage`，先改哪一个？
2. （第 2 步）哪几种情况不该让他报上？
3. （第 3 步）自己做的东西，为什么要照着清单走一遍，不凭感觉？

### 学完能做到

- 让一次报名从点击走到数据、页面和保存。
- 拦住不该报的，告诉他为什么。
- 照着清单检查自己的作品，说得出它还做不到什么。

### 不讲

服务器、数据库、登录、取消报名（做完想加，就开一段新对话）。

### 依据

[MDN：submit 事件](https://developer.mozilla.org/zh-CN/docs/Web/API/HTMLFormElement/submit_event)、[MDN：localStorage](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/localStorage)、[W3C：简单检查网页的无障碍](https://www.w3.org/WAI/test-evaluate/preliminary/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让报名真的生效：名单多一个人，位子少一个，存下来 | 小林报英语，还剩 10 变成 9；刷新以后还是 9 |
| 2 | 拦住三种不该报的：名字是空的、报过了、满了，每种说一句不同的话 | 三种都试过，话不一样，位子一个没少 |
| 3 | 照清单从头走一遍，挑一处改好 | 六条都有结果，有问题的也写下来；改好了一处 |
| 4 | 提交、推送，用手机打开，再写下它还做不到什么 | 手机上报得了名；写出两件它还做不到的事。没放上网的，先提交，说明没在手机上试 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：这里没有新写法，全是你写过的。先用自己的话说一遍：点了“报名”以后，要依次发生哪几件事？说完再写。
- 必讲：先改数据，再让页面照着数据显示，再存起来。数据只有一份，页面和存档都跟着它走。
- 提示：① 名单在 `course.signed`，加一个人用 `push`。 ② 改完数据，叫一次 `showSeats()`，再叫一次 `save()`。 ③ 最后把提示的话改成“小林，报上英语了”，再把名字框清空：`document.querySelector('#name').value = '';`。
- 过关前问：不改数据，直接把页面上的 10 改成 9，会出什么事？
- 参考答案：看着对，刷新就回去了；下一个人来报，也还是从 10 开始算。

**第 2 步**
- 先讲：先在纸上写三种情况和三句话，再写代码。一句“报名失败”，等于没说。
- 必讲：先检查，全过了才改数据。检查单独写成一个函数，能报就返回空的文字，不能报就返回原因。
- 提示：① `function whyNot(course, name) { … }`，三个 `if`，各自 `return` 一句话，最后 `return '';`。 ② 有没有报过，用 `course.signed.includes(name)`。 ③ 在 `handleSubmit` 里：`const problem = whyNot(course, name);`，不是空的就显示它，再写一个 `return`，后面的就不做了。
- 过关前问：小林已经报了编程课，这门课也满了，他再报一次，你想让他看到哪一句？
- 参考答案：“你已经报过了”更有用，他不用担心没位子。所以先查报没报过，再查满没满。

**第 3 步**
- 先讲：做的人总是走自己知道能走通的路。清单逼你走别的路。
- 必讲：只写真的试过的结果。没试的写“没试”，不写“应该没问题”。
- 请他一条条试，把结果记下来：
  1. 只用键盘：Tab、方向键和回车，能报上名吗？看得出现在在哪一格吗？
  2. 浏览器切到 320 宽，能左右拖动吗？
  3. 名字打一个很长的，页面会不会散？
  4. 名字写 `<b>小林</b>`，提示里是原样显示，还是变粗了？
  5. 把数学课剩下的位子都报完，再报一次，话对不对？
  6. 清掉 `localStorage`，刷新，页面还打得开吗？
- 提示：① 用 Safari 走不到按钮，先在系统设置的“键盘”里打开“键盘导航”，或者换 Chrome。六条都没问题，就挑一句提示的话改得更清楚。 ② 第 4 条变粗了，说明用了 `innerHTML`，改成 `textContent`。 ③ 长名字撑破页面，加 `overflow-wrap: anywhere;`。
- 过关前问：六条里，哪一条你原来以为没问题？
- 参考答案：答案开放。都没问题，也可以说最没把握的是哪一条。

**第 4 步**
- 先讲：放上网以后，先自己当一次陌生人：用手机，从打开网址开始，报一次名。
- 必讲：页面是公开的，只用编的名字试，也别请人填真名。你在手机上报的名，电脑上看不到，这不是坏了：两边各存各的。
- 提示：① 先用 `git status` 看清改了哪几个文件，再 `git add`、`git commit`、`git push`，等几分钟再刷新。 ② 手机上还是旧的，先确认推送成功，再换一个无痕窗口打开。 ③ 做不到的事，从这句想起：两个人同时用自己的手机报最后一个位子，会怎样？
- 过关前问：为什么两个人都能报上最后一个位子？要解决它，缺什么？
- 参考答案：他们各看各的名单。要有一个大家共用的地方来记，由它说了算，也就是服务器和数据库。这是报名系统的下一版。

### 跳过小题的答案（只给 AI 看）

1. 先改数据，再照着它显示和保存。
2. 名字是空的，已经报过，或者满了。
3. 自己总走能走通的路，清单会让你走到没想过的地方。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。变量名和提示的话可以不一样。

```js
function whyNot(course, name) {
  if (name === '') {
    return '名字还没填';
  }
  if (course.signed.includes(name)) {
    return name + '已经报过' + course.name + '了';
  }
  if (seatsLeft(course) <= 0) {
    return course.name + '满了，看看别的课';
  }
  return '';
}

function handleSubmit(event) {
  event.preventDefault();
  const nameInput = document.querySelector('#name');
  const message = document.querySelector('#message');
  const name = nameInput.value.trim();
  const course = findCourse(document.querySelector('#course').value);
  const problem = whyNot(course, name);
  if (problem !== '') {
    message.textContent = problem;
    return;
  }
  course.signed.push(name);
  showSeats();
  save();
  message.textContent = name + '，报上' + course.name + '了';
  nameInput.value = '';
}
```

### 常见错误（只给 AI 看）

- 名字全空着点报名，看到的是浏览器自己的提醒，不是他写的那句。那是 `required` 先拦住了。打几个空格再交，就会走到他的代码。
- 刷新以后又回去了：忘了 `save()`，或者写在了 `return` 后面。
- 满了还报得上：条件写成了 `seatsLeft(course) < 0`。
- 一直显示旧数据：`localStorage` 里存着以前试的。清掉再来。
- 一口气全写完再运行，出错了不知道是哪一步。做一步，试一步。

### 讲清楚

1. 用一分钟介绍这个页面：它做什么、点“报名”以后发生了什么、还做不到什么。
2. 英文试一句：Walk me through what happens when someone signs up on your page.

答案要点（只给 AI 看）：

1. 三样都说到就好。做不到的要说清楚：名单只在自己的浏览器里，大家不共用。
2. The form's submit handler checks the name and the seats. If it is fine, it adds the person to the data, updates the page, and saves it in localStorage.

### 下一个主题

写一份照着能跑的 README。
