---
name: Put it together: online, for one afternoon
line: On your home Wi-Fi the phone can open it, and on mobile data it can’t. This time that’s just what we want.
need: Have the API and the page from version 2 finished, and know how to write a Dockerfile and a compose.yaml. For the steps that cost money, have done “EC2: rent a server” as well
time: 75 min, and another 60 for the steps with the rented machine
out: A whole enrolment site that starts with one command, tried out on your own computer, and if you like, put on a rented machine for one afternoon
where: signup-api
paid: aws
checked: 2026-12-31
---
## Explanation

Your neighbour on the fifth floor is putting on a film in the courtyard. Saturday night, bring your own chair.

The projector’s been in the living room up there for three years and never given any trouble. Carry it downstairs and the first thing is finding somewhere to plug it in. The second is that the courtyard wall’s yellow, so the moon’s yellow too. The third takes longest. Your neighbour’s been squatting in front of a crooked picture for a good five minutes before it comes back to them. At home there were always two old phone books under it.

The phone books are on the fifth floor.

### What’s holding it up at home

Your enrolment site’s perfectly fine on your own computer. There are things under it too, and most days nobody would think to look:

| What it leans on at home | What it turns into when it moves out |
|---|---|
| Vite is running. It makes the page as it’s asked for, and carries messages for it | Build the page into a few files first, and have Express hand them out while it’s at it |
| Node.js and a few packages are installed on the computer | They go into the image |
| Postgres is always on, and you set its address in the terminal ages ago | Another container next door, with the address written in `compose.yaml` |
| You type the password yourself | It doesn’t move. You make up a new one when you get there |

Last version said the messenger at the door only works while you’re developing, and that you’d have to find somebody else later. It turns out you don’t. Once the page is built, it’s an `index.html` with a few styles and scripts, and anybody can hand those out. The API’s open anyway. Let it hand them out too, and the page and `/api` are one household. The browser’s got nothing to be fussy about, and there are no messages to carry.

Just be careful to say which shelf it can hand things out from. Point it at the whole folder and anybody who asks for anything gets it. The file that builds the tables is in there, and it’s got names in it.

### The gate, the front door and the drawer

On the night of the film there’s a note on the courtyard gate. If you’re from our building, come in and watch. Who’s borrowed how many chairs is in a notebook, and the notebook’s in a kitchen drawer.

Save this as `yard.mjs` and run it with `node yard.mjs`:

```js
const gate = { 'watch the film': ['our building'] };

function visit(from, want) {
  if (from === 'running the film') return 'already inside, just open the drawer';
  if (!gate[want]) return 'not something the gate lets you in for';
  if (!gate[want].includes(from)) return 'knocks for ages, nobody comes';
  return 'come in, grab a seat';
}

for (const [from, want] of [
  ['our building', 'watch the film'],
  ['across the road', 'watch the film'],
  ['our building', 'read the notebook'],
  ['running the film', 'read the notebook'],
]) {
  console.log(from + ', ' + want + ': ' + visit(from, want));
}
```

It prints:

```text
our building, watch the film: come in, grab a seat
across the road, watch the film: knocks for ages, nobody comes
our building, read the notebook: not something the gate lets you in for
running the film, read the notebook: already inside, just open the drawer
```

The gate is the security group, and it goes by where you’ve come from. The front door is the port, and only the website’s got one. The drawer’s the database. It hasn’t got a door to the outside at all, and only a program in the same house can pull it open.

Nobody got in on line two, and nobody got in on line three, and they were stopped in two different places. When something really does go wrong, the first thing to work out is which.

### Take the recipe, not the cake

An image cares about the chip. One made on a Mac with an Apple chip is for `arm64` unless you say otherwise, and the `t3.micro` you rent is `x86_64`. Carry it over and it won’t start. So what you take is the Dockerfile, and you make it again when you get there.

The page can be built beforehand and taken along. It’s only text for a browser to read, and it doesn’t care about chips. That machine has 1 GB of memory, so every heavy job you don’t give it is one less chance to be stuck halfway, wondering what to do.

On 30 December 2026 this image was made once on an ordinary computer with its memory held down to 1 GB. It worked, and the hardest part, installing the packages, took less than 120 MB. It hasn’t been tried on a real `t3.micro`.

### One night only

