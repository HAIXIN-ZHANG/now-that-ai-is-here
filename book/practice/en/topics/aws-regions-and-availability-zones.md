---
name: Regions and Availability Zones
line: Even the cloud has to stand on some ground. You choose which.
need: Can run commands in a terminal. No AWS account needed
time: 35 min
out: A choice of Region you can give reasons for, and a drawing of what’s left when one building fails
checked: 2026-12-30
---
## Explanation

You’re on a video call with a friend overseas. You both start talking at once, you both stop, you both say “No, you go”, and then you both go.

The connection’s fine, and so is the picture. But the sound has to travel more than ten thousand kilometres. When you hear your friend stop, they stopped half a sentence ago, and by now they’ve started again.

A program asking something of a faraway machine has the same trouble. It just never says “No, you go”. It waits.

### Even light has to walk there

Machines in the cloud sit in real buildings, and the buildings are in real places. AWS divides them up by place and calls each one a **Region**. On 30 December 2026, [the official page](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/) counted 40 of them.

Light in a fibre covers about two hundred thousand kilometres a second. That sounds quick. Work it out for somebody in Melbourne:

```js
const kmPerMs = 200; // light in fibre covers about this much in a millisecond
const places = { Sydney: 700, Tokyo: 8200, Virginia: 16300 };

for (const [name, km] of Object.entries(places)) {
  const once = Math.round((km * 2) / kmPerMs);
  console.log(`${name}: one round trip takes at least ${once} ms, eight take ${once * 8} ms`);
}
```

It prints:

```text
Sydney: one round trip takes at least 7 ms, eight take 56 ms
Tokyo: one round trip takes at least 82 ms, eight take 656 ms
Virginia: one round trip takes at least 163 ms, eight take 1304 ms
```

That’s in a straight line on the map. Cables under the sea go the long way round, so the real thing can only be slower. However good a machine you buy, this part doesn’t get any shorter.

Eight round trips may sound like a lot, and it’s quite ordinary. First connect, then agree on the encryption, then fetch the page. The page has to ask for some data, and only when that’s back does it know what to ask for next. Each step waits for the one before, and so the waiting multiplies.

### Close is only one of the questions

If distance were all, you’d choose the nearest and be done. Often the nearest one won’t do.

- **Is the data allowed to go there?** A contract with a school, a hospital or a company may say where the data has to stay. There’s no bargaining over this one. Ask about it before you look at anything else.
- **Does it have what you need?** New services and new models often open in a few big Regions first. If the one you want isn’t there, being close doesn’t help.
- **How much dearer is it?** The same machine has a different price in different places, sometimes by twenty or thirty per cent.

The order matters too. The first two ask whether you can. Only the last asks whether you’d like to. People who start with the prices often find, when they’ve finished adding up, that they weren’t allowed to go there.

Think before you put things down. A bucket, a database or a machine stays in the Region where it was made. Changing later means packing up and moving.

### One city, several buildings

Choosing the Region isn’t quite the end of it. A building can lose its power, or flood, or have somebody with a digger go through a cable outside.

So each Region has at least three separate sites, called **Availability Zones**, or AZs for short. They have their own power and their own network, and they’re kilometres apart but all within a hundred kilometres of each other. That’s far enough that one fire doesn’t reach two of them, and close enough that you’d hardly notice data crossing from one to another.

Start a machine and it lives in one of them, along with its disk. If something happens there, it doesn’t get up and walk next door.

| How you set it up | Zone A loses its power | What it adds to the cost |
|---|---|---|
| The machine and the database are both in A | Everything stops until it’s fixed | Nothing |
| One machine each in A and B, the database only in A | The page still opens, and fails as soon as it asks for data | One more machine, plus something to share out the visitors |
| Machines and databases in both A and B | A hiccup, then it carries on | About double |

The middle row is the one people fool themselves with. The drawing shows two machines and looks very solid. Both of them are leaning on the same database.

If a small site can be down for two hours with a note saying sorry, then one zone will do to begin with. Look after the backups, and the money you save is real.

### “Where’s my stuff?”

