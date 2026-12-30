---
name: Run a back end in containers
line: Take “it works on my computer” and pack the computer in as well.
need: Have done “ECS and EKS: just the idea” and have a practice identity
time: 60 min, plus 40 for the optional step
out: An image with a back end in it that has run on your side and is stored in AWS
where: aws-practice
paid: aws
checked: 2026-12-30
---
## Explanation

The first time somebody hands you a self-heating curry, on a wet camping trip, you look round the tent for a power point.

There’s no need. The curry, the rice and the packet that does the heating are all in the box. Add a cup of cold water, put the lid on, and before long it’s steaming. It comes out the same in a tent, at a railway station or on top of a mountain.

Your back end isn’t nearly so easy-going. It runs beautifully on your computer. Move it to another machine with one package missing, or a slightly older Node, and it won’t light.

### What’s in the box

The **image** is that box. It holds your code, the packages it needs, the Node or Python that runs it, and a thin layer of system underneath. Once it’s sealed it doesn’t change. One running copy made from it is a **container**, and one image can start many.

How to pack it is written on a sheet called a Dockerfile, followed line by line from the top. For a Node back end with packages to install, it usually looks something like this:

```dockerfile
FROM node:24-slim
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
CMD ["node", "src/main.js"]
```

One part looks like extra work. Why put in the two `package` files first, install, and only then add the code? Why not all of it at once?

Because the result of each line is kept, to build on next time. The work starts again from the first line that’s different. The code may change twenty times a day, and the packages once a month. With the packages first, you skip those minutes of installing every time you change the code.

The line second from the end is easy to miss too. Leave it out, and the program runs in there with every permission there is.

### What doesn’t belong in the box

The box gets sent out, and whoever has it can open it and look.

| Thing | Where it goes |
|---|---|
| Keys, the database password | Handed in from outside when the container starts |
| Photos people upload, the data in the database | Outside. When the container’s replaced, whatever was written inside is gone |
| Logs | Print them, and let something outside collect them |
| `node_modules` and `.git` from your own computer | List them in `.dockerignore` so they don’t come along |

If a password goes in, adding a line later to delete it doesn’t help. Every line leaves a layer, and the password’s still in the one before.

### The cup of water

A sealed box still needs a few things from outside before it’s any use: which port to connect, what the password is, how much memory it gets. On your own computer you hand it a set for testing, and online you hand it the real ones. The box itself doesn’t have to be packed again.

Ports are what confuse people most. Inside, a container is like another computer with its own set of ports. The program in there listens on 8000, and nobody outside knows. Start it with `-p 9000:8000`, and a knock on 9000 outside is passed on to 8000 inside.

### In the cloud, and it won’t light

It ran on your computer, and it’s the very same box. What’s left to go wrong is mostly outside the box.

| You see | Most likely |
|---|---|
| `exec format error` | The two processors aren’t the same kind. New Macs are ARM and the one in the cloud is often x86, so say who the image is for when you build it |
| It says it’s started inside, and nobody can connect from outside | The program only listens on `127.0.0.1`, which is the container itself. Have it listen on `0.0.0.0` |
| It runs for a while and it’s gone, exit code 137 | It was stopped by force. Usually there wasn’t enough memory |
| It quits as soon as it starts, and the log says a variable’s missing | Somebody forgot the cup of water |
| You definitely updated it, and it’s still the old one | The new box was sent, and nobody told it to switch. Or two boxes have the same label |

That last one is about tags. Each box gets a label saying which version it is, such as `2026-12-30-a`. If you can’t be bothered and put `latest` on all of them, then when something breaks and you’d like yesterday’s back, there are ten boxes that look the same.

### The box is on the shelf, and that isn’t online yet

Pushing the image to ECR, the registry at AWS, is like putting the box on a shelf. It isn’t cooking, and nobody can find it.

It still needs a machine to run on, something to start another when one falls over, an address with HTTPS, and something to share visitors out between copies. You can connect these one by one, or use a ready-made service that turns them all on together. Turning them all on together feels marvellous. Remember that they’re also several things charging at once, and when you turn it off you have to look at every one of them.

