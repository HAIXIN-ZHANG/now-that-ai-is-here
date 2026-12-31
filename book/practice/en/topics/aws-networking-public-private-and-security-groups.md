---
name: Networking: public, private and security groups
line: The database lives out the back. Visitors only get as far as the foyer.
need: Have done “EC2: rent a server” and have a practice identity
time: 60 min
out: A machine the internet can’t reach, and a network drawing that says who can get to whom
paid: aws
checked: 2026-12-30
---
## Explanation

Go to a play at the local theatre and you come in at the front, show your ticket and find your seat. The actors use a little door down the side. There’s no sign on it and nobody checks tickets, and the man who sits there knows every face.

When it’s over you’d like an autograph, so you go looking for the way backstage. You walk right round the foyer and end up where you started. Nobody stopped you. There simply isn’t a corridor from the foyer to the back.

A network in the cloud keeps people out in the same two ways. Either there’s no road, or there’s a road and somebody who doesn’t know you.

### A plan of the corridors

In each Region you have a network of your own, called a VPC. It’s divided into pieces called **subnets**. Each piece goes by a **route table**, which says which way to go for each place.

The one for the foyer looks like this:

| Going to | Go this way |
|---|---|
| `10.20.0.0/16` | `local` |
| `0.0.0.0/0` | `igw-0a1b…` |

The first line says people inside this network go straight to each other. In the second, `0.0.0.0/0` means “anywhere else”, and all of that goes out by the `igw`. That’s the internet gateway, the theatre’s front door.

The table for backstage has only the first line.

That second line is the whole difference between a public subnet and a private one. There’s no box somewhere to tick “private”. Call a subnet `private-db`, leave the line to the `igw` in its table, and it’s still standing in the street. So don’t go by the name. Open the table and look.

A new account comes with a default network, and every subnet in it leads to the front door. That’s handy for practice. Before you put a database there, have a think.

### The man at the side door

Having a road doesn’t mean you get in. At the door of each machine stands a **security group** with a list in his hand, saying who may come in and by which port.

He has his ways, and knowing them saves a lot of walking in circles.

- **The list only says who may.** There’s no column for who may not. If you’re not on it, you don’t come in.
- **A new list is empty.** Make a new security group and nobody’s allowed in, while everybody’s allowed out.
- **He remembers who’s just gone out.** When the machine goes out to ask something, the answer isn’t checked again on its way back.
- **He turns people away without a word.** All they notice outside is that nothing answers, until it times out.

The list doesn’t have to use addresses. It can name another security group, meaning “anybody wearing this badge”. A site that sells tickets could be set up like this:

| Who | Where it lives | Who may come in, and by which port |
|---|---|---|
| The load balancer, which greets the visitors | A public subnet | Everybody, 443 |
| The back end | A private subnet | Anybody with the load balancer’s badge, 8000 |
| The database | A private subnet | Anybody with the back end’s badge, 5432 |

If the back end goes from two machines to six tomorrow, all with new addresses, not a word of the list has to change.

Follow the table the other way. To reach the database, somebody outside has to fool the first door and then take over the second. If the password does get out one day, whoever finds it still can’t find the door.

### When someone inside wants to go out

Backstage has no corridor to the street, so nobody gets in from outside, and nobody gets out either. The back end needs to install a package or ask an AI model something, and it’s stuck.

