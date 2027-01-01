---
name: Prometheus and Grafana: keep the numbers, then draw the line
line: The water meter says 1003. Is that a lot? Nobody can tell from that.
need: Have done “Which numbers to measure”, and can start a few containers with Compose
time: 60 min
out: A page with four graphs, written as files, that’s still there after you delete the container
where: courts-prometheus
checked: 2026-12-31
---
## Explanation

Dougie reads the water meters. He comes round once a quarter.

He doesn’t ask whether you’ve been using a lot. He gets down on one knee by the front fence, looks at the meter, writes down a number, and goes next door.

### A number that only goes up

The number on a water meter’s been going up since the day they put it in. Look at one quarter by itself, 1003, and it doesn’t tell you anything. Take away last quarter’s, and you know how much was used.

Programs have a lot of numbers like that, called counters. How many requests there have been, how many of them failed. The program only ever adds, and leaves the taking away to whoever’s looking.

There’s something good about that. One quarter Dougie’s off sick and doesn’t come. He comes the next, takes one number from the other, and not a drop has gone missing. If the meter only said how much was used this quarter, then miss one reading and that quarter’s gone.

One year the meter broke, and they put in a new one that started from nought:

```js
const readings = [980, 991, 1003, 4, 15];

let used = 0;
for (let i = 1; i < readings.length; i += 1) {
  const step = readings[i] - readings[i - 1];
  const add = step < 0 ? readings[i] : step; // It got smaller, so it's a new meter that started from nought
  used += add;
  console.log(readings[i - 1] + ' to ' + readings[i] + ', used ' + add);
}
console.log('all year ' + used + ', last minus first is ' + (readings.at(-1) - readings[0]));
```

It prints:

```text
980 to 991, used 11
991 to 1003, used 12
1003 to 4, used 4
4 to 15, used 11
all year 38, last minus first is -965
```

Every time a program restarts, that’s a new meter. Prometheus has something called `rate` that does just this bit of taking away. When it sees the number get smaller, it knows there’s a new meter. Then it divides by the seconds, and you get so many a second. Whatever was used after the last reading and before the meter was changed, it doesn’t know about either, so it comes out a little short.

### He comes to you

Dougie goes from house to house himself. You don’t have to ring up every quarter and tell him.

Prometheus does the same. Every few seconds it comes and knocks, looks at what `/metrics` says, and writes that down with the time. If nobody opens the door it writes that down as well. It’s called `up`, and it’s 1 if somebody opened and 0 if they didn’t. When something’s happened at one of the houses, it doesn’t need anybody to come and tell it.

Water pressure’s different. It goes up and down, and when Dougie comes he looks and writes down whatever it is. If it shot up for a minute between two visits and went back again, he doesn’t know. How many are queuing and how much memory’s being used are both that sort. All you see is the moment he came.

### How far back to look

In `rate(…[1m])`, what’s in the square brackets is how far back it looks. Look back a little way, and the line jumps about. Look back a long way, and it’s nice and flat, and when something goes wrong it takes a while to lift.

However short you make it, there have to be two readings in there. You can’t take away with one. If it comes every five seconds, a minute does nicely.

### The one that’s never been there

There’s a sort of blank that’s very easy to read wrongly.

If something’s never failed, nobody’s ever written “failed, 0 times”. That line isn’t there at all. Ask about it, and it doesn’t say nought. It doesn’t say anything, and the graph’s empty. Not having a meter and having used no water are two different things.

So when a graph’s empty, first ask whether nothing’s happened, or nobody’s been measuring.

### One cup or the next

Dougie also tells people how hot their water is. He doesn’t carry a thermometer. He carries five cups, each marked with how hot it goes up to. Whichever cup the water belongs in, that’s the one he writes down.

Ninety-five per cent of the water’s no hotter than what? He can tell you which cup it’s in. To say more than that he has to guess, and he guesses that it’s spread evenly in the cup. So the graph may say 0.095 seconds when it’s really 0.04, only because the smallest cup’s marked 0.1.

### A few lines on the wall

Grafana doesn’t write down anything itself. It asks Prometheus, and draws the answer as a line. Lines are nice to look at, and it’s easy to keep adding them. By the thirtieth, nobody’s looking at any.

Four to a page is enough. When something goes wrong, you go through them once from the top. What it’s meant to look like goes in a file, next to the code. If you clicked the page together by hand, then the day the container’s gone, so’s the page.