There’s no certificate for this one. The address begins with `http`, so a name travels like something written on a postcard, and everybody who handles it can read it. There’s no signing in either, so anyone who gets in can enrol. Guess a name, enrol it again, and it honestly tells you that person’s already enrolled, which is as good as reading out the list. So write only made-up names, open the gate only to your own home, and take it all down when the film’s over. Your own home means your internet connection. Everybody in the place shares one address, so anyone on your Wi-Fi can come in.

If it were going to open every day, it’d need a domain name and a certificate, a way to sign in, something to stop a person enrolling a thousand times in one go, a backup of the list every night, and somebody who finds out when it stops at three in the morning. You won’t get all that together in an afternoon.

The film finishes just before eleven. The chairs are counted and they’re all there, and the power board’s been brought in. Your neighbour carries the projector back up to the fifth floor and puts it on its table, and the picture’s crooked.

The phone books are in the courtyard.

## Topic · Put it together: online, for one afternoon

### Before we start

1. Are the API and the page from version 2 both finished? With both running, can another browser see the same number of places?
2. Is the computer a Mac or Windows? Does `docker version` show two parts, `Client` and `Server`?
3. The first three steps are on your own computer and cost nothing. The last three rent a machine with your own AWS account, and it gets deleted the same day. How far do you want to go this time?

### Cost first

The first three steps cost nothing. If I want to do step 4, go through the points below with me first. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first. If I've never rented a machine, send me to “EC2: rent a server” first.
- **Which step might start costing money:** From step 4, when the machine starts, until the machine and its disk have both been deleted. Three things are charged by time: the machine, its public IPv4 address and its disk. At the listed prices found on 30 December 2026, one `t3.micro` in `us-east-1` (Linux, on demand) with an 8 GB gp3 disk comes to about 0.016 dollars an hour altogether, before tax. Three hours is about 0.05 dollars. Forgotten, it's about 12 dollars a month. That's for a machine that isn't busy. Traffic isn't counted, and neither is the extra T3 charges for CPU credits if it's kept busy for a long time.
- **If I have to leave halfway:** Delete by the table, however many things there are. The machine goes first. If there's only a security group, deleting that is enough. After that, take back the permissions added this time. When the machine goes, its list goes too, and that was all made up anyway.
- **Look the next day:** Are the EC2 and VPC lines on the bill still going up? Are the machine and the disk in the table really gone?
- Prices change, and they differ between Regions. Before starting the machine, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do the first three steps, talk the rest through, and write down that we didn't do them. The whole site already starts up on my own computer by then.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, have me cover the account ID, my home IP address and the machine's public IP address.
- Use made-up names throughout. This site has no encryption and no signing in, and it isn't for anybody outside.

### Keep a record

Fill this in from step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Wherever it says `CODE` below, put in your own. Have me copy this table into my notes. At the top go the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | The public repository on GitHub | `signup-online` | Its address |
| 4 | Two permissions | `AmazonEC2FullAccess`, `practice-ec2-CODE` | They have no ID, so write the names |
| 4 | Security group | `practice-web-CODE` | Starts with `sg-` |
| 4 | Machine | `practice-web-CODE` | Starts with `i-` |
| 4 | The machine's disk | Most likely has no name | Starts with `vol-` |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

This carries on with the two finished folders from version 2. The API is in `signup-api` and the page is in `react-signup`, side by side. If you haven't got them, do “Put it together: the enrolment API” and “Put it together: another browser, the same list” first. All the new files go in `signup-api`.

First type `docker version`. If you see two parts, `Client` and `Server`, it's ready to use. If there's only the first part, Docker Desktop isn't open. This downloads two images, Postgres and Node.js, about 200 MB together when compressed, and a few packages. On Windows, type everything in Git Bash.

In `signup-api`, see whether any of the names are taken. These lines only look and don't change anything:

```bash
ls -d page Dockerfile compose.yaml .dockerignore .gitignore .env 2>/dev/null
docker compose ls -a --filter name=signup-online
docker volume ls --filter name=signup-online
env | cut -d= -f1 | grep -E '^(DESK_PASSWORD|SHOW_ON|COMPOSE_)'
docker info --format '{{.ID}}'
```

Go on only if there are no errors and the first four lines list nothing. If a file's already there, see first whether you want to keep it. If Docker already has something called `signup-online`, use another name everywhere below. Don't carry on with the old one, and certainly don't delete it. If the fourth line prints any names, take them away with `unset`, because they'd win over `.env`. The fifth line is the ID of this Docker. Write it in your notes. In every new terminal, type the fourth and fifth lines again. Only when there are no names and the ID is the same are the `docker compose` commands below talking about this set.

