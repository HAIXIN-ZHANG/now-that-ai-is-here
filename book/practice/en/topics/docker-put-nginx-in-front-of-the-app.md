---
name: Ask at the front desk: Nginx in front of your app
line: Nobody’s picking up upstairs. That isn’t Vic’s fault.
need: Can start two services with Compose, and know how to open a port
time: 60 min
out: An Nginx in front of your app, and a table of who says which number
where: docker-signup
checked: 2026-12-31
---
## Explanation

The building we used to live in had a front desk at the bottom, and Vic sat behind it.

Everybody who came in went to him first. If you wanted a newspaper, there was a pile on his desk and he’d hand you one. If you wanted the accountant on the third floor, he’d pick up the phone and ring upstairs. Once a sofa turned up. He got out his tape measure, measured the door, and said, that won’t go in, take it back. The accountant was upstairs, and never knew there’d been a sofa.

Some people wanted the accountant and the line went dead the moment he rang. Vic would put the phone down and say, I can’t get through. And then they’d have a row with Vic.

### There’s often somebody sitting in front of your app, too

When a browser comes for something, quite often the first thing it meets isn’t the app you wrote. It’s a program standing in front of it. **Nginx** is one of the ones people use most, and it does just those few things. What it has to hand it gives out itself. What it hasn’t, it passes on. What’s too big doesn’t get in, and when it can’t get through to the back, it tells you.

Passing things on like that is called being a reverse proxy. The people who come only know about the front desk. They don’t know how many rooms there are upstairs, or what the numbers on the doors are. So your app’s port doesn’t have to be open to the outside any more, and that’s one door fewer to leave open.

### It finds its way with a sheet of paper

Vic had a sheet of paper under the glass on his desk that said who to ring for what. Nginx’s sheet is called its config:

```nginx
server {
  listen 80;
  root /srv/papers;

  location /rooms/ {
    proxy_pass http://upstairs:3000/;
    client_max_body_size 20m;
  }
}
```

Read it out loud: listen at window 80. When somebody comes for an ordinary thing, look in `/srv/papers` for a file with that name, hand it over if it’s there, and say 404 if it isn’t. If the address starts with `/rooms/`, pass it on to `upstairs`, number 3000. Whatever people send that way can be 20 MB at most.

One `location` looks after one kind of address. When there are several, it isn’t the one at the top that comes first. Written the ordinary way, the one that matches the most letters wins.

There’s a small slash that’s caught a lot of people. With a `/` at the end of `proxy_pass`, the `/rooms/` part gets torn off when it’s passed on, and upstairs hears `/7`. Without that `/`, upstairs hears `/rooms/7`, just as it came. Both are right. It depends which one they know upstairs.

### Nobody has to ring upstairs about a newspaper

Pictures, styles and pages that have been built already just lie there and don’t change, and everybody who asks gets the same one. Those are called static files. Your app could hand them out too, only then everybody who comes in disturbs it. Put them on the front desk, and Nginx gives them out itself while the app gets on with its sums.

How do you know it really didn’t disturb anybody upstairs? Look at the logs on both sides. Nginx writes down every single visit. If there’s no line for it in the app, nobody asked the app.

### How wide the door is

`client_max_body_size` is the width of the door. If you don’t write it, it’s 1 MB, and any photo you take on your phone is often more than that. When it’s over, Nginx answers with a 413, and the thing stays outside.

If you go looking for the trouble in your app now, you won’t find anything. The log’s clean, because the sofa never went upstairs.

If you make it wider, don’t do it everywhere. Only widen the one `location` that takes big things, and write a number that’s big enough. Your app should measure it as well. One day there might be somebody else at the front desk.

### Who said that number?

What you hear from the front desk and what you hear from upstairs sound much the same, three digits either way. If you can tell who said it, that’s half the work saved:

| Number | What it means | Who mostly says it | Where to look first |
|---|---|---|---|
| 413 | Too big, it’s not coming in | Nginx | How wide the door’s been written |
| 502 | The line went dead when it rang, or halfway through | Nginx | Whether the app’s fallen over, and whether the number on the sheet’s right |
| 504 | Waited and waited for one word, and gave up | Nginx | What the app’s so busy with, or whether the whole machine’s gone |
| 500 | Something went wrong upstairs | The app | The app’s log |

