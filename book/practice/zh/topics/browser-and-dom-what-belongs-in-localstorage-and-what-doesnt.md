---
name: localStorage 能存什么，不能存什么
line: 刚报上名，刷新一下，又没了。
need: 会让页面照着数据显示名额
time: 约 30 分钟
out: 一个刷新以后还记得名额的页面
where: course-signup
checked: 2026-12-25
---
## 讲解

昨晚翻地图册翻到第几页，忘了。打开一看，书签好端端地夹在里头。你在书桌前接着看了一会儿，出门上了公交车，掏出手机，地图册又从第一页开始了。

这张书签有个容易误会的地方。它夹在你用来读书的那台设备的浏览器里。发一本同名的书给手机，书签可没跟着寄过去。

### 先试一张只有页码的书签

浏览器给网页留了一小块地方，叫 `localStorage`。一边写个名字，叫键，一边放一段文字，叫值。拿着同一个键再来写，旧字就让给新字。刷新页面时，刚才起的变量要从头来过，这块地方通常还在。

另存下面的 `atlas.html`。请用自己的本地练习站点打开它，地址像 `http://localhost:8000/atlas.html`，端口用你自己的。手头没开站点，可以先读下面的实测结果。双击文件时地址以 `file:` 开头，这种地址下各浏览器怎么替你保管书签没有统一保证。

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Atlas</title>
<p id="page"></p>
<button id="next">+1</button>
<p id="note"></p>
<script>
  const key = 'atlas-demo:bookmark';
  const page = document.querySelector('#page');
  const note = document.querySelector('#note');
  let number = 1;

  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (Number.isInteger(saved?.page) && saved.page > 0) {
        number = saved.page;
      }
    }
  } catch {
    note.textContent = 'Could not read bookmark';
  }

  page.textContent = 'Page ' + number;
  document.querySelector('#next').addEventListener('click', () => {
    number += 1;
    page.textContent = 'Page ' + number;
    try {
      localStorage.setItem(key, JSON.stringify({ page: number }));
      note.textContent = '';
    } catch {
      note.textContent = 'Bookmark not saved';
    }
  });
</script>
</html>
```

第一次打开，没存过这个键，`getItem` 拿回来一个 `null`，页码就用开头定下的 `1`。按两次加号，画面上是 `Page 3`。现在刷新。刚才那两下没人替你再按，画面却还是 `Page 3`。

在自己这页的开发者工具里找 Application（应用）下的 Local Storage（本地存储），选中这一页的来源。在 Chrome 里，这个键旁边实际存着这么几个字符：

```text
{"page":3}
```

### 连那对花括号也是字

放进去时，`JSON.stringify` 把一个带页码的对象写成了上面这行字。拿出来时，`JSON.parse` 按 JSON 的写法读回对象，里面的页码又是数字了。仔细看，`page` 两边有双引号，`3` 两边没有。倘若存的是 `{"page":"3"}`，读回来里面那一格可就是字符串。拿它接着加一，翻书恐怕要从第三页一跃而至第三十一页。

所以程序多问了一句，这个页码是不是正整数？`saved?.page` 在读回的东西恰好是 `null` 时也能安全地空着。没通过检查，开头的第一页就留了下来。要是连 JSON 都读不通，比如只剩左半个花括号，程序会从 `try` 跳到 `catch`，页面还看得成，只会多一句 `Could not read bookmark`。

写入也有可能失败，譬如浏览器不让存，或地方用完了。先翻页，再存书签，万一看见 `Bookmark not saved`，你还可以接着读，只是别指望明天翻开还在这儿。

### 书签归谁管

在刚才那一行里，把值改成 `{"page":86}`，回车，刷新。实测打开就是 `Page 86`，哪怕你压根没翻过中间那几十页。假如读完地图册有奖，凭这张书签发奖，今天就有人能把奖领完。

在这台设备的同一浏览器配置下，协议、主机名和端口都一样的页面通常共用这一块地方。换个目录，原来的键可能还在。换个端口，或把 `localhost` 换成 `127.0.0.1`，就换了来源。想让例子从头来一遍，在自己练习页的 Console 里敲 `localStorage.removeItem('atlas-demo:bookmark')` 再刷新，只拿掉自己的书签。整块清空，邻居的东西也跟着没了。

给地图挑的底色、没什么私密内容的阅读位置，丢了不过重选一次。想存别的，先问问谁看得见，谁改得动，丢了谁吃亏。能在这个来源下运行的页面脚本也能来读，混进一段恶意脚本，密码、登录凭证、别人的住址都可能被拿走。这样的东西别放进来。至于两个人同时抢最后一张船票，就算谁也不捣乱，两台手机也各有一份自己的记性。票究竟归谁，得有个双方都来问、能核实并记下这笔交易的售票处。

## 主题 · localStorage 能存什么，不能存什么

### 开始前问

1. 在网站上换过深色模式吗？第二天再来，它是怎么记得的？

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`，先看他的 `app.js` 里有没有 `courses` 和 `showSeats()`。没有就请他新建 `course-signup` 文件夹，照下面建好两个文件：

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
    </main>
  </body>
</html>
```

`app.js`：

```js
const courses = [
  { id: 'english', name: '英语', seats: 10, signed: [] },
  { id: 'maths', name: '数学', seats: 3, signed: ['阿明'] },
  { id: 'coding', name: '编程', seats: 2, signed: ['小林', '小周'] },
];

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