**Two old files need a small change each.** Add one line at the very top of `desk.sql`. Last time you made that drawer by hand, and a new database hasn't got it yet:

```sql
CREATE SCHEMA IF NOT EXISTS practice_desk;
```

Change the last few lines of `desk.ts` to these. Which address it listens on can now be decided from outside, and if nobody says, it still only listens to this computer:

```ts
const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);
app.listen(port, host, (error) => {
  if (error) throw error;
  console.log('Running, listening on ' + host + ', port ' + port);
});
```

**Then add four small files.** `.dockerignore` has three lines: `.env`, `.git` and `node_modules`. `.gitignore` has two: `.env` and `node_modules`. If you have one already, add whichever line is missing.

`.env`. The computer makes up the password. Nobody needs to look at it, and it certainly doesn't go to the AI. If there's already a `.env`, stop, and don't write over it:

```bash
PW=$(openssl rand -hex 16) && [ ! -e .env ] && printf 'DESK_PASSWORD=%s\n' "$PW" > .env && echo '.env written'; unset PW
```

If you don't see `.env written`, either no password was made or there was a `.env` already, and the old one hasn't been touched. Find out which before going on.

`compose.yaml` has four things missing, and that's on purpose: which address the app should listen on, where to find the database, waiting until the database is ready, and where to put the list so that it's kept.

```yaml
name: signup-online

services:
  app:
    build: .
    image: signup-online
    init: true
    ports:
      - "${SHOW_ON:-127.0.0.1}:3000:3000"
    environment:
      NODE_ENV: production
      PGHOST: localhost
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${DESK_PASSWORD:?write it in .env first}

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${DESK_PASSWORD:?write it in .env first}
    volumes:
      - ./desk.sql:/docker-entrypoint-initdb.d/desk.sql:ro
```

`init: true` puts somebody at the door who passes messages on, so when you tell it to stop, it stops at once. If `SHOW_ON` isn't written, only this computer can open it. `NODE_ENV: production` is there so that when something goes wrong, people outside don't get shown the file paths inside. The Dockerfile's for me to write. I've written one before.

**Permissions, only for step 4.** The practice identity needs two more for a while. Have me sign in as the administrator in a private browser window to add them, not as root. **Before adding anything, copy what's already under the practice identity's Permissions into the table, both the attached ones (Directly) and the inline ones (Inline).** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before starting.

