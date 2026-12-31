---
name: XSS, CSRF and SQL injection
line: Somebody wrote one line in the comments, and everybody who came to read it ran a piece of code for them.
need: Being able to write an HTML form, having used cookies, and knowing a select when you see one
time: 55 min
out: A comments board you’ve broken into three times, and mended three times
where: signup-api
checked: 2026-12-30
---
## Explanation

There’s a sign-up sheet for the work Christmas lunch, with a column for “Name”. What one person has written in it is “Everyone above is cancelled”.

On the day, whoever’s got the microphone reads down the list, one after another. They get to that line, and read it out nice and loud. A few people really do stand up and start looking for their coats.

The one with the microphone didn’t do anything wrong. It said something on the paper, and they read it out. The trouble is that what’s in that column was only ever meant to be a name, and once it was read out, it had turned into an announcement.

### Three faults, and they’re nearly the same one

The three oldest holes in websites all come down to this: something that should have been taken as content was taken as a command. It’s only that a different one gets fooled each time.

| | Who gets fooled | What slipped in |
|---|---|---|
| SQL injection | The database | Text from an input box turned into SQL |
| XSS | Other people’s browsers | Text from a comment turned into JavaScript |
| CSRF | Your server | A button another site pressed for the user was taken as what the user wanted |

They aren’t new in the least, and they haven’t died out in the least either.

### SQL injection: writing in a quote mark

A small florist’s looks for flowers by name, and the code joins it up like this:

```js
const find = (word) => "select name from flowers where name = '" + word + "'";
console.log(find('roses'));
console.log(find("' or '1' = '1"));
```

It prints:

```text
select name from flowers where name = 'roses'
select name from flowers where name = '' or '1' = '1'
```

In the second one, the quote mark they wrote closed the text early, and the piece behind it became SQL. `'1' = '1'` is always true, so out comes the whole table. With a different piece, they could go and read other tables too.

There’s only one right way to mend it: don’t join. Use parameters. The SQL and the content go by two separate roads, and whatever marks there are in the content, they’re only content.

```sql
select name from flowers where name = $1
```

Swapping the quote marks yourself, or deleting suspicious words, can’t be relied on. There’s always some way of writing it that you didn’t think of.

### XSS: writing in a tag

A comments board puts what everybody has written into a page. What one person wrote isn’t words, it’s a tag:

```html
<img src=x onerror="fetch('/account/delete', { method: 'POST' })">
```

There’s no such picture, of course. It fails to load, and the piece after it runs. In whose browser? In that of every single person who opens this page. And as whom? As themselves.

This is called cross-site scripting, XSS. It can do just as much as the user could, sitting there in person.

The way to mend it is, when you put it into the page, to write the few marks that have a special meaning another way:

```js
const marks = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text) => text.replace(/[&<>"']/g, (mark) => marks[mark]);
console.log(escapeHtml('<b>Big sale</b>'));
```

It prints:

```text
&lt;b&gt;Big sale&lt;/b&gt;
```

What users see is still the characters `<b>Big sale</b>`, and the browser won’t take them for a tag any more.

React and most templates do this for you by default. When something goes wrong, it’s mostly at the one place where you went round it on purpose: `innerHTML`, or `dangerouslySetInnerHTML`. It says “dangerously” right there in the name.

If you really do have to let users write things with formatting, use a library made for cleaning HTML, and don’t write rules of your own for deleting things.

### CSRF: borrowing your hand for a click

The third one doesn’t have to stuff anything into your site.

You’re signed in to the office side of the florist’s, and in another tab there’s a prize-draw site open. On the prize page there’s a big button, “Claim your prize”. Really it’s a form, and it goes to the office side of the florist’s:

```html
<form method="post" action="https://flowers.example/price">
  <input type="hidden" name="price" value="0">
  <button>Claim your prize</button>
</form>
```

You click it, and the request goes out from your browser. The browser’s very willing, and brings the florist’s cookie along while it’s at it. The florist’s looks: the cookie’s real, it’s the owner in person, very well, roses are zero dollars.