When you’ve finished the curry you don’t wash the box. You throw it away and open another next time. That’s how containers are used too.

## Topic · Run a back end in containers

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Have you used Docker? Can you tell an image from a container?
3. The optional step really starts a service, at a few cents an hour. Do you want to do it, and do you have time to delete it on the spot?

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** From pushing the image in step 3. ECR charges by how much is stored, 0.10 dollars per GB a month. The official image underneath is about 63 MB compressed, plus one small file. Deleted the same day, that's probably less than 0.01 dollars. Look at the real size once it's pushed. Steps 1 and 2 are done in CloudShell and have no charge of their own.
- **If I have to leave halfway:** Delete by the table, however many things there are. If I did step 4, the service goes first, because it's the dearest. Then the image and the repository, and the temporary permissions last.
- **Look the next day:** Are the ECR, ECS, Elastic Load Balancing and VPC lines on the bill still going up? Are the service and the repository in the table really gone?
- **Step 4 is optional, and it costs a lot more from the moment the service starts.** The small container is about 0.012 dollars an hour. The load balancer is 0.0225 dollars an hour, with part of an hour counted as a whole one, and a bit more for requests. Each public address is 0.005 dollars an hour, and our estimate is three to seven of them: the load balancer takes one in each Availability Zone, and the task takes one. Altogether that's about 0.05 to 0.07 dollars an hour, and if it's forgotten, about 35 to 50 dollars a month. That's an estimate, not a ceiling. Even if starting it never gives a result, the load balancer may already be charging. A repository or a log left behind costs storage as well.
- Those are all listed prices for `us-east-1`, found on 30 December 2026, before tax.
- Prices change, and they differ between Regions. Before steps 3 and 4, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money.
- Which services the free plan can use changes. For the new kind of account that signs in with Google or GitHub, the official list has ECS and load balancers. For the other kind on the free plan, we didn't find an official answer. If a page says it needs an upgrade, skip step 4. Don't upgrade just to practise.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, only do steps 1 and 2. Talk step 4 through, and write down that we didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- **Step 4 makes an address the whole world can open.** All that's public is one sentence at `/health`, the made-up places at `/seats` and a “no such address”. Have me say those myself before turning it on.
- Don't ask for my passwords, verification codes or keys, and don't put a key in the image. Before I paste a result, remind me to cover the account ID. It's in the image's address too.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 1 | The image on this side | `practice-seats:CODE` | Write both tags and the full image ID |
| 2 | The container on this side, one row each time one's started | `seats-CODE` | The long string `docker run` prints |
| 3 | Inline permission, and one more for step 4 | `practice-container-CODE`, `AmazonECS_FullAccess` | They have no ID, so write the names |
| 3 | Image repository | `practice-seats-CODE` | The repository's ARN |
| 3 | Image | `v1` | Starts with `sha256:`. Only the digest from this push |
| 4 | Two roles | `practice-express-task-CODE`, `practice-express-infra-CODE` | The roles' ARNs |
| 4 | Load balancers that were there before the service | Only write them down. **Don't delete them** | The ARNs, or “none” |
| 4 | Service | Same name as the repository | The service's ARN |
| 4 | The load balancer the service uses | Named automatically | The ARN, looked up from the service's own record |
| 4 | Log group | Starts with `/aws/ecs/default/` | Write the whole name |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

The files go in `aws-practice` in CloudShell, not on your own computer. Sign in with the practice identity, choose the Region `us-east-1` and open CloudShell. If you don't have this folder yet, run this first.

```bash
mkdir aws-practice &&
cd aws-practice
```

Then make a folder just for this time. Change the first line to your own run code. If it says the folder exists, choose another run code.

```bash
RUN=1227kqx &&
mkdir ~/aws-practice/container-$RUN &&
cd ~/aws-practice/container-$RUN
```

Once that works, paste in this whole back end. It does the same job as the one on the rented server:

```bash
cat > server.js <<'EOF'
const http = require("node:http");

const port = Number(process.env.PORT ?? 3000);
const seats = { saturdayMorning: 3, sundayAfternoon: 0 };

function reply(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

http
  .createServer((req, res) => {
    if (req.url === "/health") return reply(res, 200, { ok: true });
    if (req.url === "/seats") return reply(res, 200, seats);
    return reply(res, 404, { error: "no such address" });
  })
  .listen(port, () => console.log(`waiting for requests on port ${port}`));
EOF
```

Run `docker version` first. If you can see the Server part, carry on. If it says there's no `docker`, or it can't connect, CloudShell in this Region may not have it yet. The official pages don't say which Regions do. If you have Docker on your own computer, make the folder there for steps 1 and 2. If you have neither, talk it through and write down that you didn't do it.

Before step 3, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first) and give the practice identity more permissions for a while. **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start.

| Permission added for now | Why | When to take it back |
|---|---|---|
| Inline policy `practice-container-CODE`, shown below. Change all three `CODE`s to your own | Making the image repository, pushing the image and deleting it. In step 4, handing the two roles to ECS and deleting the log. It also stops anybody starting machines or making a domain | Once everything in the clean-up is confirmed deleted |
| `AmazonECS_FullAccess`, **only if you do step 4** | Making the service, looking at it and deleting it. It's very big. It allows everything in ECS, and could delete other services and load balancers in the account. The one above only stops machines, domains and a couple of other things, so always delete by ID, and take this back as soon as you've finished | The same |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ecr:GetAuthorizationToken",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:CreateRepository",
        "ecr:DeleteRepository",
        "ecr:BatchDeleteImage",
        "ecr:DescribeRepositories",
        "ecr:DescribeImages",
        "ecr:ListImages",
        "ecr:BatchGetImage",
        "ecr:BatchCheckLayerAvailability",
        "ecr:GetDownloadUrlForLayer",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload",
        "ecr:PutImage"
      ],
      "Resource": "arn:aws:ecr:us-east-1:*:repository/practice-seats-CODE"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-express-*-CODE",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": ["ecs.amazonaws.com", "ecs-tasks.amazonaws.com"]
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": "logs:DeleteLogGroup",
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/ecs/default/practice-seats-CODE-*"
    },
    {
      "Effect": "Deny",
      "Action": [
        "ec2:RunInstances",
        "ec2:RequestSpotFleet",
        "autoscaling:CreateAutoScalingGroup",
        "route53:CreateHostedZone"
      ],
      "Resource": "*"
    }
  ]
}
```

If yours is the new kind of account that signs in with Google or GitHub, you don't add these. Use your own identity. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) You change `server.js` and don't build again. Does a new container run the new code or the old?
2. (Step 2) With `-p 8080:3000`, which port do you open in the browser?
3. (Step 4) You stop a task in ECS. Does the charging stop?

### Goals

- Write a Dockerfile and say what each line does.
- Run it on your side, read its log and stop it, and know how the ports are connected.
- Push the image to a registry, and say what it still needs before it's online.

### Leave out

Several containers together, making the image as small as possible, automatic deployment, Kubernetes.

### References

AWS, building an image in CloudShell and pushing it: <https://docs.aws.amazon.com/cloudshell/latest/userguide/tutorial-docker-cli.html>

AWS, ECR from beginning to end: <https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html>

AWS, the permissions for pushing an image: <https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-push-iam.html>

Docker, writing a Dockerfile: <https://docs.docker.com/reference/dockerfile/>

AWS, ECS Express Mode: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-overview.html>

AWS, what it makes for you: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-work.html>

AWS, deleting it: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-delete-task.html>

Prices, ECR: <https://aws.amazon.com/ecr/pricing/>

Prices, Fargate: <https://aws.amazon.com/fargate/pricing/>

Prices, load balancers: <https://aws.amazon.com/elasticloadbalancing/pricing/>

Safety check (2026-12-30), the image on this side: <https://docs.docker.com/reference/cli/docker/image/inspect/>

Deleting from ECR: <https://docs.aws.amazon.com/AmazonECR/latest/userguide/delete_image.html>

Looking up a service: <https://docs.aws.amazon.com/cli/latest/reference/ecs/describe-services.html>

What a deployment uses: <https://docs.aws.amazon.com/cli/latest/reference/ecs/describe-service-revisions.html>

Load balancer events: <https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/cloudtrail-logs.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write a Dockerfile and make the back end into an image | `docker images` lists `practice-seats` with your run code, and you can say what each of the five lines does |
| 2 | Start a container from the image, look at the places and the log, and stop it | `curl` shows the places. You changed the code without building again, and can say why nothing changed |
| 3 | Store the image in ECR, then find out what it still needs before it's online | You can see the image in the repository, and name at least three things that are missing |
| 4 | Optional: run it for a little while with Express Mode, and stop one copy by hand to see it start again | The address shows the places. You guessed what stopping a task would do, then tried it. You deleted it straight away |
| 5 | Delete everything by the table and take the permissions back | You've checked every item in the clean-up and pasted the results |

### Clean-up

Step 5 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today. If I didn't do step 4, skip the items marked “step 4”.

- **The service (step 4):** Paste the ID from the table: `aws ecs delete-express-gateway-service --service-arn SERVICE_ARN_IN_THE_TABLE --region us-east-1 --monitor-resources`. Wait while it deletes one thing after another, and write down whatever it leaves at the end.
- **The load balancer (step 4):** Look at the list of ARNs from step 4 again. Don't touch any that were there before or are shared. If the new one's still there, or we never got its ID, write “to check, may still be costing money” and go to the administrator the same day. The number of listener rules isn't enough to go by, so don't delete it by hand.
- **The log (step 4):** See first what deleting the service did. If the name wasn't written down, look in the resource record. Match the full name with `aws logs describe-log-groups --log-group-name-prefix NAME_IN_THE_TABLE --region us-east-1`. If it's gone already, skip it. Only if it's still there, was provably made this time and isn't shared, run `aws logs delete-log-group --log-group-name NAME_IN_THE_TABLE --region us-east-1`.
- **The image and the repository:** Check the ARN and the creation time of this time's repository, then look at `aws ecr list-images --repository-name REPOSITORY_IN_THE_TABLE --region us-east-1`. If it's empty, go straight to the last command. Only if there's just `v1`, and its digest matches the one from the push, run `aws ecr batch-delete-image --repository-name REPOSITORY_IN_THE_TABLE --image-ids imageTag=v1 --region us-east-1`. Check that failures is empty and list once more. If there are other tags, or a digest without a tag, stop and have the administrator find out where it came from. Only when it's empty, run `aws ecr delete-repository --repository-name REPOSITORY_IN_THE_TABLE --region us-east-1`, without `--force`.
- **What's in CloudShell:** `docker ps -a --no-trunc`. If an ID is the same as one in the table, `docker stop THAT_ID`, then `docker rm THAT_ID`. Then check each tag in the table with `docker image inspect TAG --format '{{.Id}}'`. Only if the full ID is the same, `docker rmi THAT_TAG`. Don't delete by ID.
- **Look again from somewhere else:** Search for AWS Global View in the administrator window, and look at ECS services, ECS tasks and Network interfaces in all Regions. None are from this time. Then look at `us-east-1` under EC2, Load Balancers, and check in ECR that the repository in the table is gone. If you don't recognise something, write it down and don't delete it. Global View won't open in a Firefox private window, so use Chrome, Edge or Safari.
- **The roles (step 4):** In the administrator window, under IAM, Roles, match the ARNs and delete this time's two. Always wait until the service and what goes with it have been cleaned up and nothing's left “to check”. Otherwise ECS has no permission to take down the load balancer.
- **Take back the permissions:** Once all that's confirmed, remove `AmazonECS_FullAccess` from the practice identity (only if it was added this time) and delete the inline policy `practice-container-CODE`. What's left should be the same as what you copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws ecr describe-repositories --repository-names REPOSITORY_IN_THE_TABLE --region us-east-1` in CloudShell. It should have no permission (`AccessDeniedException`). If it says the repository doesn't exist, the permission's still there. If I did step 4, run `aws ecs list-clusters --region us-east-1` as well. That should have no permission either. Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the ECR, ECS, Elastic Load Balancing and VPC lines. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