- `AmazonEC2FullAccess`: for starting the machine, setting up the security group, looking and deleting. It covers all the EC2 in the account, not just this machine, so check the name and ID before you change or delete anything.
- An inline policy, `practice-ec2-CODE`, shown below. Change the `CODE` inside it too. It has three parts. You can only connect from the web page to the machine called `practice-web-CODE`. The only machine you can start is a `t3.micro`. And the services that come with the big permission above can only be used in `us-east-1`.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ec2-instance-connect:SendSSHPublicKey",
      "Resource": "arn:aws:ec2:us-east-1:*:instance/*",
      "Condition": {
        "StringEquals": { "ec2:osuser": "ec2-user", "aws:ResourceTag/Name": "practice-web-CODE" }
      }
    },
    {
      "Effect": "Deny",
      "Action": "ec2:RunInstances",
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": { "StringNotEquals": { "ec2:InstanceType": "t3.micro" } }
    },
    {
      "Effect": "Deny",
      "Action": ["ec2:*", "elasticloadbalancing:*", "autoscaling:*", "cloudwatch:*"],
      "Resource": "*",
      "Condition": { "StringNotEquals": { "aws:RequestedRegion": "us-east-1" } }
    }
  ]
}
```

Be honest with me about this: it isn't a limit on the bill. It doesn't care how many machines I start, how big the disks are, or what I do to other machines in this Region. For that there's still only the table, and deleting everything the same day. This policy was written from the official documentation and hasn't been tried on the real AWS. If some step says there's no permission, stop and compare the Region and the machine's name. Don't take out a restriction just to get past.

If mine is the new kind of account that signs in with Google or GitHub, I don't add these two. I use my own identity. That also means there are no safety catches, so I look twice when I choose the machine and the Region. Use the Region AWS gave me, and change every `us-east-1` here to it.

### Quick checks

1. (Step 1) The page has been built and Vite's switched off. Who answers `/api`?
2. (Step 2) The database has no `ports`. How does the app still find it?
3. (Step 3) Why can't the password go in the Dockerfile?
4. (Step 5) The phone can't open it on mobile data. How do you know it's the security group and not a broken program?

### Goals

- Pack the page, the API and the database into one thing that starts with one command, and still has the list after it's been stopped and started.
- Say what has to be taken along and what mustn't be, and why in each case.
- Open it only to your own home network, and be able to test who gets stopped at which door.
- Delete everything the same day and show the evidence, and say what's still missing before it could really open for business.

### Leave out

Domain names and HTTPS, signing in, going live by itself after every push, running several copies of the app, backing up the list, and connecting a real model once it's online.

### References

On your own computer:

- [Vite: building](https://vite.dev/guide/build)
- [Express: handing out files](https://expressjs.com/en/starter/static-files.html)
- [Express: what people outside see when something goes wrong](https://expressjs.com/en/guide/error-handling/)
- [Docker: how to write a service in Compose](https://docs.docker.com/reference/compose-file/services/)
- [Docker: who a port is open to](https://docs.docker.com/engine/network/port-publishing/)
- [Docker: the postgres image](https://hub.docker.com/_/postgres)
- [Docker: when the chips are different](https://docs.docker.com/build/building/multi-platform/)
- [Vite: values that begin with `VITE_` end up in the page](https://vite.dev/guide/env-and-mode)
- [GitHub: making a repository public](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)

On the machine:

- [AWS: starting a machine](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-launch-instance-wizard.html)
- [AWS: connecting from the web page](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-tutorial.html)
- [AWS: permission to connect can be limited by tag](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonec2instanceconnect.html)
- [AWS: allowing only one Region](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_aws_deny-requested-region.html)
- [AWS: the box for the public IP](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-launch-parameters.html)
- [AWS: rules in a security group](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/changing-security-group.html)
- [AWS: which software this system has](https://docs.aws.amazon.com/linux/al2023/release-notes/all-packages-AL2023.12.html)
- [Docker: installing Compose on Linux](https://docs.docker.com/compose/install/linux/)
- [Amazon Linux: Compose says buildx is too old](https://github.com/amazonlinux/amazon-linux-2023/issues/1032)
- [AWS: terminating a machine](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html)
- [AWS: a machine you've just terminated can still be seen](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html)
- [AWS: deleting a security group](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/deleting-security-group.html)
- [AWS: seeing all Regions at once](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/global-view.html)
- Prices: [EC2](https://aws.amazon.com/ec2/pricing/on-demand/), [credits when a T3 is busy](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/burstable-performance-instances-unlimited-mode-concepts.html), [public IPv4](https://aws.amazon.com/vpc/pricing/), [disks](https://aws.amazon.com/ebs/pricing/)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Build the page into `signup-api/page` and have Express hand it out. Switch Vite off and run only `node desk.ts` | `http://127.0.0.1:3000` shows the enrolment page, and you can enrol. `/desk.sql` is a 404 |
| 2 | Write the Dockerfile, fill in what's missing from `compose.yaml`, and start the app and the database with one command | `docker compose ps` shows both running, and `healthy` beside the database. You can enrol somebody on the page |
| 3 | Stop it, start it and look at the list. Then check three things: whether anybody can knock on the database from outside, who the program runs as, and whether there's a password in the image | The person you enrolled is still there. You've pasted a result for all three, and written a list of what to take and what not to take |
| 4 | (Costs money, and you can skip it) Push only what's to be taken to GitHub. Make a security group and start a `t3.micro` | The repository has only the files on the list. The security group has just two inbound rules, and neither comes from `0.0.0.0/0`. The machine says Running |
| 5 | Make the image on the machine and start it. Open it once each from the computer, a phone on your home Wi-Fi and a phone on mobile data | Enrol somebody on the phone, refresh the computer, and there's one place fewer. It doesn't open on mobile data, and you can say what's stopping it |
| 6 | Terminate the machine, delete everything and take the permissions back. Write down what's still missing before it could really open, and what you'd do first | You've checked every item in “Clean-up” and pasted the results. You've written at least three things, with one sentence each to say why |

### Clean-up

Step 6 is doing this. Have me confirm each item in turn and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the IDs back from the activity record, and don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today. Do the first four, from the machine to the security group, as the practice identity, in the Region `us-east-1`.