502 is called bad gateway, which sounds as if the front door’s broken. There’s nothing wrong with the front door. It’s doing its job, and telling you it can’t get through to the back. Restart it, and it still can’t get through.

Either side can say 404, so you need the logs for that one.

### When you’ve changed the sheet

Have it read the sheet to itself first: `nginx -t`, and if there’s a mistake it says which line. If it’s fine, then `nginx -s reload` has it take the new one. Nobody who’s standing at the desk gets sent away.

Don’t do it the other way round. If you restart it with a sheet that’s wrong, the whole front desk shuts, and nobody in the building can have visitors.

In the end they took out a window, and the sofa went in on ropes on the second floor. Vic was down below giving directions. The accountant still doesn’t know.

## Topic · Ask at the front desk: Nginx in front of your app

### Before we start

1. Have you done “Run an app and its database with Compose”? Do you know that a service's name is its address?
2. Have you ever seen a 502? How did it get better?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The poster won't upload, and the home page won't open either**
> Yesterday we put Nginx in front of the app. The config was copied from somewhere, and all we get is 502. Don't let anybody outside use it until it's fixed. Also, the teachers want to upload a poster of 3 MB. And every visit to the home page or a picture goes and asks the app, so we'd like Nginx to hand those out itself.
> Done means: the home page, the courses and the poster all work. 6 MB still gets stopped. And the next time there's a 502, whoever's on duty knows where to look first.

It's all made up.

### Starting code

Type `docker version` first. If you see both a `Client` and a `Server` part, you're ready. On Windows, type these in Git Bash.

The files go in `docker-signup`. Make a new folder in there called `front`, and in `front` make two more, `nginx` and `public`. If you haven't got a `docker-signup`, make one where you keep your practice things.

This set is called `signup-front`. Look first whether there's another one with that name, and whether anybody's using 8080:

```bash
docker compose ls -a --filter name=signup-front
docker ps --filter publish=8080
```

Only go on if both are empty. If there's something there, use another name, or change the 8080 below to something else, and leave what's there alone. This uses two images, `nginx:alpine` and `node:24-slim`, and downloads them by itself if you haven't got them.

`compose.yaml`:

```yaml
name: signup-front

services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - ./nginx:/etc/nginx/conf.d:ro
      - ./public:/usr/share/nginx/html:ro
    depends_on:
      - api

  api:
    image: node:24-slim
    init: true
    restart: unless-stopped
    command: node /app/server.mjs
    volumes:
      - ./server.mjs:/app/server.mjs:ro
```

`nginx/default.conf`, the one that was copied yesterday. Copy it as it is, and **don't tell me yet what's wrong with it**:

```nginx
server {
  listen 80;

  location / {
    proxy_pass http://localhost:8000;
  }
}
```

`server.mjs`, the app at the back. There's nothing to install. If you write Python, use this one as well, because nothing in it changes today:

```js
import http from 'node:http';

const courses = [{ name: 'English', left: 3 }, { name: 'Maths', left: 0 }];

http.createServer(async (req, res) => {
  const reply = (status, body) => {
    console.log(req.method, req.url, status);
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body) + '\n');
  };
  if (req.url === '/api/courses') return reply(200, courses);
  if (req.url === '/api/posters' && req.method === 'POST') {
    let bytes = 0;
    for await (const chunk of req) bytes += chunk.length;
    return reply(201, { bytes });
  }
  if (req.url === '/api/report') return reply(500, { detail: 'The report does not add up' });
  if (req.url === '/api/crash') throw new Error('Nobody caught this one');
  if (req.url === '/api/slow') return setTimeout(() => reply(200, { ok: true }), 8000);
  reply(404, { detail: 'The app has no such page' });
}).listen(8000, () => console.log('app is ready'));
```

`public/index.html`:

```html
<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Course signup</title><h1>Course signup</h1><p>Nginx handed you this page.</p></html>
```

Then make two pretend posters. They're all zeros, and only the size matters:

```bash
head -c 3000000 /dev/zero > poster-3.bin
head -c 6000000 /dev/zero > poster-6.bin
```