showSeats();
```

### 跳过小题

1. （第 1 步）`localStorage.setItem('n', 3)` 以后，再取出来是数字还是文字？
2. （第 2 步）存一个数组，为什么要先用 `JSON.stringify`？
3. （第 3 步）登录用的密码，能不能放进去？

### 学完能做到

- 把数据存进浏览器，刷新以后再取出来。
- 说得出哪些适合放，哪些不能放。

### 不讲

Cookie、`sessionStorage`、IndexedDB、把数据存到服务器。

### 依据

[MDN：localStorage](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/localStorage)、[MDN：使用 Web Storage API](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API)、[OWASP：HTML5 安全](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 Console 里存一样东西，刷新，再取出来 | 刷新以后还取得到；存进去的数字 3，取出来是 `'3'` |
| 2 | 让 `app.js` 把课程数据存起来，打开时先用存好的 | 在 Console 里给英语课加一个人并保存，刷新以后还是少一个位子 |
| 3 | 在“检查”里把存的名额改成 999，再给六样东西分类：能放，还是不能放 | 页面上的位子变成九百多；六样都分对，说得出理由；最后清掉，页面回到原样 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：页面一刷新，代码里的变量全部重来。想留住，可以请浏览器记在这台设备上，这就是 `localStorage`。
- 必讲：它像一张两栏的表：左边是名字，右边是内容。内容只能是文字，存什么都会变成文字。
- 没用过的人，先给他看写法，请他在 Console 里一行行敲：
  ```js
  localStorage.setItem('test', '小林');
  localStorage.getItem('test');
  ```
- 提示：① 刷新以后，只敲第二行。 ② 再存一个数字 3，取出来看有没有引号。 ③ 在“检查”的 Application 里找 Local storage，看得到存了什么；Firefox 和 Safari 里叫 Storage 或“存储”。
- 过关前问：取一个从来没存过的名字，得到什么？
- 参考答案：`null`。

**第 2 步**
- 先讲：直接存数组，会变成 `[object Object]`，内容就丢了。要先把它变成一段文字，取出来再变回去。
- 必讲：`JSON.stringify` 变成文字，`JSON.parse` 变回数据。第一次打开时什么都没存，要先用写好的那份。
- 提示：① 把原来的 `const courses = [` 改名成 `const firstCourses = [`。 ② 下面写：
  ```js
  const saved = localStorage.getItem('course-signup');
  const courses = saved ? JSON.parse(saved) : firstCourses;
  ```
  问号和冒号这种写法，意思是：有存过就用前面的，没有就用后面的。 ③ 再写一个 `save()`，里面是 `localStorage.setItem('course-signup', JSON.stringify(courses));`。然后在 Console 里敲 `courses[0].signed.push('小林'); save();`，刷新看看。
- 过关前问：现在去改 `app.js` 里英语课的 `seats`，刷新，页面会变吗？先猜，再试。
- 参考答案：不会。已经有存好的，用的就是存好的那份。要先清掉，才会用新写的。

**第 3 步**
- 先讲：这份东西在用户手里，他看得到、改得动、随时能清掉。
- 必讲：能放丢了也没关系、别人看到也没关系的。密码、登录凭证和别人的个人信息不要放：页面里只要混进一段坏代码，就能全部读走。真正的名额也不能只靠它，那要由服务器来记。
- 提示：① 在 Application 里双击右边那一栏，把英语课的 `"seats":10` 改成 `"seats":999`，回车，刷新。 ② 六样东西请他分：深色模式的选择、看过一次的提示、登录密码、报名人的电话、还没写完的草稿、这门课真正还剩几个位子。 ③ 最后在 Console 里敲 `localStorage.removeItem('course-signup')`，刷新。
- 过关前问：朋友用他的手机打开你的页面，看得到你存的“小林”吗？
- 参考答案：看不到。它只在你这台设备的这个浏览器里。
- 分类的答案：深色模式和看过的提示能放。草稿看内容，里面没有要保密的就能放。密码、电话和真正的名额不能。

### 跳过小题的答案（只给 AI 看）

1. 文字，`'3'`。
2. 它只能存文字。不先转，会变成 `[object Object]`，内容就丢了。
3. 不能。页面里的任何代码都读得到，用户也不知道它躺在那里。

### 常见错误（只给 AI 看）

- 页面打不开，报错里提到 JSON：存的那段文字被改坏了，或者先前直接存了数组。清掉再试。
- 数据改了，页面没变：存着旧的那份。先清掉。
- 双击文件打开时，有的浏览器不一定记得住。换 Chrome，或者用放上网的那个网址试。
- 放在 GitHub Pages 上时，同一个账号的几个项目用的是同一张表，所以名字要写得具体，比如 `course-signup`，不要用 `data`。

### 讲清楚

1. 为什么只有 `localStorage`，做不成真正的报名系统？
2. 英文试一句：What would you not store in localStorage?

答案要点（只给 AI 看）：

1. 每个人的浏览器各存各的，别人看不到；用户还能随便改。大家共用的名额，要放在服务器。
2. Passwords, login tokens or personal data, because any script on the page can read them.

### 下一个主题

跟着报名页做的，下一个是“合起来做：报名页”。按浏览器清单做的，下一个是“同源和 CORS：为什么请求被拦”。