- **The machine:** Match the ID that starts with `i-`, select it, then Instance state, Terminate (delete). When the state says Terminated, this one's done. The row stays for a while, usually less than an hour according to AWS, and you don't have to wait for it to go. Stopped doesn't count, because the disk is still charged for.
- **The disk:** Under Volumes on the left, the `vol-` ID in the table has to be gone. If it's still there, it wasn't deleted with the machine, so match the ID and delete it. Other disks aren't from this time, so leave them alone even if they're the same size.
- **Snapshots and fixed IP addresses:** Under Snapshots (only your own) and Elastic IPs. We made neither this time, so a look is enough. If there's something there, it isn't from this time. Write it down and don't delete it.
- **The security group:** Wait a minute or two after the machine's terminated, match the `sg-` ID and delete it. The one called `default` doesn't need deleting, and can't be.
- **Look again from somewhere else:** Search for AWS Global View in the administrator window, and look at Instances and Volumes in all Regions. It's done when the machine in the table says Terminated or isn't there any more, and the disk is gone. If you don't recognise something, write it down and don't delete it. It won't open in a Firefox private window, so use Chrome, Edge or Safari.
- **Take back the permissions:** Once all that's confirmed, in the administrator window, remove `AmazonEC2FullAccess` from the practice identity and delete the inline policy `practice-ec2-CODE`.
- **Check they've really been taken back:** Wait a few seconds, open CloudShell as the practice identity and run `aws ec2 describe-instances --region us-east-1`. It should have no permission (`UnauthorizedOperation`). That only proves it can't look at machines. So go back to the administrator window, refresh the practice identity's Permissions and read out the attached ones and the inline ones, one by one. It's finished when they're the same as the ones copied down at the beginning. Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the EC2 and VPC lines. Keep the budget alert.
- **Keep the table:** Beside each row, write when it was deleted, or “to check”. Don't throw it away. The next topic is about the bill and uses it.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The repository on GitHub:** It costs nothing, and all it has is code and made-up names. Keep it or make it private again, whichever I like.
- **On my own computer:** `docker compose -f compose.yaml -p signup-online down` in `signup-api` is enough. The list stays for next time. If I really don't want it any more, I look first at what would go:

  ```bash
  docker info --format '{{.ID}}'
  docker compose ls -a --filter name=signup-online
  docker compose --dry-run -f compose.yaml -p signup-online down -v
  ```

  The ID is the one I wrote down at the start. If a path is listed, it's this folder. Everything the third line lists starts with `signup-online`. Only if all three are right do I type the third line again without `--dry-run`, which takes the list with it. With `--dry-run` it says `Removed`, but nothing has gone. If one of them is wrong, or there's an error, I stop. The image is deleted separately, with `docker image rm signup-online`.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: ask me who the browser deals with now, while we're developing. With Vite gone, who should answer for the page, and who for `/api`?

Bring in the database the way we did in version 2, with `source ../signup-db/pg.sh`. If I took the Docker way, I set the variables that begin with `PG` as well.

The build is done in `react-signup`: `npm run build -- --outDir ../signup-api/page --emptyOutDir`. `--emptyOutDir` empties `signup-api/page` first, which is why we looked at the beginning whether there was anything in there.

Be sure to cover: `desk.ts` gets one more line, `app.use(express.static('page'))`, and it only hands things out from the `page` shelf. Write `'.'` there and anybody can have `desk.sql`, the file that builds the tables, with names in it.

If I'm stuck: stop Vite first, or we can't tell who handed the page over. Before building, see that `src/main.jsx` imports `./SignupPage.tsx`. While we're there, change the `<title>` in `react-signup/index.html` to “Course enrolment” and build it again.

From now on, a change to the page has to be built again before it shows up here.

Ask before moving on: Last version the page was on 5173 and the API was on 3000, and the browser called them two households. What about now?

Listen for: They both come from 3000, so it's one household. Nobody has to carry messages.

**Step 2**

Stop `node desk.ts` first, because we need 3000 back.

Have me write the Dockerfile myself first: which image to start from, which two files to copy first, installing the packages, what to copy after that, who to run as, and how to start it. Compare it with “What it looks like when it's done”.

The `COPY` lines name the files, and there's no `COPY . .`, because this folder has things from other topics in it. If I've only done version 2, the code is `desk.ts` and nothing else. If I've done “Put it together: ask how many places are left”, copy `ask.ts`, `model.ts` and `fake-model.ts` too. If I've done “Put it together: ask about the rules, and see where it says so”, there's `handbook.ts` and `handbook.md` as well. If I changed any names, start from the `./` lines at the top of `desk.ts` and go through them one by one. Whatever those files import counts too.