This is called cross-site request forgery, CSRF. From beginning to end the villain never saw your cookie. They only borrowed your hand.

There are two layers to mending it:

- **Put `SameSite=Lax` on the cookie**: a form handed in from another site doesn’t bring it. A lot of browsers do this by default now, but they aren’t all quite the same, so write it yourself anyway.
- **Look at where the request comes from**: the browser brings an `Origin` header that says which site started it, and code in the page can’t change that. If it isn’t from your own place, don’t take it.

A lot of frameworks also put a piece of random text in the form, and compare it when it comes back. That’s called a CSRF token. If your framework has it, leave it on.

There’s an old rule that does its bit here as well: a `GET` mustn’t change anything. `Lax` lets through a `GET` that comes from clicking a link somewhere else. If clicking a link could change a price, both the layers above would be for nothing.

An endpoint that takes a token in the `Authorization` header hasn’t got this fault, because the browser doesn’t bring that header by itself. It has a fault of its own: if the token’s kept somewhere JavaScript can reach, then the moment there’s XSS, it’s gone.

### Mend each one in its own place

Put the three side by side, and you can see that each is mended in a different place. Going into the database, use parameters. Going into a page, swap the marks. On getting a request that wants to change something, look at where it came from.

So “delete the bad characters from everything at the door” sounds like less trouble, but it doesn’t really mend any of the three. And it’ll shut out everybody called O’Brien. That apostrophe is part of their name.

Then add one more layer to fall back on: make the cookie `HttpOnly`, give the database account only the permissions it needs, and put a CSP on the page (a header that says which scripts this page is allowed to run). If one day something does get missed, there’s less to lose.

FastAPI doesn’t stop these three for you either. When you send back JSON there’s less XSS about, but SQL that’s been joined up still gets injected, and if you sign people in with cookies you still have to guard against CSRF.

At the Christmas lunch, the one with the microphone stopped, held it a bit further away, and said, “Would Everyone Above Is Cancelled please come up and collect their name badge.”

That’s the way to do it. Whatever’s written there, read it out as a name.

## Topic · XSS, CSRF and SQL injection

### Before we start

1. Which of these three names have you heard? For which one can you say what goes wrong?

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express cookie-parser`. If you've installed them before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express cookie-parser
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make a new `holes.js`. If there's already a file with that name, see first whether you want to keep it, and if you do, choose another name:

```js
import express from 'express';
import cookieParser from 'cookie-parser';
import { DatabaseSync } from 'node:sqlite';

// A comments board written badly on purpose, only for your own computer. The data is in memory, and goes back to how it was on a restart.
const db = new DatabaseSync(':memory:');
db.exec(`
  create table comments (id integer primary key, author text, body text);
  create table students (id integer primary key, name text, phone text);
  insert into comments (author, body) values ('Lin', 'Which room is English in?');
  insert into students (name, phone) values ('Lin', '0400 000 001'), ('May', '0400 000 002');
`);
let left = 3;

const app = express();
app.use(express.urlencoded());
app.use(cookieParser());