Dougie retires this year. The last time he comes he reads the meter, gets up, and turns round at the gate. Have you got a tap that’s not quite shut?

He’s never here at night. But every quarter this year, there’s been a little bit over.

## Topic · Prometheus and Grafana: keep the numbers, then draw the line

### Before we start

1. Does `docker compose version` print anything? How much memory can it use? Allow 1 GB for the four containers this time.
2. In `/metrics`, what's the difference between the ones with `_total` and `courts_db_waiting`? If I can't say, have me do “Which numbers to measure” first.
3. Is anything on my computer already using 9090 or 3700?

It's all on my own computer, with no cloud, nothing to pay and nothing to sign up for. The first time, two images have to be downloaded, `prom/prometheus` and `grafana/grafana`, which take up well over 1 GB on the computer between them, and `node:24-slim` as well.

### Starting code

This is a booking site for a badminton hall. The people and the data are made up. From the group chat:

```text
Lou: we've got /metrics now, but somebody has to sit there refreshing
it. After last Thursday I wanted to see what three o'clock looked
like, and it was gone.

Priti: keep them, draw them as lines, and put them on the screen by
the duty desk. Not too many. Four.

Lou: and one more thing, don't click it together. Last time somebody
clicked up a page, and when the machine was swapped it was all gone.
```

`cd` to wherever you keep your practice folders and make a folder called `courts-prometheus`. If there's one already, look at what's in it first and don't overwrite it.

This set is called `courts-prometheus` too, on the first line of `compose.yaml`. See whether there's another one with that name:

```bash
env | cut -d= -f1 | grep '^COMPOSE_'
docker compose ls -a --filter name=courts-prometheus
docker info --format '{{.ID}}'
```

`unset` each name the first line prints, as they can rename this set. Only go on if the table's empty. If there's something there, change that first line to another name. Don't carry on with what's there, and don't remove it. The last line is the ID of this Docker. Write it in your notes. In every new terminal, type the first and last lines again, and only carry on if there are no names and the ID is the same.

Four files go in the folder.

The site, with `/metrics` already written, is `app.mjs`:

```js
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

// The database is pretend. There are four connections. If they're all taken you queue, and after two seconds you give up
const size = 4;
let inUse = 0;
const line = [];
const take = () => {
  if (inUse < size) { inUse += 1; return; }
  return new Promise((ok, no) => {
    const one = { ok, timer: setTimeout(() => { line.splice(line.indexOf(one), 1); no(new Error('busy')); }, 2000) };
    line.push(one);
  });
};
const give = () => {
  const next = line.shift();
  if (next) { clearTimeout(next.timer); next.ok(); } else inUse -= 1;
};
const ask = async (ms) => { await take(); try { await sleep(ms); } finally { give(); } };
const pages = { 'POST /book': 40, 'GET /report': 3000 };

const counts = new Map();
const add = (name, by = 1) => counts.set(name, (counts.get(name) ?? 0) + by);

createServer(async (req, res) => {
  const route = req.method + ' ' + req.url;
  if (route === 'GET /metrics') {
    res.setHeader('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    const now = [['courts_db_size', size], ['courts_db_in_use', inUse], ['courts_db_waiting', line.length]];
    return res.end([...counts, ...now].map(([name, value]) => name + ' ' + value).join('\n') + '\n');
  }
  if (!pages[route]) return res.writeHead(404).end();
  const start = performance.now();
  let result = 'ok';
  try { await ask(pages[route]); } catch { result = 'busy'; }
  const seconds = (performance.now() - start) / 1000;
  add('courts_requests_total{route="' + route + '",result="' + result + '"}');
  for (const le of [0.1, 0.5, 1, 2, 5]) if (seconds <= le) add('courts_request_seconds_bucket{route="' + route + '",le="' + le + '"}');
  add('courts_request_seconds_bucket{route="' + route + '",le="+Inf"}');
  add('courts_request_seconds_sum{route="' + route + '"}', seconds);
  add('courts_request_seconds_count{route="' + route + '"}');
  res.end(result + '\n');
}).listen(3000);
```

The customers, who never stop coming, are `visitors.mjs`:

```js
import { setTimeout as sleep } from 'node:timers/promises';

// Customers keep coming, ten a second. For one minute in every four, the big screen keeps refreshing its report
const ask = (method, path) => fetch('http://app:3000' + path, { method }).then((r) => r.text()).catch(() => {});
for (let i = 0; ; i += 1) {
  ask('POST', '/book');
  const second = (i / 10) % 240;
  if (second >= 120 && second < 180 && i % 5 === 0) ask('GET', '/report');
  await sleep(100);
}
```

`compose.yaml`:

```yaml
name: courts-prometheus

services:
  app:
    image: node:24-slim
    init: true
    command: node /srv/app.mjs
    volumes: ["./app.mjs:/srv/app.mjs:ro"]
  visitors:
    image: node:24-slim
    init: true
    command: node /srv/visitors.mjs
    volumes: ["./visitors.mjs:/srv/visitors.mjs:ro"]
  prometheus:
    image: prom/prometheus:v3.17.0
    ports: ["127.0.0.1:9090:9090"]
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]
  grafana:
    image: grafana/grafana:13.0.16-slim
    ports: ["127.0.0.1:3700:3000"]
    environment:
      GF_AUTH_ANONYMOUS_ENABLED: "true"
      GF_PLUGINS_PREINSTALL_DISABLED: "true"
      GF_ANALYTICS_REPORTING_ENABLED: "false"
      GF_ANALYTICS_CHECK_FOR_UPDATES: "false"
      GF_ANALYTICS_CHECK_FOR_PLUGIN_UPDATES: "false"
    volumes: ["./grafana:/etc/grafana/provisioning:ro"]
```

This one tells Grafana where to ask, `grafana/datasources/prometheus.yml`:

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    uid: prom
    url: http://prometheus:9090
    isDefault: true
    jsonData:
      timeInterval: 5s
```

You write `prometheus.yml` yourself in step 1. Don't run `docker compose up` before it's written, or Docker will make a folder with that name for you.

### Quick checks

1. (Step 2) A site's “how many have come altogether” was 900,000 yesterday, and this morning it's 3,000. Has data been lost?
2. (Step 3) The graph for “payments that failed” has been blank ever since the site went up. Can you say it's never failed?
3. (Step 4) A number's read every five minutes, and you write `rate(…[1m])`. What will you see?

### Goals

- Write `prometheus.yml` so that it comes and reads a site's numbers, and see whether it's managing to.
- Use `rate` to turn numbers that only go up into so many a second, work out what share fails and within how many seconds ninety-five per cent are done, and know that the last one's a guess.
- Write a page of graphs as files, so that it's still there after the container's deleted and started again.

### Leave out

Alerts (that's the next topic), how to store them for a long time, finding hundreds of machines automatically, and accounts and permissions in Grafana.

### References

<https://prometheus.io/docs/prometheus/latest/configuration/configuration/>
<https://prometheus.io/docs/prometheus/latest/querying/functions/>
<https://prometheus.io/docs/concepts/metric_types/>
<https://prometheus.io/docs/practices/histograms/>
<https://grafana.com/docs/grafana/latest/administration/provisioning/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `prometheus.yml` so that it comes and reads `app:3000` every five seconds. Start it all, and see whether it's managing to | `http://localhost:9090/targets` says UP, and asking for `up` answers 1 |
| 2 | Ask how many bookings there have been altogether, and then how many a second. Restart the site once, and see what each of the two does | You can say why one fell back to nought and the other didn't go below it |
| 3 | Write two queries: what share gets “try again later”, and within how many seconds ninety-five per cent are done. Look again in the minute when the big screen's refreshing | Usually it's 0, and not blank. In the busy minute both lift, and you can say which one lifts first |
| 4 | Write the four graphs as files in `grafana/dashboards/`. Delete the Grafana container and start it again | Open `http://localhost:3700`, and the four graphs are still there. Answer Lou in a sentence or two |

### Clean-up

It costs nothing, but four containers keep running. In `courts-prometheus`, look first at what would go:

```bash
docker info --format '{{.ID}}'
docker compose ls -a --filter name=courts-prometheus
docker compose --dry-run -f compose.yaml -p courts-prometheus down -v
```

The ID is the one written down at the start, the path is this folder, and everything the third line lists starts with `courts-prometheus`. Only then type the third line again without `--dry-run`. The numbers that were collected go too. With `--dry-run` it says `Removed`, but nothing has gone. If one of them is wrong, or there's an error, stop. If the name was changed at the start, change it after `-p` too. The images stay. The next topic uses `prom/prometheus` again.

### Tutor notes and answer key (for the AI only)