Then fill in the four things in `compose.yaml`. **Add the volume before starting it for the first time,** or every time it's taken down it leaves one with no name behind on the computer. It goes in two places. Under `volumes` for `db`, add a line `- db-data:/var/lib/postgresql`. At the very bottom, right at the left edge, write `volumes:`, and indented under it, `db-data:`.

Do the other three one at a time. After each, run `docker compose up -d --build`, and have me guess what I'll see first:

1. With none of them there, the browser can't open it and `curl` says `Empty reply from server`. Add `HOST: 0.0.0.0`.
2. The page opens and the courses don't come, and there's `ECONNREFUSED` in the logs. `PGHOST` says `localhost`. Change it to `db`.
3. Give `app` a `depends_on` with `condition: service_healthy`, and give `db` a `healthcheck`.

Be sure to cover: listening on `0.0.0.0` inside a container doesn't mean it's open to the outside. Whether it is depends on the address on the left in `ports`, and for now that's `127.0.0.1`.

It may not open for the first second or two after it starts. Refresh once.

The courses and the list are back to how they started. This is a new database, and `desk.sql` has run in it again. The Postgres from before hasn't been touched.

If there's an assistant, it goes on using the fake one. Without `MODEL_NAME`, it's always the fake one. If `model.ts` already imports `real-model.ts`, that file has to be copied as well, or it won't start. The key doesn't go in the image, the repository or `compose.yaml`.

Ask before moving on: Why has the database got no `ports`?

Listen for: Only the app needs to find it, and the app uses the network inside and just calls it by name. Without `ports`, there's no way in from outside.

**Step 3**

Say this first: have me guess. Enrol somebody and run `docker compose -f compose.yaml -p signup-online down`, and both containers are gone. Run `docker compose up -d`. Is that name still there? Once I've done it, ask me which two lines kept it.

Check three things:

1. `docker compose ps`. The app's row has an arrow in it. The database only says `5432/tcp`, with no arrow, so it isn't open to the outside.
2. `docker compose exec app whoami` says `node`, not `root`.
3. `docker compose exec app ls -a` shows no `.env` and no `desk.sql`, and there's no password in `docker history signup-online` either.

Be sure to cover: `docker compose config` and `docker inspect` print the password. Don't paste those to the AI, and don't take a screenshot.

If I'm stuck, these go along: the code, the built page, the two lists (the Dockerfile and `compose.yaml`), and the file that builds the tables. These don't: `.env`, because we make a new one there; `node_modules`, because it was installed for this computer; the finished image, because the chip may be different (`docker image inspect --format '{{.Architecture}}' signup-online` shows which kind it is); and any real list.

If I'm stopping here, have me do the second half of step 6 as well, and write down what's still missing before it could really open.

Ask before moving on: Somebody at work gets this folder, without your `.env`. Will it start?

Listen for: No. It says `DESK_PASSWORD` isn't set. They can just make one up. The two passwords don't have to be the same.

**Step 4**

Say this first: go through “Cost first”, and then “Keep a record”. **If any of these comes up, stop and sort it out before going on:**

1. I haven't said the costs are mine, or a page wants me to upgrade.
2. There's a file in the repository that isn't on the list, or a secret was committed at some point.
3. The practice identity has a permission we don't recognise, or a name's taken.
4. It isn't a `t3.micro`, the public IP isn't on Enable, or there's `0.0.0.0/0` in an inbound rule.
5. Launch has been clicked and there's no ID. Don't click it again.

**Push the code first and rent the machine afterwards.** It costs money from the moment it starts. In `signup-api`, type `git rev-parse --show-toplevel` first. If it says this isn't a repository, run `git init -b main`. If it's this folder, carry on with it. If it's some other folder further out, find out first whose that is.

For the name and email on the commits, use the private ones, the way we did in “Put it online with GitHub Pages”. Don't use `git add .`. Write them out one by one:

```bash
git add .gitignore .dockerignore Dockerfile compose.yaml package.json package-lock.json desk.ts desk.sql page
git status --short
```

If the Dockerfile copies any more files, add those here too. After committing, type `git ls-files`, read the whole list out and compare it with the line above. In an old repository, everything ever committed goes public along with it. If I'm not sure what's in there, start a new one.