Run `docker compose up -d`, then type `curl -i http://127.0.0.1:8080/api/courses`. If you see a 502, it's right.

### Quick checks

1. (Step 2) Nginx hands out the home page itself now, and the app stops. Does the home page still open? And the courses?
2. (Step 3) In the app you've written a polite “Posters can be 10 MB at most”, and Nginx only lets 5 MB in. Somebody sends 6 MB. Do they get to see your sentence?
3. (Step 4) It's the same address every time. One time in ten it's a 502, and the rest are fine. Does that look like a wrong address?

### Goals

- Have Nginx hand out pages and pictures itself and pass the rest on to the app, with the app's port closed to the outside.
- Let one address take bigger uploads, and say who's stopping them.
- See a 413, 500, 502 or 504, and say who said it and whose log to look at first.

### Leave out

HTTPS and certificates, passing the visitor's address on to the back, caching and compression, several copies of the app taking turns, and WebSocket.

### References

<https://nginx.org/en/docs/beginners_guide.html>
<https://nginx.org/en/docs/http/ngx_http_proxy_module.html>
<https://nginx.org/en/docs/http/ngx_http_core_module.html>
<https://hub.docker.com/_/nginx>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Find out from the log why it's a 502, put it right, and have Nginx take the new config | I can point at the address it went and knocked on. `/api/courses` shows two courses |
| 2 | Have Nginx hand out the home page and the pictures, and pass on only `/api/` | In the browser, `http://127.0.0.1:8080` has a home page, and there's no line for that visit in the app's log |
| 3 | Upload the 3 MB poster and see who stops it. Let this one address take up to 5 MB, and only this one | 3 MB gets a 201 and 6 MB gets a 413. The other addresses are just as they were |
| 4 | Bring on a 500, a 502 and a 504, once each, look at both logs every time, and fill in a table | The table has three rows: the number, who said it, whether it's in the app's log, and where to look first |
| 5 | Write the note about the change, answer a review comment, and clear up | The table's in the note. `docker compose ps -a` is empty |

### Tutor notes and answer key (for the AI only)

**Step 1**

To see the log: `docker compose logs web`. It has `connect() failed (111: Connection refused)` in it, and after that it says `upstream:` and an address. Hints in order: that address after `upstream`, whose 8000 is it? In Nginx's own container, `localhost` is Nginx. What's the app's service called?

Change it to `api:8000`. Have it read the sheet first, and then take it:

```bash
docker compose exec web nginx -t
docker compose exec web nginx -s reload
```

Ask before moving on: The app hasn't got any `ports`, so how does Nginx find it?

Listen for: They're both on the same Compose network, so calling its name is enough. People outside have no way straight to the app. They have to go through Nginx.

**Step 2**

Give the request only: `/` looks for a file in `/usr/share/nginx/html`, and it's a 404 if there isn't one. `/api/` goes to the app. Hints in order: `root` goes in `server`. In `location /`, write `try_files $uri $uri/ =404;`. The `proxy_pass` in `location /api/` doesn't get a `/` at the end, because the app knows its addresses with the `/api` on.

To see who handed it over, open a terminal with `docker compose logs -f api` and refresh the home page. Nothing moves in there. Now ask for `/api/courses`, and it moves.

Have me put the `/` on the end and try it once: `/api/courses` turns into a 404, and the app's log says `GET /courses 404`. Change it back after I've seen it.

Ask before moving on: `/nothing` is a 404, and `/api/nothing` is a 404. How do you tell who said it?

Listen for: Look at the app's log. If it's in there, the app said it. They look different too. Nginx's is a page of its own HTML, and the app's is one line of JSON.

**Step 3**

To upload it:

```bash
curl -i --data-binary @poster-3.bin http://127.0.0.1:8080/api/posters
```

It's a 413. There's nothing in the app's log, and Nginx's log has `client intended to send too large body`.

Give the request only: widen `/api/posters` and nothing else, to 5 MB. Hints in order: write another one, `location = /api/posters`, where the equals sign means every letter has to match. It needs a `proxy_pass` of its own, because it doesn't bring that along from `/api/`. The unit's written `5m`.

Ask before moving on: Why not write it in `server` and widen the whole lot in one go?