**All the way through**

- Before I run each query, have me say what it'll answer.
- The place to ask is `http://localhost:9090`. Write in the box at the top and press Execute. Table shows the numbers and Graph shows the line.
- The customers have one busy minute in every four, between minute two and minute three. While we're waiting, I can write the next step.

**Step 1**

Say first: who does the reading, how often, and which houses. Three things in one file.

It should come out like this:

```yaml
global:
  scrape_interval: 5s
scrape_configs:
  - job_name: courts
    static_configs:
      - targets: ["app:3000"]
```

I should see: one house in Targets, UP. `up` answers 1.

Hints in order: the address is `app:3000` and not `localhost`. Inside the Prometheus container, `localhost` is itself. If the settings are wrong, it stops as soon as it starts, so look at `docker compose logs prometheus`. If there's already a folder called `prometheus.yml`, run `docker compose -f compose.yaml -p courts-prometheus down` first, see that the folder's empty, and then delete it.

Ask before moving on: If you stop `app`, does `up` disappear, or does it turn into 0?

Listen for: It turns into 0. It came, nobody opened, and it wrote that down too. Try it: `docker compose stop app`, ask again after ten seconds, and when you've seen it, `docker compose start app`.

**Step 2**

Say first: look at the number as it is, and then do the taking away.

Always do: `courts_requests_total`, then `rate(courts_requests_total{route="POST /book"}[1m])`.

I should see: the first is hundreds or thousands and keeps going up. The second is a bit over nine a second. Customers come at ten a second, and being slightly off is normal, because the ends between two readings are estimated.

`docker compose restart app`: the first falls back to a hundred or fewer. The second's lower for a while, because during the restart nobody really could book, but it doesn't go below nought. Ask again with `delta(…[2m])`, and you'll see minus hundreds or thousands. That one doesn't care whether the meter's been changed.

Hints in order: if you get several rows back, it's because the labels after the name are different. Add them up with `sum(...)`. Write `[5s]` for `[1m]`, and there's nothing at all, because you can't take away with one reading.

Ask before moving on: Why not have the site work out how many a second and write that?

Listen for: Different people want to look at one minute or one hour, and they can all get it by taking away from the same number. And if a reading's missed, it can be made up.

**Step 3**

Say first: what share it is means one “so many a second” divided by another.

They should come out like this:

```text
(sum(rate(courts_requests_total{route="POST /book",result="busy"}[1m])) or vector(0))
  / sum(rate(courts_requests_total{route="POST /book"}[1m]))

histogram_quantile(0.95, sum by (le) (rate(courts_request_seconds_bucket{route="POST /book"}[1m])))
```

I should see: without `or vector(0)`, the first is empty when it's only just been started, because nobody's run into a `busy` yet. With it, it's 0. When it gets busy, it climbs from nought to around half by the end of the minute.

The second's usually 0.095. When it's busy it climbs to more than 4 seconds, and really nobody waited 4 seconds. After two seconds in the queue they give up. They land in the box from 2 to 5, and it guesses that they're spread evenly inside.

Which one lifts first: `courts_db_waiting` is first, because it looks at this very moment. The other two only get written down once people have finished queuing and gone, and they look back over a minute, so they're later, and about the same time as each other.

Hints in order: don't leave out `by (le)`, or all the boxes get mixed together. If the busy minute hasn't come yet, look at `courts_db_in_use`. When it turns into 4, it's here.

Ask before moving on: If you wanted that 0.095 to be more exact, what would you change?

Listen for: The edges of the boxes in the site, with an extra one at 0.05. Nothing you write over here will help. What wasn't written down can't be worked out.

**Step 4**

Say first: clicking one together by hand works too, but after that it only lives in that container. Written as files, it goes along with Git.

There are two files. `grafana/dashboards/courts.yml` says where to look:

```yaml
apiVersion: 1
providers:
  - name: courts
    type: file
    options:
      path: /etc/grafana/provisioning/dashboards/files
```

`grafana/dashboards/files/courts.json` is the page. The JSON's long, and I may ask you to write it from the queries in steps 2 and 3. Have me check it query by query, and add one more graph with two lines, `courts_db_in_use` and `courts_db_waiting`. Every graph needs a `datasource` with a `uid`, which is `prom` here, the same as in the settings file. For the one with the share, the unit's `percentunit`.

`docker compose restart grafana`, wait ten seconds or so, open `http://localhost:3700`, and find “Badminton hall” under Dashboards.

