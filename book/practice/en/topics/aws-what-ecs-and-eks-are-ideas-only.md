---
name: ECS and EKS: just the idea
line: Two ways to look after a crowd of containers. One is AWS’s own, the other is known everywhere.
need: Know roughly what a container is. If you don’t, step 1 explains it
time: 30 min, no account and no cost
out: A drawing from image to running, and a few sentences on which one a team should choose
checked: 2026-12-30
---
## Explanation

At the school fete, Val runs the tea table. She’s been told to keep six clean cups on the tray. One gets dropped, and she doesn’t ask who did it or reach for the glue. She puts out another. There are six.

She doesn’t watch every cup all afternoon either. She has the number she’s been given and the number on the tray. When they differ, she does something about it.

The programs that look after containers have the same two numbers in their heads, and not a lot else.

### The number you want, the number you have

A **container** is one running copy of a packed-up program, and you can have many copies running at once. You can look after one by yourself. Say there are five, spread over three machines, and one dies in the middle of the night. Who starts it again?

Give the job to a program that never stops counting. Written down, it’s surprisingly short:

```js
let wanted = 3;
let running = [];
let next = 1;

function count() {
  const diff = wanted - running.length;
  for (let i = 0; i < diff; i += 1) running.push(`container${next++}`);
  if (diff < 0) running = running.slice(-diff);
  console.log(`want ${wanted}, have: ${running.join(" ")}`);
}

count();
running = running.filter((name) => name !== "container2"); // it died and told nobody
count();
wanted = 1; // quiet at night
count();
```

It prints:

```text
want 3, have: container1 container2 container3
want 3, have: container1 container3 container4
want 1, have: container4
```

It doesn’t care how number 2 went, and it made no attempt to save it. It added a new number 4. So don’t keep anything precious in a container, because it can be swapped for another at any time.

The real ones do a great deal more, of course. They look for a machine with enough room, wait until a new copy’s ready before stopping an old one, share out the visitors and collect the logs. Underneath it’s still the same round. Count, then make up the difference. The name for this work is container orchestration.

### ECS: AWS’s own Val

ECS is the one AWS made. It uses a few words of its own, and they’re easy to keep hold of if you stand them next to the tea table.

| ECS calls it | What it is | At the fete |
|---|---|---|
| Task definition | A sheet that says which image, how much memory, which port | The note that says “white cup, saucer, spoon” |
| Task | One running copy, made from that sheet | One cup on the tray |
| Service | Remembers how many are wanted and makes up the number | Val |
| Cluster | The place that groups them together | The tea table |

Once you know who’s counting, there’s a common mistake you won’t make. Somebody wants to save money, so they stop the tasks one at a time, and when they look again the tray’s full. Val’s very conscientious. If you want it to stop, tell Val. Change the number wanted to 0, or delete the service.

### EKS: the one that’s known everywhere

Kubernetes counts cups too, but it doesn’t belong to any one cloud. Anybody can install it, and it’s much the same wherever you go. It has more words of its own and can do more, and just keeping it in good health is quite some work. EKS is AWS looking after its control centre for you.