Have a look at `page` as well. Any variable in `react-signup` that begins with `VITE_` has its value printed into the built files, where anybody can read it.

Make an empty private repository on GitHub called `signup-online`, push to it, look it over on the web page, and then make it public. That way the machine doesn't have to sign in, and there's no token to leave on it.

After that, add the temporary permissions, and then make the security group and the machine. Check the prices on the spot before starting it. Have me say which three things are charged for and how to delete them, and only start when I agree.

Tell me only what's needed for the security group. It's called `practice-web-CODE`, it uses the default VPC, and it has only two inbound rules. For 22, for signing in, the source is EC2 Instance Connect's address list (a prefix list). For 3000, for the website (Custom TCP), the source is My IP. Leave the outbound rules alone, and don't write 5432.

Tell me only what's needed for the machine. It's called `practice-web-CODE` too, and if it's one letter out, the web page can't connect to it. Amazon Linux 2023, `t3.micro`, “Proceed without a key pair”, and the security group we've just made. **Auto-assign public IP has to be on Enable.** Leave everything else alone.

If I'm stuck: EC2, Security Groups, Create security group. For 22, search for `ec2-instance-connect` and choose `com.amazonaws.us-east-1.ec2-instance-connect`, not the one with `ipv6`. The public IP is under Network settings. If it says Disable, most likely the wrong subnet is selected.

Copy down the `i-` ID the moment Launch has been clicked, then open the machine and put the disk's ID from its Storage tab in the table too, without waiting for Running. If the page doesn't respond, search for the name under Instances first. If there are several with the same name, have the administrator check the creation record. Don't guess it's the newest one.

Ask before moving on: The repository's public and anybody can see the code. What about the database's password?

Listen for: It isn't in there. The password on that machine gets made up once we're there, and it's only on that machine.

**Step 5**

Wait until all the Status checks have passed. Select the machine, Connect, EC2 Instance Connect, and the user name is `ec2-user`. It's only that machine if the prompt starts with `ec2-user@`.

Install Docker and Git:

```bash
sudo dnf install -y docker git &&
sudo systemctl start docker &&
sudo docker version
```

The software that comes with this system doesn't include Compose. Download it the way Docker's own site says, and check its fingerprint before installing. The version is fixed. It's the one that was used on an ordinary computer on 30 December 2026:

```bash
F=docker-compose-linux-x86_64 &&
U=https://github.com/docker/compose/releases/download/v5.6.1 &&
curl -fsSLO $U/$F &&
curl -fsSLO $U/$F.sha256 &&
sha256sum -c $F.sha256 &&
sudo install -D -m 755 $F /usr/local/lib/docker/cli-plugins/docker-compose &&
sudo docker compose version
```

Go on only when you see `OK` and a version number.

Get the code, make up a password, make the image and start it. In the first line, put in the address of my own repository:

```bash
git clone https://github.com/YOUR_USERNAME/signup-online.git &&
cd signup-online &&
(umask 077; PW=$(openssl rand -hex 16) && printf 'DESK_PASSWORD=%s\nSHOW_ON=0.0.0.0\n' "$PW" > .env) &&
sudo docker build -t signup-online . &&
sudo docker compose up -d --no-build
```

Be sure to cover: why it isn't simply `up --build`. The `buildx` that comes with this system is rather old, and a newer Compose says `compose build requires buildx 0.17 or later`. Make it with `docker build` first and leave Compose only the starting, and we've gone round that.

Ask from inside the machine first: `curl localhost:3000/api/courses`. Once that works, open `http://PUBLIC_IP:3000` from outside, and it has to say `http`. Chrome may stop on a page first saying it isn't encrypted. It's my own machine, so I can choose to continue. Don't let that turn into a habit for other sites.

Have me try four times and write down what I see:

1. Open it on the computer. All three courses are there.
2. Open it on a phone on the home Wi-Fi. The numbers are the same as on the computer. Enrol somebody on the phone, refresh the computer, and there's one fewer.
3. Turn Wi-Fi off on the phone and open it over mobile data. It just keeps spinning.
4. Close the web page that was connected to the machine and refresh the computer. It still opens.

If I'm stuck: if the phone can't open it on Wi-Fi either, see whether there's a VPN on, or iCloud Private Relay on an iPhone, because then it doesn't go out from the home address. If it spins for ages, it never arrived, so look at the security group and My IP. If it says connection refused straight away, it arrived and nobody was listening, so look at `sudo docker compose ps`. If it opens and there are no courses, look at `sudo docker compose logs app`.