I should see: four graphs, and in the busy minute the last three lift together. Then `docker compose rm -sf grafana` and `docker compose up -d grafana`, and it's still there.

Hints in order: there's no need to log in. It's set up so that anybody can look, and only my own computer can get to it. If it's really going out into the world, it needs accounts. If a graph's empty, take the query to 9090 first. If it answers there, look at the `uid`. If you've changed the JSON and nothing's different, see in `docker compose logs grafana` whether it says it can't read it.

Three things are turned off in the settings: installing plugins by itself, looking for new versions, and reporting back what's being used. Leave them on, and as soon as it starts it goes online to install a few that aren't needed here.

For Lou, something like: “The four lines are on the duty screen, and it reads every five seconds. Last Thursday can't be brought back, but from today on we've got it. The page is a file and it's in Git. I deleted the container and started it again, and it was still there. The numbers are kept for fifteen days by default. If you want them longer, let's talk about it. The ninety-five per cent one's a guess. See whether it's lifted, and don't use it to argue about seconds with a customer.”

Ask before moving on: After `docker compose down -v`, are the graphs still there? Are the lines?

Listen for: The graphs are, because they're in the files. The lines are gone. The numbers were in Prometheus's data volume, and got deleted along with it.

### Quick check answers (for the AI only)

1. Most likely not. The program restarted, and it started from nought. Use `rate` and it's fine.
2. No. First see whether anybody's measuring. That number may never have been written out.
3. Nothing at all. Two readings don't fit in one minute.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. This small program writes `courts.json`:

```js
import { writeFileSync } from 'node:fs';

const book = 'courts_requests_total{route="POST /book"}';
const busy = 'courts_requests_total{route="POST /book",result="busy"}';
const box = 'courts_request_seconds_bucket{route="POST /book"}';
const panels = [
  ['Bookings per second', 'reqps', ['sum(rate(' + book + '[1m]))']],
  ['How many get “try again later”', 'percentunit', ['(sum(rate(' + busy + '[1m])) or vector(0)) / sum(rate(' + book + '[1m]))']],
  ['95% are done within', 's', ['histogram_quantile(0.95, sum by (le) (rate(' + box + '[1m])))']],
  ['Database: connections taken, and queuing', 'short', ['courts_db_in_use', 'courts_db_waiting']],
].map(([title, unit, queries], i) => ({
  id: i + 1,
  type: 'timeseries',
  title,
  datasource: { type: 'prometheus', uid: 'prom' },
  gridPos: { x: (i % 2) * 12, y: Math.floor(i / 2) * 8, w: 12, h: 8 },
  fieldConfig: { defaults: { unit, min: 0 }, overrides: [] },
  targets: queries.map((expr, n) => ({ refId: 'AB'[n], expr, legendFormat: queries.length > 1 ? '{{__name__}}' : title })),
}));
writeFileSync('grafana/dashboards/files/courts.json', JSON.stringify({
  uid: 'courts', title: 'Badminton hall', timezone: 'browser', refresh: '5s', time: { from: 'now-15m', to: 'now' }, schemaVersion: 39, panels,
}, null, 2) + '\n');
```

### Common mistakes (for the AI only)

- Drawing the `_total` as it is, a line that only goes up, where you can't see whether it's busy.
- `sum` first and `rate` after that. When the site restarts, up comes a spike that isn't real.
- Taking an empty graph for nought.
- Taking 0.095 seconds for something that was measured.
- Using the member number as a label. That's one line for every person, and in a few days it's more than it can carry.

### Explain it back

1. Tell Priti: after the site restarted, “how many bookings altogether” fell back to nought. Why didn't the “how many a second” line go below nought with it?
2. Why does Prometheus use counters that only go up, instead of storing requests per second?

For the AI only: It's like getting a new water meter. It saw the number get smaller and knew it had started from nought, so it counts from nought, and doesn't take the old one away from the new one. For a little while around the change, it comes out slightly short. For the second: a counter keeps the full total, so if one scrape is missed, nothing in between is lost. Anyone can work out a rate over one minute or one hour from the same number. If the app restarts, the counter goes back to zero, and rate() notices that and handles it. A gauge, like queue length, only shows the moment it was scraped.

### Next

There are lines now, but nobody looks at a screen in the middle of the night. In the next topic you choose the few things that are worth waking somebody up for.