The usual way is to send a runner, called a **NAT gateway**. People inside can send him out. People outside can’t send him in. He’s very useful, and he isn’t cheap. In the examples on [the official price page](https://aws.amazon.com/vpc/pricing/), on 30 December 2026, he costs 0.045 dollars an hour, and the public address he uses is 0.005 dollars an hour. That’s about 36 dollars a month, plus whatever he carries. In a small project the runner may well cost more than the people doing the work.

Before you hire him, ask where he’d be going. If it’s only to fetch files from S3, there’s a passage inside the building that’s free, called a gateway endpoint.

### When you can’t connect

Start from the outside and ask one layer at a time. It’s quicker than changing things here and there.

1. **Is there a road?** From outside, the subnet’s table needs the line to the front door, and the machine needs a public address. Miss either one and nothing arrives.
2. **Does he know you?** Is the port right in the security group, and is the source right? Your address at home changes by itself too, so what you wrote yesterday may not be you today.
3. **Is anybody in?** Is the program listening on that port? By the time you get here, the error has usually turned into an instant “connection refused” instead of a long silence.

The one to be afraid of is getting stuck on the second, losing patience and changing the source to everybody. It works, and you forget to change it back. You’ve sent the man at the side door home and propped it open with a brick.

You do get your autograph in the end, by waiting out on the footpath. Actors have to go home too.

## Topic · Networking: public, private and security groups

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Have you deleted the machine and the security group from the last topic?
3. Do you have an hour now, to do it all in one go and delete it? If not, don't start a machine yet.

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** From step 3, when the machine starts, until the machine and its disk have both been deleted. It's only one `t3.micro` and its 8 GB disk, with no public address. At the listed prices found on 30 December 2026, the two together in `us-east-1` are about 0.011 dollars an hour before tax. Forgotten, it's about 8 dollars a month.
- **If I have to leave halfway:** If the machine's running, delete it now by the table and look at the disk as well. If there's time, delete the rest in the order given in “Clean-up”, then take back the permissions. If there isn't, the endpoint, subnet, route table and security groups cost nothing and can be deleted another day. Keep the table and take the permissions back first. When I come back, check the permissions as they are then and add only the ones the clean-up still needs. If I insist on keeping the machine, work out what it costs an hour and write down the day it'll be deleted.
- **Look the next day:** Are the EC2 lines on the bill still going up? Are the machine and the disk in the table really gone?
- The network itself (VPC, subnets, route tables, security groups) has no charge of its own, and neither does the Instance Connect endpoint.
- **We only look at the NAT gateway. We don't turn one on.** It's charged by the hour as long as it exists. With its public address that's about 36 dollars a month, and the data going through is extra. It's one of the commonest surprises on a beginner's bill.
- Prices change, and they differ between Regions. Before starting the machine, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, only do steps 1, 2 and 5, which don't start a machine. Explain steps 3 and 4 with drawings, and write down that we didn't do them.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| Start | Two permissions | `AmazonEC2FullAccess`, `practice-network-CODE` | They have no ID, so write the names |
| 2 | Subnet | `practice-private-CODE` | Starts with `subnet-` |
| 2 | Route table | `practice-private-CODE` | Starts with `rtb-` |
| 3 | Two security groups | `practice-door-CODE`, `practice-app-CODE` | Both start with `sg-` |
| 3 | Endpoint | `practice-door-CODE` | Starts with `eice-` |
| 3 | The machine and its disk | `practice-app-CODE` | Start with `i-` and `vol-` |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

There's no code in this topic. It's done in the console, in the Region `us-east-1`. Before step 1, the practice identity needs two more permissions for a while. To add them, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first). **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start.

