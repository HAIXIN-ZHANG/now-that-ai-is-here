---
name: EC2: rent a server
line: You’re renting someone else’s computer. Remember to take it back.
need: Have done “IAM: who can do what” and have a practice identity. Can read a short piece of JavaScript
time: 60 min
out: A little back end you can open in your own browser, and a list showing it’s all been returned
where: aws-practice
paid: aws
checked: 2026-12-30
---
## Explanation

You hire a car for a five-day holiday. It pours for the first two days, and the car sits outside the motel. When you take it back, the bill says five days.

You point out that for two of them nobody drove it. The person at the desk is very nice about it. “But you had it,” they say.

Renting a machine from EC2 is worked out the same way.

### What you’re renting

It’s a computer in one of AWS’s buildings, with no screen and no keyboard, that you use over the internet. When you start one, there are a few things to choose.

| What you choose | What it is | What to think about |
|---|---|---|
| Image (AMI) | The system that’s on the disk when it starts, usually Linux | Use an official one, not one made by somebody you don’t know |
| Type | How many processors and how much memory. A `t3.micro` has 1 GB of memory | Start small, and change it if it isn’t enough |
| Disk | Where the system and your files live | The default size is plenty for practice |
| Public address | How people outside find it | Only needed if people outside should see it |
| Security group | Who can come in, and by which port | Open only the ones you’ll use |

Choose, wait a minute or two, and it wakes up. There’s nothing in it, not even Node.js, like a computer just out of its box.

### Parked, or returned

A car parked outside still counts as a day. A machine has several ways of “not being used” too, and they’re a long way apart. Take a `t3.micro` with an 8 GB disk and one public address, at the listed prices for `us-east-1` on 30 December 2026, before tax:

| What you did | Left for a month, about | What’s still charged |
|---|---|---|
| Closed the browser, or stopped the program with Ctrl+C | 12 dollars | The machine, the public address and the disk, all of it |
| Stop, which is switching it off | 0.60 dollars | Only the disk. The public address it was given goes back |
| Terminate, which is returning the car | 0 | Nothing. By default, the disk that came with the machine is deleted as well |

The first row hurts the most. The window’s closed and there’s nothing to see, so you feel as if it’s gone.

Stopping has one more effect, and you find out when you need the machine again. When it starts up, it has a different public address. The link you sent a friend yesterday doesn’t open today, though the machine’s in perfect health. If you want an address that stays the same, you ask for a separate one, called an Elastic IP, and that’s charged for even while the machine is stopped.

There’s no changing your mind after terminating. Look at two things before you click. Is this the right machine? And does its disk have the only copy of anything?

### When it won’t open, look at how it won’t open

The program’s running on the machine, and it answers when you ask it from inside. From the browser at home, it won’t open. Don’t change the code yet. See what the browser or `curl` has to say.

- **It spins for ages and says it timed out.** Your message didn’t arrive. Most likely the security group isn’t letting that port through, or the address has changed. A security group turns people away without a word, so you just go on waiting.
- **It says connection refused straight away.** Your message arrived, and the computer told you nobody’s listening on that port. The program isn’t running, or the port number’s wrong.
- **You get an answer, and it’s a 404 or a 500.** The road is open. Now it’s time to look at the code.

One of these fools a lot of people. The program listens only on `127.0.0.1`, which means it talks only to people inside the machine. You can test it ten times from inside and it’s fine every time, and everyone from outside is told nobody’s listening. To be found from outside it has to listen on `0.0.0.0`, and then the security group decides who can come.

### It’s yours to look after now

Petrol, parking and breaking down at midnight are up to whoever hired the car. It’s the same with the machine.

After a restart, your program doesn’t start again by itself unless you’ve taught it to. The system needs its patches. When the logs fill the disk, the program goes wrong in very odd ways, and the error may never mention a disk. If it stops at three in the morning, nobody knows until somebody asks.