Some things belong to a building, some to a city, and of some there’s only one in the whole world.

| Belongs to | For example | When you can’t find it |
|---|---|---|
| A zone | A machine and its disk | The disk’s in A, and it can’t be attached to a machine in B |
| A Region | Buckets, security groups, functions | Look at the top right corner. Is it showing another place? |
| The world | Users and roles in IAM, CloudFront | They’re the same from any Region |

The console mostly shows you one Region at a time, and it doesn’t mention that you have things elsewhere. If the list’s empty, don’t celebrate and don’t panic. Look at the top right corner.

For the program, the cure is simple as well. If it can ask for everything at once, don’t let it ask eight times.

## Topic · Regions and Availability Zones

### Before we start

1. Which city are you in? Is a VPN on at the moment?
2. Have you used a cloud service before? Has something ever “disappeared”, and then it turned out you had the wrong Region?

This topic needs no AWS account, turns nothing on and costs nothing.

### Starting code

No folder needed. Run this in a terminal. All it does is connect to a public address in two Regions. It doesn't sign in, and it leaves nothing behind:

```bash
for region in us-east-1 ap-southeast-2; do
  curl -s -o /dev/null -w "$region looked up in %{time_namelookup} s, connected at %{time_connect} s\n" "https://dynamodb.$region.amazonaws.com"
done
```

`us-east-1` is in northern Virginia in the United States, and `ap-southeast-2` is in Sydney.

### Quick checks

1. (Step 2) If all the users are in Sydney, why might you still choose a Region in the United States?
2. (Step 3) Two servers in the same zone. Does that count as having a spare?
3. (Step 4) You started a machine yesterday, and today it isn't in the console. Where do you look first?

### Goals

- Choose a Region for a small product, and say why and what you gave up.
- Explain what's still there and what isn't when one zone fails.
- Tell whether something belongs to a Region or a zone, or is one for the whole world.

### Leave out

Running in several Regions at once, disaster recovery, and each country's laws on data.

### References

AWS, the Regions there are: <https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html>

AWS, Availability Zones: <https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-availability-zones.html>

AWS, zone IDs: <https://docs.aws.amazon.com/global-infrastructure/latest/regions/az-ids.html>

AWS, how to choose a Region: <https://aws.amazon.com/blogs/architecture/what-to-consider-when-selecting-a-region-for-your-workloads/>

AWS, EC2 prices in each Region: <https://aws.amazon.com/ec2/pricing/on-demand/>

AWS, which services are global: <https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/global-services.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Measure from home how far away two Regions are | You've run the same command three times, worked out how long each Region takes to connect, and can say where the difference comes from |
| 2 | Choose a Region for a weekend school in Sydney that teaches English, maths and coding | You've compared all four: distance to the users, where the data may go, whether the services are there, and price. It's three or four sentences, with reasons and with what you gave up |
| 3 | Draw which zones the servers and the database are in, then cross one out | The drawing shows what's left after crossing it out, and you can say what you paid extra for that |
| 4 | Sort six things into groups, then say where to look first when something “disappears” | All six are in the right group, and you can say why |

### Tutor notes and answer key (for the AI only)

**Step 1**

The cloud isn't floating anywhere. It's somebody else's building, and halfway round the world takes time on any connection. A Region is a group of data centres in one place, such as Sydney or northern Virginia. Most things exist only in the Region where they were made. Hints in order: the “connected at” figure includes the “looked up” time before it, so subtract that. The first run is often slow, so go by the next two. With a VPN on, you're measuring from the other end of the VPN. Don't turn it off for this, just make a note, and certainly leave a company one alone.

If the command fails or nothing comes back, a company network is probably blocking it. Try another network. If that doesn't work either, use the figures in the answer below and say that they weren't measured by me.

Ask before moving on: If opening a page takes ten round trips, how much slower is the faraway Region?

Listen for: About ten times the difference. In one measurement from Australia while this was being written, Sydney took about 0.05 seconds and the eastern United States about 0.26, so ten round trips come to about two seconds more. Every network's different, so go by what I measured.

**Step 2**