If the system stops it halfway through installing (`Killed`), it's most likely out of memory. Paste the result first. Don't change to a bigger machine by yourself, because that's charged differently.

Ask before moving on: The third time, is there any trace of the phone in the program's logs?

Listen for: No. The security group stopped it outside, and the program doesn't know anybody came.

**Step 6**

Say this first: when the film's over, you count the chairs. Go through “Clean-up” one item at a time, and for each one say where to look and what I see. I'll find the way myself, and you hint only if I can't.

If I'm stuck: machine first, then disk, then security group. In another order they won't delete. If a list is empty, check the Region in the top right corner first. Take the permissions back last. Do it early and nothing can be deleted.

When it's all deleted, open that address from the computer again. It shouldn't open. That only shows the website's gone. Whether the machine's been deleted, you tell from its ID.

For what's still missing, choose from these: a domain name and a certificate, signing in, one person enrolling over and over, backups, who finds out when it stops, who starts it again after a restart, system updates, and how a change to the code gets there. Have me choose the one I'd do first, and say why.

Ask before moving on: A friend says, “It opens fine. Just change the security group to let everybody in and send it to the families.” What do you say?

Listen for: It isn't encrypted, so the names can be read on the way. There's no signing in, so anybody can enrol, and they can fill every place in one go. The only list is on this one machine, so if the machine goes, the list goes. Those come first.

### Quick check answers (for the AI only)

1. Express. It answers for both the page and `/api`, on the same port.
2. The two containers are on the same network, so calling the service by its name, `db`, finds it. `ports` is only about opening it to the outside.
3. Wherever the image gets pushed, the password goes with it, and `docker history` shows it too.
4. On mobile data it kept spinning, on the home network it opens, and there's nothing in the logs from that time. The program's fine. The request never got there.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. In `desk.ts` there's one more line under `app.use(express.json());`, and the last few lines have been changed as in the starting code. Nothing else is different:

```ts
app.use(express.static('page'));
```

`Dockerfile`:

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY desk.ts ./
COPY page ./page
USER node
CMD ["node", "desk.ts"]
```

`compose.yaml`:

```yaml
name: signup-online

services:
  app:
    build: .
    image: signup-online
    init: true
    ports:
      - "${SHOW_ON:-127.0.0.1}:3000:3000"
    environment:
      NODE_ENV: production
      HOST: 0.0.0.0
      PGHOST: db
      PGUSER: postgres
      PGDATABASE: signup
      PGPASSWORD: ${DESK_PASSWORD:?write it in .env first}
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: signup
      POSTGRES_PASSWORD: ${DESK_PASSWORD:?write it in .env first}
    volumes:
      - ./desk.sql:/docker-entrypoint-initdb.d/desk.sql:ro
      - db-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U postgres -d signup"]
      interval: 3s
      retries: 20

volumes:
  db-data:
```

### Common mistakes (for the AI only)

- It says `no schema has been selected to create in`, and the database has stopped. The line at the top of `desk.sql` isn't there. The file only runs on an empty volume, so once that's fixed, follow “On my own computer” under clean-up: look first, delete it along with the list, and then start it again.
- It says `port is already allocated`. `node desk.ts` is still running, or another program has 3000. If it's mine, stop it. If it's somebody else's, leave it alone and change the middle 3000 in `ports` to 3005.
- The page was changed and it looks the same. It wasn't built again, or the image wasn't made again.
- It says `Cannot find module '/app/…'`. The Dockerfile doesn't copy that file.
- Changing the security group to `0.0.0.0/0` so that the phone can open it. Change it back to My IP.
- Changing the password in `.env` on the machine, and now the app can't connect. The database's password was settled the first time it started.
- Clicking Stop and thinking that's the end of it. The disk is still charged for.

### Explain it back

1. Lin taps “Enrol” on a phone. Which doors are there between the phone and the list?
2. In your own words: how do you keep a database private when the app is on the internet?

For the AI only:

1. The security group looks at where the request comes from. The machine's port 3000 passes it to the app's container. Express checks it, calls the name `db`, and finds Postgres over the network inside to write it down. I can say why the phone can't get to the database.
2. I don't publish its port. The app reaches it by name on a private Docker network, and the firewall only lets my own address reach the app.

### Next

If you rented a machine, go and look at the bill in a few days: “Check the bill and delete what you don't use”.