That’s why there are all those other services, each taking one of these jobs off you. With functions there’s no machine to look after. If a container breaks, something starts it again. Databases have somebody to feed them. Each has its own price, and its own rules.

The good thing about renting a bare machine is that you can see everything. Once you know what’s underneath a website, you’ll know what the others are saving you.

And on the day you take the car back, look in the boot.

## Topic · EC2: rent a server

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Do you still have the practice identity? Is its MFA on?
3. Do you have an hour now, to do it all in one go and delete it? If not, don't start a machine yet.

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** From step 2, when the machine starts, until the machine and its disk have both been deleted. Three things are charged by time: the machine, its public IPv4 address and its disk. At the listed prices found on 30 December 2026, a `t3.micro` in `us-east-1` with an 8 GB disk comes to about 0.016 dollars an hour altogether, before tax. Forgotten, it's about 12 dollars a month.
- **If I have to leave halfway:** Delete by the table, however many things there are. The machine goes first, since another one takes only minutes. If there's only a security group, delete that. Then take back the permissions added this time. If I insist on keeping the machine, work out what it costs an hour and write down the day it'll be deleted.
- **Look the next day:** Are the EC2 and VPC lines on the bill still going up? Are the machine and the disk in the table really gone?
- Prices change, and they differ between Regions. Before starting the machine, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, only do step 1. It runs in CloudShell, which has no charge of its own. Explain the later steps with drawings, and write down that we didn't do them.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID and my home IP address.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 1 | The back end in CloudShell | `node server.js` | The number printed when it runs (PID) |
| 2 | Two permissions | `AmazonEC2FullAccess`, `practice-ec2-CODE` | They have no ID, so write the names |
| 2 | Security group | `practice-web-CODE` | Starts with `sg-` |
| 2 | Machine | `practice-web-CODE` | Starts with `i-` |
| 2 | The machine's disk | Most likely has no name | Starts with `vol-` |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

The files all go in `aws-practice` in CloudShell, not on your own computer. Sign in with the practice identity, choose the Region `us-east-1` and open CloudShell. If you don't have this folder yet, run this first.

```bash
mkdir aws-practice &&
cd aws-practice
```

Then make a folder just for this time. Change the first line to your own run code. If it says the folder exists, choose another run code.

```bash
RUN=1227kqx &&
mkdir ~/aws-practice/ec2-$RUN &&
cd ~/aws-practice/ec2-$RUN
```

Once that works, paste in this whole little back end. It uses only what comes with Node, so there are no packages to install:

```bash
cat > server.js <<'EOF'
const http = require('node:http');

const seats = { saturdayMorning: 3, sundayAfternoon: 0 };

const server = http.createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (request.url === '/health') {
    response.end('{"ok":true}\n');
  } else if (request.url === '/seats') {
    response.end(JSON.stringify(seats) + '\n');
  } else {
    response.statusCode = 404;
    response.end('{"error":"no such address"}\n');
  }
});

const port = process.env.PORT ?? 3000;
server.listen(port, () => console.log('waiting for requests on port', port));
EOF
```

If you don't open CloudShell in a Region for 120 days, AWS deletes your files there. If they've gone, make them again from this page. Don't keep the only copy of anything in it.

Before step 2, the practice identity needs two more permissions for a while. To add them, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first). **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start.