There’s a fee for that. At [the official price](https://aws.amazon.com/eks/pricing/) on 30 December 2026, a cluster is 0.10 dollars an hour, or about 73 dollars a month, even with nothing at all running in it. If the version of Kubernetes is too old and has gone past its normal support, it becomes 0.60 dollars an hour, about 438 a month. Forgetting to upgrade has a price as well.

ECS doesn’t have this fee. You pay only for the place the containers run.

### Where they run is another question

You’ll often hear Fargate compared with ECS as if you had to choose. They don’t do the same job. ECS and EKS look after how many. The containers still have to run on some machine, and there are two ways to get one. Rent it yourself from EC2, or use Fargate, where you say how much processor and memory you want and never see the machine.

So “ECS with Fargate” is a whole sentence. “We use Fargate” stops halfway.

### Which one to ask

- **One back end, a few hundred people a day.** Perhaps neither. One machine, or a few functions, will do.
- **Several back ends, all on AWS, three or four people looking after them.** ECS is less trouble.
- **Somebody at the company already knows Kubernetes, and there are systems on more than one cloud.** EKS, since the same way of working goes everywhere.

There’s another very common reason, which is that it’s in the job ads and you’d like to learn it. That’s a perfectly good reason. Learn it on something of your own, and leave the three-person project out of it.

Late in the afternoon, by the way, Val counted seven. She hadn’t put it there, and nobody ever worked out whose cup it was.

## Topic · ECS and EKS: just the idea

### Before we start

1. Have you heard of a container and an image? Can you say what they are in a sentence?
2. Is this for an interview, or have you come across it at work? Which side do you want to practise more?
3. Have you seen Kubernetes in a job ad? What did you take it to mean?

### Starting code

No code, and no need to sign in to AWS. Pen and paper or an empty document is enough. We don't turn anything on here: **an EKS cluster is charged by the hour from the moment it's made, even with nothing running in it.** The listed price found on 30 December 2026 is 0.10 dollars an hour, about 73 dollars a month, and the machines are extra.

We use one example all the way through. The weekend school's enrolment back end has been packed into an image. It normally needs two copies running, and five when enrolments open at the weekend.

### Quick checks

1. (Step 2) In ECS, how do a task definition and a task go together?
2. (Step 3) Is Fargate a third choice beside ECS and EKS?
3. (Step 4) A team of three with one back end, all on AWS. Which one?

### Goals

- Say why something's needed to look after containers.
- Match up a few words in ECS and Kubernetes.
- Recommend ECS or EKS to a team, and say what it costs them.

### Leave out

Kubernetes commands and configuration files, making a cluster, really deploying anything. Deploying is the next topic.

### References

AWS, what ECS is: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html>

AWS, task definitions: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definitions.html>

AWS, ECS services: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs_services.html>

AWS, what EKS is: <https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html>

AWS, a few ideas in Kubernetes: <https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-concepts.html>

AWS, choosing between the container services: <https://docs.aws.amazon.com/decision-guides/latest/decision-guides/choosing-aws-container-service.html>

AWS, EKS prices: <https://aws.amazon.com/eks/pricing/>

AWS, ECS prices: <https://aws.amazon.com/ecs/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | List the extra work there is when one container becomes five | You've named at least four things, and one is “who starts it again when it breaks” |
| 2 | Draw ECS from image to running | The image, task definition, task, service and cluster are all there, with the arrows the right way round |
| 3 | Match the words in ECS with the ones in Kubernetes, then sort out who's in charge and where it runs | You can match three pairs, and say that Fargate is a place to run |
| 4 | Choose for two teams, and work out what an EKS cluster costs a month before anything else | You have reasons for both, and get about 73 dollars |

### Tutor notes and answer key (for the AI only)

**Step 1**

An image is a packed box with the code, the packages it needs and how to start it. A container is one that's been opened and is running. One box can be opened many times at once. Have me think: at two in the morning, one of the five breaks. Who knows? Who starts it again?

Tell me only what's needed: list the things somebody has to do to look after five containers. Hints in order: think about starting them. Which machine does each go on? What happens when one breaks? How do you change to a new version without stopping the site?

Ask before moving on: If people did all this by hand, which job would wear them out first?

Listen for: Choosing a machine for each. Keeping the number up. Starting broken ones again. Sharing out requests. Changing versions without stopping. More when it's busy, fewer when it's quiet. Collecting logs. Doing this for people is called orchestration, and both ECS and EKS do it.

**Step 2**

Meet five words first, then join them up. A task definition is a sheet: which image, how much CPU and memory, which port. What's running from that sheet is a task. A service is in charge of always keeping a certain number. A cluster is the place that groups them together. Tell me only what's needed: draw it with the weekend school's example, and mark where “normally two” is written.

Hints in order: sort out which ones are written down and which are running. Whose job is “keep two”? Where's the image kept? On AWS that's called ECR.

Ask before moving on: Somebody stops one task by hand. What happens next?

Listen for: The service sees there's only one and starts another from the task definition. To really stop it, change the number the service wants, or delete the service. That's also why money keeps going out when somebody forgets to delete the service after practising.

**Step 3**

Kubernetes is a way of working everybody shares, and it isn't AWS's. EKS is AWS running and minding its control centre for me. Tell me only what's needed: write these Kubernetes words next to the ECS drawing: Pod, Deployment, cluster. They're only roughly the same, not exactly, and knowing roughly what goes with what is enough. Watch out for one name. Kubernetes has a Service too. That gives a group of Pods one fixed way to be found, and doesn't keep the number up.

Hints in order: what does Kubernetes call the smallest thing that's running? Which one's like “always keep this many”? Then ask one more: both of these are about who's in charge, so what machine do the containers really run on?

Ask before moving on: A colleague says “We use Fargate, not ECS.” What's wrong with that?

Listen for: A task is roughly a Pod. A service that keeps the number up is roughly a Deployment. Both have a cluster. Fargate is a place to run: you don't rent machines yourself, and you pay for the CPU and memory you ask for. ECS and EKS are who's in charge, and either can put containers on Fargate or on EC2.

**Step 4**

Neither one is more advanced. One of them suits you better. Have me choose for two teams: three people, one back end, all on AWS, and nobody's used Kubernetes. Eighty people, more than twenty services, some on other clouds, with somebody already looking after Kubernetes full time. Hints in order: who'll learn it, and who'll fix it? Might it have to move somewhere else? With nothing running, what does each cost?

ECS itself has no extra charge, and you pay for the machines the containers run on. EKS takes 0.10 dollars an hour for each cluster first. Prices change, so open the official price pages and check again.

Ask before moving on: The company's ad says Kubernetes, and you've only done ECS. What do you say in the interview?

Listen for: ECS for the first. There's less to it, and no cluster to feed. EKS for the second. Somebody already knows it, and the same way of working covers several places. 0.10 times 730 is about 73 dollars a month, with the machines extra, and more if the version's too old. In the interview, say honestly what I've done, then match up the words. Keeping the number up, starting again, sharing requests and changing versions are the same ideas. If I haven't used a command, I say I haven't.

### Quick check answers (for the AI only)

1. The sheet, and a running copy made from it.
2. No. It's a place for containers to run, and both ECS and EKS can use it.
3. ECS. There's less to it, the cluster itself is free, and nobody has to learn Kubernetes first.

### Common mistakes (for the AI only)

- Using image and container as if they were the same thing.
- Thinking the EKS fee includes the machines.
- Choosing EKS for a one-person project because it looks good on a CV.

### Explain it back

Tell ECS, EKS and Fargate apart in one sentence each. Then a friend with one small back end asks whether to learn Kubernetes for it. What do you say?

For the AI only: ECS is AWS's own way to run and manage containers. EKS is Kubernetes with AWS minding the control centre, so it's known in more places, but there's more to learn and there's a cluster fee. Fargate is where containers run, without machines to look after. One small back end doesn't need Kubernetes. If the friend wants to learn it, do that on something separate.

### Next

Run a back end in containers. If you'd like to understand how an image is made first, see the Docker list.