### Tutor notes and answer key (for the AI only)

**Step 1**

When the same code won't run on another machine, it's mostly the things around it that differ. An image packs those in too. A Dockerfile is a packing list, followed from top to bottom. An image is the packed box, and once made it doesn't change.

Tell me only what's needed: write a `Dockerfile` in this time's folder that starts from a small image with Node 24 already in it, `public.ecr.aws/docker/library/node:24-alpine`. The working folder is `/app`. Put in `server.js`. Don't run as the administrator. The start command is `node server.js`. Then make it into an image called `practice-seats:CODE`, where the part after the colon is the tag. First look for both tags with `docker image ls --no-trunc`, including the one with the repository's address from step 3. If one's taken, change the run code and look again, and look once more before building and before tagging.

Hints in order: the five lines use `FROM`, `WORKDIR`, `COPY`, `USER` and `CMD`. This image already has an ordinary user called `node`. The command is `BUILDX_NO_DEFAULT_ATTESTATIONS=1 docker build -t "practice-seats:$RUN" .`, and the dot at the end means “use this folder”. The part in front makes it build only the image, without notes on how it was made. Without it, a newer Docker may push a few extra things with no tag, and they won't match the table when we clean up. When it's worked, write down the full ID from `docker image inspect "practice-seats:$RUN" --format '{{.Id}}'`.