| Permission added for now | Why | When to take it back |
|---|---|---|
| `AmazonEC2FullAccess` | Starting the machine, setting up the security group, looking and deleting | Once everything in the clean-up is confirmed deleted |
| Inline policy `practice-ec2-CODE`, shown below | Connecting to the machine from the web page. Only allows starting a `t3.micro` | The same |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ec2-instance-connect:SendSSHPublicKey",
      "Resource": "arn:aws:ec2:us-east-1:*:instance/*",
      "Condition": { "StringEquals": { "ec2:osuser": "ec2-user" } }
    },
    {
      "Effect": "Deny",
      "Action": "ec2:RunInstances",
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": { "StringNotEquals": { "ec2:InstanceType": "t3.micro" } }
    }
  ]
}
```

The first one is quite big. It also covers load balancers and other things that cost money, so take it back as soon as you're done. The second half of the other one is a safety catch. If your hand slips and you choose a big machine, it stops you.

If yours is the new kind of account that signs in with Google or GitHub, you don't add these two. Use your own identity. That also means there's no safety catch, so look twice when you choose the type. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 2) A security group opens port 22 to `0.0.0.0/0`. What does that mean?
2. (Step 4) The program's running nicely on the machine and the browser can't open it. What do you check first?
3. (Step 5) What's the difference between stop and terminate?

### Goals

- Start a small machine, and say which parts of it cost money.
- Open only the ports you'll use, to the people who'll use them.
- Delete the machine completely, and prove it's gone by looking in more than one place.

### Leave out

Domain names and HTTPS, restarting automatically, load balancers, signing in with your own SSH key, and how the network is laid out (that's the next topic).

### References

AWS, starting a machine: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-launch-instance-wizard.html>

AWS, connecting from the web page: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-tutorial.html>

AWS, the permissions needed to connect: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-configure-IAM-role.html>

AWS, an example that only allows certain machines: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ExamplePolicies_EC2.html>

AWS, installing Node on this system: <https://docs.aws.amazon.com/linux/al2023/ug/nodejs.html>

AWS, what's left after terminating: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/how-ec2-instance-termination-works.html>

AWS, deleting a security group: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/deleting-security-group.html>

AWS, seeing all Regions at once: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/global-view.html>

AWS, which machines the free plan can start: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html>

AWS, how long CloudShell keeps files: <https://docs.aws.amazon.com/cloudshell/latest/userguide/limits.html>

Prices, EC2: <https://aws.amazon.com/ec2/pricing/on-demand/>

Prices, public IPv4: <https://aws.amazon.com/vpc/pricing/>

Prices, disks: <https://aws.amazon.com/ebs/pricing/>

Safety check (2026-12-30), looking up who made what: <https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html>

Checking the disk after terminating: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Before renting anything, get the little back end running in CloudShell and ask it something | You see how many places are left in two time slots, and can say which three things will be charged for once you rent |
| 2 | Make the security group first, then start a `t3.micro` | The machine says Running. The security group has only two inbound rules, and neither comes from `0.0.0.0/0` |
| 3 | Connect to the machine from the web page, install Node and move the same back end onto it | Ask it from inside the machine and you see the same number of places |
| 4 | Open it from your own browser, then try another network | It opens on your own network and not on your phone's mobile data, and you can say what's stopping it |
| 5 | Terminate the machine, delete everything and take the permissions back | You've checked every item in the clean-up and pasted the results |

### Clean-up

Step 5 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today. Do the first five as the practice identity, in the Region `us-east-1`.

- **The machine:** Match the ID that starts with `i-`, select it, then Instance state, Terminate (delete). It only counts when the state says Terminated, and that row disappears by itself after a while. Stopped doesn't count, because the disk is still charged for.
- **The disk:** Under Volumes on the left, the `vol-` ID in the table has to be gone. If it's still there, it wasn't deleted with the machine, so match the ID and delete it. Other disks aren't from this time, so leave them alone even if they're the same size.
- **Snapshots and fixed IP addresses:** Under Snapshots (only your own) and Elastic IPs. We made neither this time, so a look is enough. If there's something there, it isn't from this time. Write it down and don't delete it.
- **The security group:** Wait a minute or two after the machine's terminated, match the `sg-` ID and delete it. It costs nothing, but it's a door somebody forgot to shut. The one called `default` doesn't need deleting, and can't be.
- **CloudShell:** Stop the back end from step 1, following the last hint in step 1.
- **Look again from somewhere else:** Search for AWS Global View in the administrator window, and look at Instances and Volumes in all Regions. The ones in the table all have to be gone. If you don't recognise something, open it and have a look, write it down, and don't delete it. It won't open in a Firefox private window, so use Chrome, Edge or Safari.
- **Take back the permissions:** Once all that's confirmed, in the administrator window, remove `AmazonEC2FullAccess` from the practice identity and delete the inline policy `practice-ec2-CODE`. What's left should be the same as what you copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws ec2 describe-instances --region us-east-1` in CloudShell. It should have no permission (`UnauthorizedOperation`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the EC2 and VPC lines. Whether something's been deleted is decided by what you see in the lists. Keep the budget alert.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

### Tutor notes and answer key (for the AI only)

**Step 1**

There's no mystery to a server. It's a computer that's always on, waiting to be asked. Get it working first where it costs nothing, then rent one. From the moment you rent it's charged by time, whether anybody asks it anything or not, and three things are charged for: the machine, the public address and the disk. Hints in order: `node server.js &` runs it in the background, and the `&` means it doesn't hold on to the terminal. `curl localhost:3000/seats` asks it from the same computer. It prints something like `[1] 4321`, and the second number is its ID (PID), so put that in the table. 4321 is only an example. Write down the start time and the command that `ps -p REAL_PID -o pid,lstart,args` shows. When it's time to stop it, look again, and only run `kill REAL_PID` if it's the same environment and both the time and the command match. If the connection dropped and you can't be sure, leave it alone.

Ask before moving on: It works in CloudShell. Can a friend open it?

Listen for: No. `localhost` is only heard by that computer itself, and CloudShell doesn't let anybody in from outside. That's why we need a machine with a public address.

**Step 2**

Put the door in first, then move in. The door is the security group, and it says who can come in by which port. Port 22 is the door for signing in from a distance. Open to `0.0.0.0/0` means open to the whole world, and before long there'll be programs trying to sign in over and over. The page for starting a machine often offers exactly that by default, so change it.

Before starting it, have me say once more which three things are charged for and how to delete them, and only start when I agree. Look the price up on the spot at the same time.

Tell me only what's needed. The security group is called `practice-web-CODE`, uses the default VPC, and has only two inbound rules. For 22, for signing in, the source is EC2 Instance Connect's address list (a prefix list). For 3000, for the back end (Custom TCP), the source is My IP. Leave the outbound rules alone. Search for this name under both Security Groups and Instances first, and only start making it if neither has it.

Hints in order: EC2, Security Groups, Create. For 22, type `ec2-instance-connect` in the source box and choose `com.amazonaws.us-east-1.ec2-instance-connect`, not the one with `ipv6`. For the machine, the name is `practice-web-CODE`, the system is Amazon Linux 2023, the type is `t3.micro`, the key pair is “Proceed without a key pair”, and the security group is the existing one. Leave the disk as it is, have the public IP assigned automatically, and don't touch anything under the advanced options. Copy down the `i-` ID the moment Launch has been clicked, then open the machine and put the disk's ID from its Storage tab in the table too, without waiting for Running. If the page doesn't respond, search for the name under Instances before clicking again. There may be several with the same name. Have the administrator check the machine's ID against the creation record, then its subnet, security group and disk. Don't just guess it's the newest one.

When you choose no key pair, the page says that isn't recommended. Here it's fine, because connecting from the web page doesn't need one, and there's no key file to lose. If it won't start and says there's no permission, look first at whether the type is `t3.micro`. The safety catch lets through nothing else.

Ask before moving on: Why do 22 and 3000 have different sources?

Listen for: On 22, it's AWS's web page that connects for me, so only AWS's addresses are let in. On 3000, it's my own browser asking, so my home address is let in.

**Step 3**

This computer is empty, and every command I know works here just the same. Once connected, what I type runs on that machine, not on my own computer. Look at the prompt. The one that starts with `ec2-user@` is the machine. Hints in order: select the machine, Connect, EC2 Instance Connect, and the user name is `ec2-user`. Install Node with `sudo dnf install -y nodejs24`. `dnf` is how this system installs software, and check the version against the page in the references first. Paste the whole `cat > server.js` part from the starting code again, run `nohup node server.js > server.log 2>&1 &`, then `curl localhost:3000/seats`.

`nohup` means don't stop when the window closes, and `> server.log 2>&1` keeps everything it says in that file. I haven't seen either before, so just explain them.

If it won't connect, check whether the machine is Running and has passed its Status checks, whether the source for 22 is right, and whether the machine has a public IP.

Ask before moving on: How many copies of `server.js` are there now? If you change one, does the other change?

Listen for: Two, one in CloudShell and one on the machine, and each is on its own. Docker and automatic deployment later are there so nobody has to copy things by hand like this.

**Step 4**

Whether the program's listening is one thing, and whether the door's open is another. The address is `http://PUBLIC_IP:3000/seats`, and it has to say `http`. There's no certificate, so it won't open if the browser changes it to `https` by itself. Nothing's encrypted, so only put made-up data there. Chrome may stop on a page first saying the site isn't secure. That's about the encryption and has nothing to do with the security group. It's my own machine, so I can choose to continue. Don't let that turn into a habit for other sites.

Hints in order: the public IP is in the machine's details. If it won't open, check in this order: am I on the browser's warning page, is the address `http`, is the port there, is the program still running, and is the My IP in the security group the one for the network I'm on now? Turn Wi-Fi off on the phone and open the same address over mobile data. It should just keep spinning.

Then have me close the page that was connected to the machine, come back and refresh the browser. It still opens.

Ask before moving on: The page is closed, and it's still running and still costing money. So what counts as stopping?

Listen for: The phone can't open it because the security group stops it, and the program never hears a thing. Only terminating the machine counts. Close the page or stop the program, and it's all still charged.

**Step 5**

Checking out isn't switching the light off. You hand in the key and look in the drawers once more. Stop means switched off, so the machine isn't charged for and the disk is. Terminate means returned, and it can't be got back. Tell me only what's needed: go through “Clean-up” one item at a time, and for each one say where to look and what I see. I'll find the way myself, and you hint only if I can't.

Hints in order: machine first, then disk, then security group. In another order they won't delete. If a list is empty, check the Region in the top right corner first. Take the permissions back last. Do it early and nothing can be deleted.

Ask before moving on: How do you prove it's really gone, and you aren't just looking in the wrong Region?

Listen for: In the original Region, find it by its ID and see Terminated, and see that the disk's ID is gone. Then look on the page that shows all Regions. Then, a few days later, see that the bill isn't going up any more, or on the free plan, that the credit isn't going down.

### Quick check answers (for the AI only)

1. Anybody in the world can come and knock at the door for signing in.
2. Whether the address says `http` and the port's right, then whether the security group lets in my address as it is now.
3. Stop is switching it off. The disk still costs money and it can be started again. Terminate is giving it back for good.

### Common mistakes (for the AI only)

- Changing networks or turning on a VPN changes My IP, so it worked yesterday and not today. Change that rule, and don't open it to everybody.
- Clicking Stop and thinking that's the end of it.
- Opening 22 to `0.0.0.0/0` to get connected.
- Letting a program keep the machine's CPU busy for a long time. By default, `t3` charges extra for what goes over.

### Explain it back

From typing the address in a browser to seeing how many places are left, what did the request pass through? And how did you keep the machine safe and cheap?

For the AI only: The browser finds the public IP. The security group looks at the source and the port, and only then does the request reach the machine. The Node program listening on port 3000 picks it up and sends back some JSON. I opened only the ports I needed, to addresses I know. I used a small machine, terminated it the same day, and checked that the disk was gone too.

### Next

Networking: public, private and security groups