Listen for: Only this one address takes big things. If you widen the others, anybody can stuff things in there, and take up your memory, your disk and your connection.

**Step 4**

500: `curl -i http://127.0.0.1:8080/api/report`. It's in the app's log.

502: ask for `/api/crash`. The app meets an error that nobody catches, and the whole of it falls over. There's no number in the log, only an error message, and then another `app is ready`, because `restart: unless-stopped` picked it up again. On Nginx's side it says `upstream prematurely closed connection`. Wait two seconds, ask for the courses again, and they're back.

504: in `/api/` write `proxy_read_timeout 3s;`, have it read the sheet, reload, and then ask for `/api/slow`. After three seconds it's a 504, and a few seconds later the app's log says 200 all the same. Take that line out again when I've seen it. Unless you write something, it waits 60 seconds.

Hints in order: each time, look at the app's log first. Is this visit in it? If it isn't, look at Nginx's. The one in step 1 was a 502 as well. Did both have the same cause?

Ask before moving on: After a 504, did the app do the job or didn't it?

Listen for: Most likely it finished, only nobody was waiting for it. So for things like signing up or paying, don't take a 504 to mean it didn't work. Press it again and there'll be one too many.

**Step 5**

The note about the change is three to five sentences: what yesterday's 502 was about. Who hands out the home page now. How big a poster can be, and where that's written. The table.

The review comment: “The teachers' photos keep getting bigger. Write `client_max_body_size` as `0`, no limit, and then nobody has to come and ask us again.” Have me answer it. Hints in order: somebody uploads one of 5 GB, and then what? How big do the teachers really need it?

Ask before moving on: And if one day we really do have to take 20 MB?

Listen for: Change the number for this one address, change it in the app too, and write the same in both. If it gets bigger still, don't have it go through the app at all. Let the browser send it straight to wherever the files are kept.

To clear up: run `docker compose ls -a --filter name=signup-front` first. If the path is this folder, `docker compose -f compose.yaml -p signup-front down`. Keep the images, other topics use them.

### Quick check answers (for the AI only)

1. The home page opens, and the courses don't.
2. No. It never got as far as the app, so they see Nginx's 413. That's why you decide on both numbers together.
3. No. If it were wrong, it'd be a 502 every single time. Look first whether the app keeps falling over and getting up again.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `nginx/default.conf`:

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;

  location / {
    try_files $uri $uri/ =404;
  }

  location /api/ {
    proxy_pass http://api:8000;
  }

  location = /api/posters {
    client_max_body_size 5m;
    proxy_pass http://api:8000;
  }
}
```

The table from step 4:

| Number | Who said it | Is it in the app's log? | Where to look first |
|---|---|---|---|
| 500 | The app | Yes, with 500 | The app's log |
| 502 | Nginx | No number. There might be an error message, or nothing at all | Whether the app's fallen over, and whether the address is right |
| 504 | Nginx | Yes, a few seconds later, with 200 | Why the app's so slow |

### Common mistakes (for the AI only)

- Changing the config without a `reload`, and saying nothing you change makes any difference.
- Restarting straight away without `nginx -t`. One semicolon's wrong, and it doesn't come up at all.
- There's a semicolon missing, and it says the mistake's on the next line. Look one line up.
- Giving the app `ports` as well, so people outside can get round Nginx and go straight in again.
- Seeing a 502 and changing Nginx's config first, when the app fell over long ago.
- Wanting to see a 502, you type `docker compose stop api`, and after a minute's wait it's a 504. The whole container's gone, and there's nobody to say “there's no one here”, so all it can do is wait.

### Explain it back

A colleague on duty says, “Nginx is broken again. It's 502 everywhere, and I've restarted it three times.” What do you say? And what does a 502 tell you, and where do you look first?

For the AI only: a 502 is Nginx talking. It went to find the app at the back, and it couldn't get through, or got cut off halfway. There's nothing wrong with Nginx itself, so restarting it doesn't help. It means the proxy is fine, but it couldn't get a valid answer from the app behind it. I check whether the app is running first, and then the upstream address in the proxy's error log.

### Next

That's it for now, and the Docker list is complete. Once the image is made, who does the checking and the putting live for you every time? Go on to the first topic in CI/CD, about checking every push by itself.