| Permission added for now | Why | When to take it back |
|---|---|---|
| `AmazonEC2FullAccess` | Looking at the network and changing it, starting the machine, deleting | Once everything in the clean-up is confirmed deleted |
| Inline policy `practice-network-CODE`, shown below | Connecting from the web page to a machine in the private subnet. Only allows starting a `t3.micro`. Doesn't allow making a NAT gateway | The same |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ec2-instance-connect:OpenTunnel",
      "Resource": "arn:aws:ec2:us-east-1:*:instance-connect-endpoint/*"
    },
    {
      "Effect": "Allow",
      "Action": "ec2-instance-connect:SendSSHPublicKey",
      "Resource": "arn:aws:ec2:us-east-1:*:instance/*",
      "Condition": { "StringEquals": { "ec2:osuser": "ec2-user" } }
    },
    {
      "Effect": "Allow",
      "Action": "iam:CreateServiceLinkedRole",
      "Resource": "arn:aws:iam::*:role/aws-service-role/ec2-instance-connect.amazonaws.com/*",
      "Condition": { "StringEquals": { "iam:AWSServiceName": "ec2-instance-connect.amazonaws.com" } }
    },
    {
      "Effect": "Deny",
      "Action": "ec2:RunInstances",
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": { "StringNotEquals": { "ec2:InstanceType": "t3.micro" } }
    },
    {
      "Effect": "Deny",
      "Action": "ec2:CreateNatGateway",
      "Resource": "*"
    }
  ]
}
```

If yours is the new kind of account that signs in with Google or GitHub, you don't add these two. Use your own identity. That also means the last two safety catches aren't there, so look twice before you click. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) Where do you look to tell whether a subnet is public or private?
2. (Step 4) A machine in the private subnet wants to download updates. What would you add, and why don't we add it here?
3. (Step 5) What's the best source to put in the database's security group?

### Goals

- Open a route table and say whether a subnet is public or private.
- Connect from the web page to a machine with no public address, and say which way you got in.
- When you can't connect, check the route, then the address, then the security group.

### Leave out

Building your own VPC from nothing, the details of network ACLs, VPNs, connecting several VPCs, IPv6.

### References

AWS, public and private subnets: <https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html>

AWS, what's in the default VPC: <https://docs.aws.amazon.com/vpc/latest/userguide/default-vpc-components.html>

AWS, security group rules: <https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html>

AWS, NAT gateways: <https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html>

AWS, the gateway endpoint for S3: <https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html>

AWS, making an Instance Connect endpoint: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/create-ec2-instance-connect-endpoints.html>

AWS, connecting to a machine with it: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-using-eice.html>

AWS, how to set its security group: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/eice-security-groups.html>

AWS, the permissions it needs: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/permissions-for-ec2-instance-connect-endpoint.html>

AWS, deleting it: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/delete-ec2-instance-connect-endpoint.html>

AWS, deleting a subnet: <https://docs.aws.amazon.com/vpc/latest/userguide/subnet-deleting.html>

Prices, EC2: <https://aws.amazon.com/ec2/pricing/on-demand/>

Prices, NAT gateways and public IPv4: <https://aws.amazon.com/vpc/pricing/>

Prices, disks: <https://aws.amazon.com/ebs/pricing/>

Safety check (2026-12-30), looking up who made what: <https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html>

Checking the disk after terminating: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the default network that's already in the account, and find the line that connects it to the internet | You can say where to look for the default VPC, the subnets and the route table, and point to the line that leads outside |
| 2 | Make a subnet and a route table, so that there's one private piece | The route table the new subnet uses has only the `local` line |
| 3 | Start a machine with no public address in the private piece, and connect to it from the web page | The machine's public IPv4 is empty, and still you see a prompt that starts with `ec2-user@` |
| 4 | Prove it can't get out, then work out what it would cost to let it | A request to a site outside times out. You can say why, and you've written down roughly what a NAT gateway costs a month |
| 5 | Draw the network for the weekend school's enrolment site, and mark who can get to whom | The database isn't public, and its source is the back end's security group, not a range of addresses |
| 6 | Delete everything and take the permissions back | You've checked every item in the clean-up and pasted the results |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today. Do the first six as the practice identity, in the Region `us-east-1`. Keep to this order, because in another order they won't delete.

- **The machine:** Match the `i-` ID, then Instance state, Terminate (delete). It only counts when the state says Terminated.
- **The disk:** Under EC2, Volumes, the `vol-` ID in the table has to be gone. If it's still there, match the ID and delete it. Leave other disks alone.
- **The endpoint:** Under VPC, Endpoints, delete it only if all three match: the type is EC2 Instance Connect Endpoint, the ID is the one in the table that starts with `eice-`, and the subnet is the one made this time. The menu says Actions, Delete VPC endpoints, and that's the right one. Anything starting with `vpce-` is another kind, so leave it even if the name's the same. It takes a few minutes, and it only counts when it's gone from the list. It costs nothing, but the subnet below can't be deleted until it is.
- **The security groups:** Match the `sg-` IDs. Delete `practice-app-CODE` first and then `practice-door-CODE`. The first one's rule mentions the second, so the order matters.
- **The subnet and the route table:** Match the IDs. Delete the subnet `practice-private-CODE` first, then the route table with the same name. Leave the default VPC, its subnets and the main route table alone, since later topics use them.
- **NAT gateways and fixed IP addresses:** Under VPC, NAT gateways and Elastic IPs. We made neither this time, so a look is enough. If there's something there, it isn't from this time. It may be costing money, and somebody may be using it, so write it down, ask, and don't delete it.
- **Look again from somewhere else:** Search for AWS Global View in the administrator window, and look at Instances, Volumes, NAT gateways and Elastic IPs in all Regions. The ones in the table all have to be gone. If you don't recognise something, write it down and don't delete it. It won't open in a Firefox private window, so use Chrome, Edge or Safari.
- **Take back the permissions:** Once all that's confirmed, in the administrator window, remove `AmazonEC2FullAccess` from the practice identity and delete the inline policy `practice-network-CODE`. What's left should be the same as what you copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws ec2 describe-vpcs --region us-east-1` in CloudShell in the practice window. It should have no permission (`UnauthorizedOperation`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the EC2 lines. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

There'll be a new `AWSServiceRoleForEC2InstanceConnect` in the list of IAM roles. AWS made it automatically for that endpoint. It costs nothing, so leave it there. Another endpoint may be using it too.

### Tutor notes and answer key (for the AI only)

**Step 1**

In a new account, AWS has already laid out a network, and the machine from the last topic lived in it. A VPC is my own piece of network. A subnet is one part of it, and each is in one Availability Zone. A route table says which way to go for each place. Hints in order: search for VPC in the console, and under Your VPCs find the one marked Default. Open any one under Subnets and look at Route table. Of the two lines, one goes to `172.31.0.0/16` and says `local`. See where the other goes, and by what.

If there's no default VPC, one can be made from Actions under Your VPCs (Create default VPC), and it costs nothing. Put it in the table as well. Later topics use it, so it isn't deleted this time.

Ask before moving on: If you deleted the `0.0.0.0/0` line, what would happen to machines in this subnet? (Only think about it. Don't delete it.)

Listen for: `0.0.0.0/0` is “everywhere else”, and it goes by the internet gateway that starts with `igw-`. Without that line nobody gets in from outside, and nothing inside gets out. A subnet with the line is public and one without it is private, whatever it's called.

**Step 2**

Private isn't a switch. It's one line of directions that isn't there. Search for this time's name under subnets and route tables first, and only start if neither has it. Put each ID in the table as it's made.

Tell me only what's needed. Make a subnet in the default VPC called `practice-private-CODE`, with the address range `172.31.128.0/24`. Then make a route table with the same name and associate it with this subnet. Neither one costs anything.

See which Availability Zone to use first: EC2, Instance Types, `t3.micro`, Networking lists the zones that have it. Choose one of those when making the subnet, and don't leave No Preference. Otherwise it may land in one that can't start a `t3.micro`, and it'll all have to be taken apart and done again. A `/24` is 256 addresses, and that's all we need to say about it here. If it says the range overlaps, use `172.31.129.0/24`.

Hints in order: subnets and route tables each have a Create button, and both use the default VPC. The association is on the route table's Subnet associations tab. Go back to the subnet and see whether its Route table is now the new one.

Ask before moving on: Which table does a subnet use if you don't associate one? Would it still be private?

Listen for: It uses the main route table. In the default VPC that one leads to the internet, so if I forget the association it's still a public subnet.

**Step 3**

The room at the back has no door to the street, but the owner has to get in somehow. An Instance Connect endpoint is an inside door in my own network. I come to it with my AWS identity and go on from there to the machine, so the machine needs no public address.

Before starting anything, have me say once more what's charged for and how to delete it, and only start when I agree. Look the price up on the spot at the same time.

Tell me only what's needed. Two security groups: `practice-door-CODE` for the endpoint, with no inbound rules at all, and `practice-app-CODE` for the machine, with just one, port 22 from the security group `practice-door-CODE`. Then make the endpoint `practice-door-CODE`, and then start the machine `practice-app-CODE`. Search for this time's name under security groups, Endpoints and Instances before making anything. Put each ID in straight away. If nothing comes back, look in the list before making it again. Names can be the same, so check the VPC, subnet and security group IDs against the creation record. For the endpoint only this time's `eice-` counts, and match the machine and the disk by ID as well.

Hints in order: VPC, Endpoints, Create, with the type EC2 Instance Connect Endpoint, the security group `practice-door-CODE` and the subnet `practice-private-CODE`. Put the `eice-` ID in the table as soon as it appears. It takes a few minutes to become Available. For the machine, Amazon Linux 2023, `t3.micro`, no key pair. Click Edit in Network settings, choose the subnet `practice-private-CODE`, set Auto-assign public IP to Disable, and choose the existing security group `practice-app-CODE`. Then Connect, EC2 Instance Connect, Connect using a Private IP, and choose that endpoint.

If making the endpoint says there's no permission, see whether the inline policy has the part with `iam:CreateServiceLinkedRole`. A VPC can have only one endpoint of this kind, so look at Endpoints first. If there's one already that wasn't made this time, don't delete it and don't borrow it. Explain steps 3 and 4 with drawings instead, and write down that we didn't do them.

Ask before moving on: The machine's security group doesn't let in a single public address. How did you get in?

Listen for: The practice identity's permission opens the endpoint first. The endpoint goes to the machine wearing the security group `practice-door-CODE`, and the machine lets in only that. Somebody without the permission can't get in, even if they know the address.

**Step 4**

I can get into this machine. Now it's the machine's turn to go out. Have me guess first, then run `curl -m 5 -I https://aws.amazon.com` on that machine. `-m 5` means wait at most five seconds. A security group has a memory: if something's allowed out, the reply is let in automatically. This machine's security group allows it out and it still can't get out, so the security group isn't the reason.

Hints in order: with the security group ruled out, what else decides which way to go? Go back to the private route table. Open the NAT gateway price page and multiply the hourly price by 730 to get a month.

Ask before moving on: At a company, the machines in the private subnet all need updates. What do you do?

Listen for: There's no line leading to the internet. The usual way is a NAT gateway in a public subnet, so those inside can go out and those outside can't come in. The listed price on 30 December 2026 is about 0.045 dollars an hour, so about 36 dollars a month with the public address, plus about 0.045 dollars for each GB. If it's only reading and writing S3, the free gateway endpoint for S3 will do, and there's no need for NAT.

Don't have me turn on a real NAT gateway. The permission stops it as well.

**Step 5**

Get the drawing right and the rules can be copied off it. In it are the browser, a load balancer (which greets visitors for the back end), two back-end machines and a Postgres database. The source in a security group can be another security group, meaning “anybody wearing this badge”, so nothing changes when machines or addresses do. Hints in order: sort foyer from backstage first. Which one do strangers need to find directly? Write the port on every arrow. Start from the database and ask backwards: who really needs to get to me?

Ask before moving on: Somebody opened the database's 5432 to `0.0.0.0/0` and says “There's a password anyway”. What do you say?

Listen for: Only the load balancer is in the foyer, open to everybody on 443. The back end is backstage and accepts only the load balancer's security group. The database is backstage too, and accepts only the back end's security group on 5432. Open to everybody means the whole world can try passwords, and if the software has a hole it's exposed directly. The password is the second door. It isn't a reason to take off the first.

**Step 6**

Ask people to leave first, then take out the doors, then the walls. Tell me only what's needed: go through “Clean-up” one item at a time, and for each one say where to look and what I see. Hints in order: if something won't delete, read what it says is still using it. If the machine's only just been terminated, wait a minute or two before deleting the security group. Take the permissions back last.

Ask before moving on: Which of these cost money if you leave them, and which don't? Why delete the free ones as well?

Listen for: The machine and the disk do. The endpoint, security groups, subnet and route table don't, but left there they're doors nobody's looking after, and next time I can't tell which ones matter.

### Quick check answers (for the AI only)

1. Whether its route table has a line to the internet gateway. The name doesn't count.
2. A NAT gateway. It's charged by the hour, tens of dollars a month, which isn't worth it for practice.
3. The back end's security group.

### Common mistakes (for the AI only)

- The subnet's name says private, and nobody associated the new route table.
- Changing the source to `0.0.0.0/0` as soon as it won't connect. Check the route, the address and the security group in that order first.
- Thinking that no public address means perfectly safe. Other machines in the same network can still find it, so the security group still has to be written.

### Explain it back

When a page opens, which layers does the request go through, and who does each one accept? And why put the database in a private subnet at all, if it has a password?

For the AI only: Browser to load balancer, and anybody may. Load balancer to back end, and the back end accepts only the load balancer. Back end to database, and the database accepts only the back end. There's no road from the internet to the database, and its security group accepts only the back end, so even with a leaked password somebody outside can't reach it.

### Next

S3: files and static pages