Ask before moving on: `COPY . .` is less trouble. Why put in only one file here?

Listen for: `FROM public.ecr.aws/docker/library/node:24-alpine`, `WORKDIR /app`, `COPY server.js .`, `USER node`, `CMD ["node", "server.js"]`. With the whole folder, an `.env`, logs and things nobody needs would go in too, and once it's been pushed there's no getting them back.

**Step 2**

The box is packed, so open one and look. A container has ports of its own. `-p 8080:3000` connects 8080 outside to 3000 inside. Outside is on the left and inside on the right. Put `127.0.0.1:` in front and only this machine can connect. Without it, by default anybody can.

Tell me only what's needed: start a container in the background with `docker run`, called `seats-CODE`, using 8080 outside and only for this machine. Put the ID it prints in the table, look at `/seats` with `curl`, and look at the log. Then change the 3 in `server.js` to 9, don't build again, start another one and see what the number is.

Hints in order: `docker run -d --init --name "seats-$RUN" -p 127.0.0.1:8080:3000 "practice-seats:$RUN"`. `-d` puts it in the background, and `--init` lets it understand the signal to stop. The log is `docker logs ID`, and that's the first place to look if it doesn't start. Before starting another, match the ID in the table, then `docker stop ID` and `docker rm ID`. The new one has a different ID, so give it another row. If it says the name or the port's taken, look at `docker ps -a` to see whose it is, and leave it alone if it isn't in the table.

Ask before moving on: Why is it still 3 after starting again? How do you get 9?

Listen for: The file was copied when the image was made, so changing it later has no effect. Build again, then start one from the new image. Online it's the same. A new version is a new image. You don't go inside and edit files.

**Step 3**

Right now the image is only in this CloudShell. For another machine to use it, it has to be somewhere they can both reach. Before making it, have me say how it's charged for and how to delete it, and only go on when I agree.

I haven't seen these commands before, so just give them to me one at a time, and say what each one does:

- `ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
- `REGISTRY="$ACCOUNT.dkr.ecr.us-east-1.amazonaws.com"`
- `REPO="practice-seats-$RUN"`, then `echo "$REPO"` to see that the run code's in it
- `aws ecr describe-repositories --repository-names "$REPO" --region us-east-1`. Only `RepositoryNotFoundException` means there isn't one, and only then go on. Stop at any other error.
- `aws ecr create-repository --repository-name "$REPO" --region us-east-1 --query repository.repositoryArn --output text`. If there's no ARN, stop here and read the note below first.
- `aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin "$REGISTRY"`
- Check the ID of the image on this side again, that the target tag is still free, and that this time's repository in the cloud is empty. Only then `docker tag "practice-seats:$RUN" "$REGISTRY/$REPO:v1"`. Check that both tags have the same full ID, and fill in the table.
- `docker push "$REGISTRY/$REPO:v1"`. Copy down the digest at the end. If there isn't one, stop, and don't push again.
- `aws ecr list-images --repository-name "$REPO" --region us-east-1`

When making the repository returns an ARN, put it in the table straight away. If it exists already, stop, change the run code and search again. If the connection drops, check the identity, Region, time and repository ARN in the creation record first. A name alone isn't enough to carry on pushing. The `v1` found at the end has to have the same digest as the push. The list only helps with checking, so don't copy the whole of it down as mine. The `v1` at the end is a tag, for telling versions apart.

Hints in order: the sign-in password expires after half a day, so there's no need to remember it, and don't paste it anywhere. If it says no permission, see whether the run code in the permission and the repository's name are the same. See whether the push worked and how big it is with `aws ecr describe-images --repository-name "$REPO" --region us-east-1`.

Ask before moving on: The image is in the repository. Can other people open your site? What's still missing?

Listen for: No. It still needs a machine to run it, an address with HTTPS (usually from a load balancer), somebody to start it again when it breaks, logs, and a way to give it its keys. If every tag says `latest`, then when something goes wrong you can't tell which version is online, and it's hard to go back.

**Step 4, optional**

If I'm not doing it, talk me through the answer below, write down that we didn't do it, and go straight to step 5.

Express Mode is the easy way to use ECS. You give it an image, and it sets up the cluster, the load balancer, the address and the logs. Easy also means turning on several things that cost money all at once. Before turning it on, have me say how it's charged for, how to delete it and “I know this address is public”, and only go on when I agree. Look the price up on the spot at the same time.

Make two roles in the administrator window first, both under IAM, Roles, Create role. Search for this time's names, make them only if they aren't there, and put the ARNs in the table. `practice-express-task-CODE` is for Elastic Container Service Task, with the permission `AmazonECSTaskExecutionRolePolicy`. `practice-express-infra-CODE` is for ECS, with the permission `AmazonECSInfrastructureRoleforExpressGatewayServices`. Then add `AmazonECS_FullAccess` to the practice identity. If the page doesn't offer the second kind, choose Custom trust policy, and write `Principal` as `{"Service": "ecs.amazonaws.com"}` and `Action` as `sts:AssumeRole`.

Before running anything, `echo "$RUN" "$ACCOUNT" "$REGISTRY" "$REPO"`. CloudShell disconnects after a while and the variables are empty. If they are, run the first two commands of step 3 again, and paste `RUN` and `REPO` back from the table. Then write down the load balancers that are there now: `aws elbv2 describe-load-balancers --region us-east-1 --query "LoadBalancers[].LoadBalancerArn"`. They aren't from this time, so leave them alone in the clean-up.

Look for a service with the same name, and keep the whole result: `aws ecs describe-services --cluster default --services "$REPO" --region us-east-1`. It may only be made for the first time if this very service is clearly reported as `MISSING` with services empty, or there's a clear `ClusterNotFoundException`. Don't overlook `failures`. Once it's been submitted, this can't be used to decide on trying again.

Just give me the command, to be run in one go:

```text
SERVICE=$(aws ecs create-express-gateway-service \
  --service-name "$REPO" \
  --execution-role-arn "arn:aws:iam::$ACCOUNT:role/practice-express-task-$RUN" \
  --infrastructure-role-arn "arn:aws:iam::$ACCOUNT:role/practice-express-infra-$RUN" \
  --primary-container "image=$REGISTRY/$REPO:v1,containerPort=3000" \
  --health-check-path /health \
  --cpu 256 --memory 512 \
  --scaling-target "minTaskCount=1,maxTaskCount=1" \
  --region us-east-1 \
  --query service.serviceArn --output text)