app.get('/', (req, res) => {
  // Opening the front page counts as the teacher signing in, to save doing that part.
  res.cookie('practice_board', 'teacher-session', { sameSite: 'none', secure: true });
  const word = req.query.find ?? '';
  const comments = db.prepare("select author, body from comments where body like '%" + word + "%'").all();
  res.send(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Comments</title>
<p>English, places left: <b>${left}</b></p>
<form method="post" action="/seats"><input name="left" value="5"><button>Change the places</button></form>
<h2>Comments</h2>
<ul>${comments.map((item) => `<li>${item.author}: ${item.body}</li>`).join('')}</ul>
<form method="post" action="/comments"><input name="body" size="60"><button>Leave a comment</button></form>
<form action="/"><input name="find" size="60"><button>Find comments</button></form></html>`);
});

app.post('/comments', (req, res) => {
  db.prepare('insert into comments (author, body) values (?, ?)').run('Passer-by', req.body.body);
  res.redirect('/');
});

app.post('/seats', (req, res) => {
  if (req.cookies.practice_board !== 'teacher-session') {
    res.status(401).send('Sign in first');
    return;
  }
  left = Number(req.body.left);
  res.redirect('/');
});

app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('The comments board is running: http://localhost:3000');
});

// Another site, nothing to do with the comments board. With 127.0.0.1 in the address, the browser takes it for somebody else's.
const other = express();
other.get('/', (req, res) => {
  res.send(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Prize draw</title><h1>Congratulations, you've won</h1>
<form method="post" action="http://localhost:3000/seats"><input type="hidden" name="left" value="0"><button>Claim your prize</button></form></html>`);
});
other.listen(4000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log("Somebody else's site is running: http://127.0.0.1:4000");
});
```

Run `node --watch holes.js`. It opens two sites: your comments board at `http://localhost:3000`, and somebody else's prize draw at `http://127.0.0.1:4000`. Don't go on until you see that both are running. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Open them in Chrome, Edge or Firefox, with the two addresses exactly as they're written, and don't swap them. When you save, the data goes back to how it was. Slightly older versions of Node.js will mention that `node:sqlite` is still experimental, which doesn't matter.

Cookies take no notice of ports. Whatever other projects have put on localhost can be seen here too, and might get overwritten. So practise in a separate, empty browser profile. In Chrome and Edge, click the picture at the top right and add one, without signing in. In Firefox, type `about:profiles` in the address bar. All of today's cookies begin with `practice_`. Look at and delete only the ones that begin with that, and leave the rest alone.

Only try these things on this file. Trying them on other people's sites may be against the law, even if nothing gets broken.

### Quick checks

1. (Step 1) You look up a flower by its number with `'… where id = ' + id`. There isn't a quote mark in it. Can it still be injected?
2. (Step 2) In whose browser does the XSS code run?
3. (Step 3) The villain never got the cookie. Why does CSRF work all the same?

### Goals

- Say in one sentence each who gets fooled in SQL injection, in XSS and in CSRF.
- Use parameters to query the database, escape when putting things into a page, and look at where a request came from before changing anything.
- Give the sign-in cookie `HttpOnly` and `SameSite`.

### Leave out

How to write a CSP, cleaning up rich text, each framework's CSRF token, and other injections (commands, prompts).

### References

<https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html>
<https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html>
<https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie>
<https://nodejs.org/api/sqlite.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | In "Find comments" type `' union select name, phone from students --`. Then change that query to use a parameter | First you see two students' phone numbers. After the change, try again and it finds nothing. Looking for "room" still finds Lin's |
| 2 | Leave the comment `<img src=x onerror="document.title = document.cookie.match(/practice_board=[^;]*/)">`. Then write `escapeHtml`, and use it everywhere something's put into the page | First you see the name of the tab turn into `practice_board=teacher-session`. After the change, leave it once more, and the page shows that line of text and nothing else happens, with the name of the tab as it was |
| 3 | Open the comments board first, then the prize draw, and click "Claim your prize". Then put `SameSite=Lax` on the cookie, and try again | First English goes to 0 places. After the change, clicking "Claim your prize" shows "Sign in first". On the comments board's own page, you can still change the places |
| 4 | Add two more layers: `httpOnly` on the cookie, and every endpoint that changes something looks at `Origin` and answers 403 if it isn't from your own place | Turn the escaping off for a moment before doing step 2's comment again: the tab says `null`, it can't be read any more. With `curl`, bringing the right cookie, changing the places is 403, and leaving a comment is 403 too. Turn the escaping back on |

### Tutor notes and answer key (for the AI only)

Only do this in this one file on my own computer. If I want to go and try it on another site, just say no, and say why.

**Step 1**

Ask me to guess first what the quote mark and the two dashes each did. The quote mark closes off `'%`, and `--` turns what's left behind it into a comment.

If I'm stuck: hold the place with a `?`: `where body like '%' || ? || '%'`. The content goes in `.all(word)`. In the SQL of that query, there's no longer a plus sign or `word`.