There's no single right answer to choosing a Region, only one you can explain and one you can't. The school's in Sydney and so is everyone who enrols. It stores names, phone numbers and enrolments, it has one small back end and one database, and money's tight. All four need a look. Close to the users means pages open quickly. Whether the data can leave the country depends on the law, the contracts and the organisation's rules, and if I'm not sure I should ask, not guess. Not every service or AI model is in every Region. The same machine has different prices in different Regions.

Hints in order: write down first which one can't be given up. Open the EC2 price page in the references, switch between Regions, and see how much `t3.micro` differs per hour. Write it as three sentences: what I chose, because of what, and what I gave up.

Ask before moving on: If the data of people who enrol mustn't leave Australia, and the United States is twenty per cent cheaper, do you still choose it?

Listen for: No. That one can't be given up, so cheaper doesn't help. Sydney's a reasonable answer. It's close and the data stays in the country. The price is a bit higher, and a few new services may arrive late. The listed price found on 30 December 2026 for a `t3.micro` was about 0.0104 dollars an hour in the eastern United States and about 0.0132 in Sydney. Have me look it up again now.

Most of the later practice uses `us-east-1`, because it's cheap and has nearly everything, and all we put there is made-up data. Tell me plainly that choosing for practice isn't the same as choosing for a real product.

**Step 3**

Buildings lose their power, so a Region has several separate ones. An Availability Zone is one of those, and each Region has at least three. A server and its disk are in one zone only. Hints in order: draw a big box for the Region and two small boxes inside for zones. Put in two servers, one on each side. For the database, one side has the main one and the other has a standby that follows it. Between the users and the two servers there has to be something that shares out the requests, called a load balancer. Cross out one box, then walk through from the user and see whether you can still get there.

Tell me only what's needed. I can draw on paper or in text, and where things go is up to me. When it's done I'll take a photo or describe it.

Ask before moving on: Does this school need to start out like this?

Listen for: Not necessarily. The servers and the database cost about double. There's a load balancer in front as well, which may cost more a month than a small machine, and data going between zones is charged separately. If an hour's stop does little harm, start in one zone, but do have backups. If I can say when I'd add the rest, that's very good.

**Step 4**

Some things belong to a building, some to a city, and of some there's one in the whole world. The six things are an EC2 server, its disk (EBS), an S3 bucket, an IAM user, a CloudFront distribution, and a security group in Sydney. Sort them into three groups: belongs to a zone, belongs to a Region, one for the world.

A name like `us-east-1a` may mean a different building in two accounts opened a while ago. To compare with somebody else, use the zone's ID, such as `use1-az1`. Accounts opened since November 2025 all use the same names, and an older tutorial may still say every account is different.

Hints in order: ask first whether it's a machine you could walk up to. Open “which services are global” in the references and look for IAM and CloudFront. An S3 bucket's name can't be the same as anybody else's, but the bucket itself has to be put in a Region.

Ask before moving on: There's an amount on the bill you don't recognise, and nothing in the Region you're in. How do you find it?

Listen for: Switch Regions and look at them one by one, or use the page that shows all Regions at once (AWS Global View). EC2 and its disk belong to a zone. The bucket and the security group belong to a Region. IAM and CloudFront are one for the world.

### Quick check answers (for the AI only)

1. It's a bit cheaper, or the service I need is only there. And the data's allowed to go.
2. If one machine breaks, yes. If the whole zone has a problem they both go, so no.
3. The Region in the top right corner.

### Common mistakes (for the AI only)

- Treating a Region and a zone as the same thing.
- Comparing only prices, and forgetting to ask whether the data's allowed to go there.
- Thinking two zones are the same as a backup. Delete the wrong data and it's gone from both.

### Explain it back

In an interview they ask “Which Region is your app in, and why?” What do you say? Then explain the difference between a Region and an Availability Zone to somebody who's never heard of either.

For the AI only: Start with where the users are and where the data may go, then the services and the price, and finish with what I gave up. A Region is a place, such as Sydney. Each Region has at least three separate Availability Zones, so one can fail while the others keep running.

### Next

IAM: who can do what