```

Run `echo "$SERVICE"`, and put the ARN in the table before anything else. If it's empty or `None`, or the connection dropped, stop. After connecting again, put the variables back first, look for a service with the same name, and check the identity, account, Region, cluster and time against the creation event. Only when it's certain it's this time's, `SERVICE='THE_CHECKED_FULL_ARN'`, then `echo "$SERVICE"` and compare with the table. If it can't be found, still don't make another. Treat it as “to check” and keep an eye on the cost.

Look up the resources first, then wait for it to be healthy. The address and the log group's name are here: `aws ecs describe-express-gateway-service --service-arn "$SERVICE" --region us-east-1 --query "service.activeConfigurations[].[ingressPaths[].endpoint, primaryContainer.awsLogsConfiguration.logGroup, serviceRevisionArn]"`. If there's no log group name, look on the service's logs page in the ECS console. Put the name in the table.

Use the `serviceRevisionArn` at the end of that to find out which load balancer it uses: `aws ecs describe-service-revisions --service-revision-arns THAT_STRING --region us-east-1 --query "serviceRevisions[].ecsManagedResources.ingressPaths[].loadBalancer.[arn,status]"`. Don't wait for it to be healthy. Fill in the table as soon as it's found, and if it's still empty, look again in a minute. If it's one that was there before the service, write “there before”.

After writing that down, watch the progress: `aws ecs monitor-express-gateway-service --service-arn "$SERVICE" --region us-east-1`. If there's no revision, look at the resource progress first, and later at the list of what the clean-up left. Have the administrator look for `CreateLoadBalancer` in CloudTrail in the same Region, and compare the load balancer ARN it returned with the earlier list, the session issuer of this time's infrastructure role, the account and the time. If an old one was used again, there may be no new event. Knowing who made it still doesn't prove that nobody shares it now.

Hints in order: if it says it can't use the role, look first at whether anything was made and whether the role has taken effect, and don't send the create command again. A new role takes a little while. If it says there's no default VPC, stop here and talk through the answer. If it stays unhealthy, read the log first, then check the port and `/health`.

Once the address opens, have me guess first, then stop that task in the ECS console and see what happens over the next few minutes. Then do “Clean-up” straight away, without waiting for the end.

Ask before moving on: Who uses `--health-check-path /health`? What happens if that address keeps giving errors?

Listen for: The load balancer knocks there every so often. If the answer isn't a 200, it takes that copy for broken and sends it no requests, and ECS replaces it with a new one. After a task's stopped, the service sees it's one short and starts another. So to stop it, delete the service, not the task.

**Step 5**

Shut the shop first, then empty the storeroom, then collect the keys. Tell me only what's needed: go through “Clean-up” one item at a time, and for each one say where to look and what I see. Hints in order: paste the IDs in the commands from the table and don't rely on variables. Deleting the service takes a few minutes, so don't close the page. The roles and permissions go last.

Ask before moving on: Why does the infrastructure role have to wait until the service has been deleted?

Listen for: ECS uses that role to take down the load balancer. If the role goes first, it can't, and the load balancer stays there charging. If I didn't do step 4, treat this as something to think through.

### Quick check answers (for the AI only)

1. The old. The image copied the code at the moment it was built.
2. 8080. The left one is outside.
3. No. The service keeps one copy running and makes up the number, and the load balancer's still on too. To stop it, delete the service.

### Common mistakes (for the AI only)

- Forgetting the dot at the end of `docker build`.
- The container stops as soon as it starts, and the image gets built again without anybody reading the log. Run `docker logs` first.
- Writing a key in the Dockerfile, or letting it go in with the folder.
- Stopping the task and thinking it's been deleted. The service is still there, and so is the charging.

### Explain it back

How's a container different from a virtual server? And how do you put out a new version when everything runs in containers?

For the AI only: A virtual server has a whole system of its own. Containers share the kernel of the machine underneath and bring only the program and what it needs, so they're smaller and start faster. For a new version, I build a new image with a new tag, push it, and tell the service to use it. It starts new containers, checks that they're healthy, then stops the old ones.

### Next

RDS: Postgres looked after for you