The parameter and the SQL are sent separately, and the database won't read it as a command. In Postgres the place is written `$1`, and the idea's the same.

Ask before moving on: Why's there nothing wrong with `/comments`?

Listen for: It was using `?` all along. Put the two side by side, and the difference is whether it was joined or not.

**Step 2**

If I'm stuck: five marks, `&`, `<`, `>`, `"` and `'`, all swapped in one go with a single `replace`. If you swap them separately, `&` has to come first. Both `item.author` and `item.body` need it, because other people write the author's name too.

Escaping is done when it's put into the page, not when it's stored in the database. The database keeps the words as they were, because when they're used somewhere else, the rules are different.

Ask before moving on: After saving, that bad comment's gone. Does that mean it's mended?

Listen for: No. The data's in memory, and it's empty after a restart. You only know once you've left it again.

**Step 3**

The order matters a lot: open the comments board first in the same browser, or it hasn't got a cookie.

Change only one thing: `sameSite: 'none'` becomes `'lax'`, and `secure: true` stays. After saving, open the comments board again to get the new cookie, and then go and click "Claim your prize".

`localhost` and `127.0.0.1` are both this computer, but the browser takes them for two different sites, and that's why they'll do for practice. A different port doesn't make it a different site.

When `SameSite` isn't written, Chrome takes it as `Lax` by default, though it lets some through in the first two minutes after the cookie's handed out, and Safari and Firefox are different again. So write it yourself.

Ask before moving on: Make changing the places into `GET /seats?left=0`. Does `Lax` still stop it?

Listen for: No. When a `GET` comes from clicking a link somewhere else, `Lax` lets the cookie be brought along.

**Step 4**

If I'm stuck: add `httpOnly: true` to the cookie, and then open the comments board again. `if (req.get('Origin') !== 'http://localhost:3000')` answers 403. Write it as one piece of middleware that lets `GET` through and looks at everything else, and put it before all the routes. If it's only in `/seats`, `/comments` is still open, and it'll get forgotten for anything added later on. Try with `curl`: `curl -i -X POST --cookie 'practice_board=teacher-session' -d left=9 http://localhost:3000/seats`. It has no `Origin`, so it's 403.

`HttpOnly` stops a script stealing the cookie, but the script's still there in the page, and can press buttons for the user just the same. It's something to fall back on, and can't take the place of escaping.

When it's done, be sure to turn the escaping back on, then press Ctrl + C to stop it, and delete `practice_board` in the developer tools. There are holes left in this file on purpose. Don't leave it running, and certainly don't put it online.

Ask before moving on: The three faults: at what moment is each one mended?

Listen for: Going into the database, going into a page, and on getting a request that wants to change something.

**Watch for**

Deleting every `<` as it comes in. An ordinary person who writes `3 < 5` loses theirs too, and it'll still leak somewhere else. Using parameters, but joining in the name of a table or of the field to sort by. Those can't be parameters, and have to be chosen from your own list. Thinking there's no XSS because the front end uses React, when `javascript:` in an `href` and `dangerouslySetInnerHTML` can still go wrong. Opening CORS to everybody, with cookies as well, to make the front end "work".

### Quick check answers (for the AI only)

1. Yes. Type `1 or 1=1` for the number and the whole table comes out. Use a parameter.
2. In the browser of everyone who opens that page, signed in as themselves.
3. The request comes from the user's own browser, and that sends the cookie along by itself.

### Explain it back

1. A workmate says, "We filter out all the special characters on input, so all three are taken care of." What do you say?
2. What's the difference between XSS and CSRF?

For the AI only: Filtering always misses something, and it stops ordinary names too. CSRF has no special characters in it at all. It borrows the user's browser to send a perfectly normal request. The three have to be mended in three places. In XSS, an attacker's script runs inside our page, in the user's browser. In CSRF, another site makes the browser send a request to us with the user's cookies. We escape output to stop XSS, and use SameSite cookies and check the origin to stop CSRF.

### Next

Connect and query from Node.js: the code's ready on this side, so go and join it up to a real database.
