---
name: RDS: Postgres looked after for you
line: Somebody else looks after the database. The door key’s still yours.
need: Have done “Networking: public, private and security groups” and know a little SQL
time: 70 min, about 20 of them waiting for it to be made and deleted
out: A Postgres nobody can reach from the internet, which you’ve been inside, made a table in and deleted completely
paid: aws
checked: 2026-12-30
---
## Explanation

There’s a pottery studio above the bike shop that rents out its wheels by the hour. Somebody comes to service the kiln. When a belt goes on one of the wheels, somebody changes it. If the roof leaks, you’re not the one carrying buckets.

If your teapot leans to the left, that’s yours.

Paying somebody to look after a database divides up the same way. RDS is the AWS service that does it, and what’s inside can be Postgres, MySQL or one of a few others. You connect to it and write the same SQL as before.

### What’s off your hands, and what isn’t

| The job | Whose is it |
|---|---|
| The machine breaks and needs replacing | AWS |
| Installing Postgres, putting on small patches | AWS, at a time you choose |
| A backup every day | AWS, and you say how many days to keep |
| How the tables are designed, whether queries are quick | You |
| Who can connect, where the password’s kept | You |
| A `delete` that’s missing its condition | You |

It can’t stop that last one. As far as the database is concerned, it was a perfectly clear instruction.

### Ten past two on a Wednesday

Say there’s a site that sells tickets for a band. At ten past two somebody wants to change one order to “refunded”, and forgets to say which. Four thousand orders, all refunded.

If automatic backups are on, you can ask for the database as it was at nine minutes past. It won’t wind back the one you have, though. It takes the way things were and **makes another, new database**, with a new address. You have to point the back end there, or fish that one table out and carry it back.

So two things have to be done while nothing’s wrong.

- **See how many days of backups are kept.** It can be 0 to 35 days, and 0 means off. Made on the web page, it’s 7 days by default. Made with a command, it’s only 1 day by default ([the official page](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html), looked up on 30 December 2026). If Wednesday’s mistake isn’t noticed until Saturday, one day isn’t enough.
- **Restore it for real, once.** See how long it takes, and what has to change to point at the new one. The day it goes wrong shouldn’t be the first time you’ve tried.

Somebody will say they’ve got a main one and a standby (Multi-AZ), so there’s no need to worry. That’s for when a machine breaks, so another can take over. Delete a row on the main one, and the standby deletes it straight away too. It follows very closely.

### The door’s on the inside

A database should live where nobody outside can walk to it, and only the back end can find it. When you make one, there’s a setting called Public access. Choose No, and it has no public address. Then say in the security group that only the back end’s group may come in on 5432.

With No, you can’t connect from home either. The first time this happens, a lot of people think they’ve got the password wrong. The error tells you which it is. If it waits and waits and then times out, there’s no way through. If it answers at once with `password authentication failed`, you’ve made it to the door, and now it is about the password.

To go in and look at the data, you have to be standing inside the network first, by opening a terminal in there, for example. If you change Public access to Yes to make it easier for yourself, it gets easier for everybody else in the world as well.

### Too many functions, and the line’s engaged

A database can only take so many connections at a time, and the smaller the machine, the fewer. Normally one back end shares a handful between its requests, and that’s plenty.

With Lambda it’s different. When a lot of people come, it opens more copies, and each one goes off and makes its own connection. In the minute the tickets go on sale, several hundred arrive at once, the database can’t answer them all, and it says `too many clients`. The code isn’t wrong and the database isn’t broken. There are just too many calls coming in. The usual answer is to put a switchboard in the middle so everybody shares a few lines. AWS has one of those called RDS Proxy, which is charged for separately.

### Stopped, or deleted, and are you still paying

Take the smallest `db.t4g.micro` with 20 GB of disk. These are listed prices for `us-east-1`, found on 30 December 2026, before tax.

| What you did | What’s still charged | About, per month |
|---|---|---|
| It’s on and nobody uses it | The machine and the disk | 14 dollars |
| Stopped it | The disk, and backups | From 2.3 dollars |
| Deleted it, keeping a final snapshot | Storing the snapshot | Depends on the size |
| Deleted it, keeping no backups at all | Nothing | 0 |

Stopping has a habit of its own. It lasts seven days at most, and then the database starts itself again. It’s afraid of missing too many patches, and you’re afraid of missing the bill. If you won’t need it for a long time, keep a snapshot, delete the database, and make it again from the snapshot later.

There’s a note taped up by the studio door. “Please put the lid back on the clay.” The person who does the kiln can fix nearly anything, but that one they leave to you.

## Topic · RDS: Postgres looked after for you

### Before we start

1. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
2. Can you write a `create table` and a `select`?
3. Do you have seventy minutes now? Making it and deleting it each take ten minutes or so of waiting, and you can't walk away in the middle.

### Cost first

Once I've answered “Before we start”, go through the points below with me. Wait until I've said in so many words “I understand, and the costs are mine” before you begin step 1.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to “Open an account: free credit, budget alerts and MFA” first.
- **Which step might start costing money:** From making the database in step 2 until it's gone from the list, even if nobody uses it. The listed prices for `us-east-1`, found on 30 December 2026, are 0.016 dollars an hour for a `db.t4g.micro` and 0.115 dollars per GB a month for a 20 GB `gp3` disk. Together that's about 0.02 dollars an hour, and less than 0.05 dollars for doing this once, before tax. If it's forgotten, it's about 14 dollars a month, and backups beyond the free amount are extra.
- **If I have to leave halfway:** Go by the table and delete however many things were made. The database first. If it's still Creating and can't be deleted, watch its status and delete it as soon as that's allowed. If it goes into a failed state, write down the error and go to the administrator, and don't keep waiting for Available. Keep an eye on the cost while waiting. Then delete the CloudShell environment and the security groups, and take back this time's permissions last. Clicking Stop doesn't count.
- **Look the next day:** Are the Relational Database Service lines on the bill still going up? Are the database in the table and its backups really gone?
- **Stop isn't delete.** Once it's stopped, the disk and the backups are still charged, and after seven days it starts itself again.
- When it's deleted, a final snapshot and any automated backups that are kept go on costing money. Everything in it this time is made-up places and it doesn't matter if they're lost, which is the only reason we keep neither. If a single row were real, that would be the wrong choice.
- Prices change, and they differ between Regions. Before making it, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, only do steps 1 and 5, with step 1 just talked through. Talk the rest through too, and write down that we didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- The database **isn't open to the internet**. Only made-up data goes in it.
- AWS makes up the database password, and I keep it in my own password manager. **It doesn't get pasted to the AI**, or written in a file.
- Don't ask for my sign-in password, verification codes or keys. Before I paste a result, remind me to cover the account ID and the database's address.

### Keep a record

**Choose a run code first.** It's the date plus three random lower-case letters, such as `1227kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| Start | Two permissions | `AmazonRDSFullAccess`, `practice-rds-CODE` | They have no ID, so write the names |
| 1 | Two security groups | `practice-client-CODE`, `practice-db-CODE` | Two IDs starting with `sg-` |
| 2 | Database | `practice-db-CODE` | The ARN, and the Resource ID starting with `db-` |
| 3 | A CloudShell inside your own network | `practice-inside-CODE` | It has no ID, so write the name |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The folder and the temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write “to check”. Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked “to check” with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

There are no files to make first. The SQL is written in step 3. This time you'll use a special kind of CloudShell that sits inside your own network, called a VPC environment. It can reach the database in there. It has no public address, so in a public subnet of the default VPC it mostly can't get out to the internet. In a private subnet with a NAT gateway it could, but you don't need that here, so don't open a NAT for it. When the session ends, the files in it are gone.

Before step 1, sign in as the administrator in a private browser window (the one you wrote down in step 4 of “Open an account”, not root. If you haven't got one, go back and do that step first).

**First see whether there are any other databases in the account.** Have the administrator open AWS Global View and look at DB instances and DB clusters in every Region that's enabled. If a permission's missing, the page hasn't fully loaded or you can't tell whether it covers everything, count that as not sure and don't begin. If there's even one, don't add the permissions, and just talk this topic through.

If there are none at all, give the practice identity two more permissions for a while. **Before adding anything, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If you've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop. It may be left over from last time, or something else may be using it. Find out before you start.

| Permission added for now | Why | When to take it back |
|---|---|---|
| `AmazonRDSFullAccess` | Making the database, looking at it and deleting it | Once everything in the clean-up is confirmed deleted |
| Inline policy `practice-rds-CODE`, shown below. Change the `CODE` at the end to your own | Making security groups and opening a CloudShell in your own network. It also stops five things: making a public database, a big one or a cluster, changing a database, and deleting a database with another name | The same |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:CreateSecurityGroup",
        "ec2:DeleteSecurityGroup",
        "ec2:AuthorizeSecurityGroupIngress",
        "ec2:RevokeSecurityGroupIngress",
        "ec2:DescribeSecurityGroups",
        "ec2:DescribeSecurityGroupRules",
        "ec2:DescribeSubnets",
        "ec2:DescribeVpcs"
      ],
      "Resource": "*",
      "Condition": { "StringEquals": { "aws:RequestedRegion": "us-east-1" } }
    },
    {
      "Effect": "Allow",
      "Action": [
        "ec2:DescribeDhcpOptions",
        "ec2:DescribeNetworkInterfaces",
        "ec2:CreateNetworkInterface",
        "ec2:CreateNetworkInterfacePermission",
        "ec2:DeleteNetworkInterface",
        "ec2:CreateTags"
      ],
      "Resource": "*",
      "Condition": {
        "ForAnyValue:StringEquals": { "aws:CalledVia": "cloudshell.amazonaws.com" }
      }
    },
    {
      "Effect": "Deny",
      "Action": "rds:CreateDBInstance",
      "Resource": "*",
      "Condition": { "Bool": { "rds:PubliclyAccessible": "true" } }
    },
    {
      "Effect": "Deny",
      "Action": "rds:ModifyDBInstance",
      "Resource": "*"
    },
    {
      "Effect": "Deny",
      "Action": "rds:CreateDBInstance",
      "Resource": "arn:aws:rds:*:*:db:*",
      "Condition": { "StringNotEquals": { "rds:DatabaseClass": "db.t4g.micro" } }
    },
    {
      "Effect": "Deny",
      "Action": "rds:CreateDBCluster",
      "Resource": "*"
    },
    {
      "Effect": "Deny",
      "Action": "rds:DeleteDBInstance",
      "NotResource": "arn:aws:rds:us-east-1:*:db:practice-db-CODE"
    }
  ]
}
```

The first one is very big and allows almost everything in RDS. The second only stops the five things written in it. Others can still be done, such as restoring a bigger database from a snapshot, or deleting a snapshot. The last part says that a database in `us-east-1` called exactly `practice-db-CODE` isn't stopped, and everything else is, even one with the same name in another Region. It only goes by the name and can't prove who made it, so still match the IDs before deleting. We haven't tried these guards in a real account.

If yours is the new kind of account that signs in with Google or GitHub, you don't add these and use your own identity, so you don't have the five guards either. Look twice at public access and size, and once it's made, leave Public access alone. Use the Region AWS gave you, and change every `us-east-1` to it.

### Quick checks

1. (Step 2) Public access is No, and there's a security group that only lets in the back end. What does each of them stop?
2. (Step 4) Once RDS has it, which jobs are still yours?
3. (Step 5) You click Stop on the database. Are you still charged?

### Goals

- Make a Postgres that isn't public, and say who can connect to it.
- Connect from inside your own network, make a table, write data and see data that breaks the rules get stopped.
- Know which boxes on the delete page decide whether you go on paying.

### Leave out

Setting up a main one and a standby (Multi-AZ), read-only copies, connection pools, moving data, Aurora.

### References

AWS, making a Postgres and connecting: <https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html>

AWS, the settings when you make a database: <https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_CreateDBInstance.html>

AWS, a database inside your own network: <https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html>

AWS, encrypted connections: <https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html>

AWS, a CloudShell inside your own network: <https://docs.aws.amazon.com/cloudshell/latest/userguide/using-cshell-in-vpc.html>

AWS, the permissions it needs: <https://docs.aws.amazon.com/cloudshell/latest/userguide/aws-cloudshell-vpc-permissions-1.html>

AWS, stopping a database: <https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html>

AWS, deleting a database, its protection and its snapshots: <https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html>

AWS, RDS for PostgreSQL prices: <https://aws.amazon.com/rds/postgresql/pricing/>

Safety check (2026-12-30), what Global View covers: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/global-view.html>

When a database can be deleted: <https://docs.aws.amazon.com/AmazonRDS/latest/APIReference/API_DeleteDBInstance.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make two security groups, one for whoever connects and one for the database | The database's has just one rule: 5432, with the other security group as its source |
| 2 | Make the smallest Postgres, not public | The status is Available, and Publicly accessible says No |
| 3 | Connect from inside your own network, make a table, write two rows, and try one that breaks the rules | You can see two rows of places. For the one that broke the rules, you guessed first, then tried it, and can say why |
| 4 | Connect from somewhere outside the network, then sort out who looks after what | You guessed first, then tried it. You can say whether it connects and which layer decided. You can tell AWS's jobs from yours |
| 5 | Delete everything and take the permissions back | You've checked every item in the clean-up and pasted the results |

### Clean-up

Step 5 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the “Keep a record” table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write “to check” and don't delete it today. Do the first four with the practice identity, in the Region `us-east-1`.

- **The database:** RDS, Databases, open it, and under Configuration match the ARN and the Resource ID with the table. Only go on if both are the same. If a table was made, check that all that's in there is this time's made-up `seats`. If we never connected or made a table, matching IDs are enough. Then Actions, Delete, and look at three places. **No** final snapshot. **Don't** retain automated backups. Then type what it asks for to confirm. Is the button greyed out? Look at the database's status and the permissions first, then at whether deletion protection's really on. Only if both IDs still match and the protection is on, have the administrator check there's no other change waiting, then turn off the protection for this one database and nothing else. Don't apply other changes along the way. It's only done when you go back to the same Region, the page refreshes properly and the database is gone from the list.
- **The backups:** Look under Manual in RDS, Snapshots, and under Retained in Automated backups. Neither has anything from this time. Leave other snapshots alone.
- **That CloudShell:** On the tab called `practice-inside-CODE`, Actions, Delete. If it stays, it keeps hold of the security group and the next one can't be deleted.
- **The security groups:** Match the `sg-` IDs. Delete the database's `practice-db-CODE` first, then `practice-client-CODE`. The first has a rule that mentions the second, so the order matters. If it says one's still in use, wait a few minutes and try again.
- **Look again from somewhere else:** Search for AWS Global View in the administrator window and look at DB instances, DB clusters, Security groups and Network interfaces in all Regions. Everything in the table is gone. If you don't recognise something, write it down and don't delete it. It won't open in a Firefox private window, so use Chrome, Edge or Safari.
- **Take back the permissions:** Once all that's confirmed, in the administrator window, remove `AmazonRDSFullAccess` from the practice identity and delete the inline policy `practice-rds-CODE`. What's left should be the same as what you copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws rds describe-db-instances --region us-east-1` in an ordinary CloudShell. It should have no permission (`AccessDenied`). Then sign out as the administrator.
- **The password:** Delete the entry in the password manager as well. It doesn't open anything any more.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Relational Database Service lines. Whether something's been deleted is decided by what you see in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.

The first time RDS is used, it makes a role called `AWSServiceRoleForRDS` by itself. It costs nothing and can stay. Making a database in the console may also leave a subnet group whose name starts with `default-vpc-` (under RDS, Subnet groups). All it does is remember which subnets a database can go in. That costs nothing either, and does no harm if it stays.

### Tutor notes and answer key (for the AI only)

**Step 1**

Decide who may come in before you build the house. Search for this time's names under Security groups and under RDS, Databases, and only start if neither has them. After making each security group, put its `sg-` ID in the table.

Tell me only what's needed: make two security groups in the default VPC. `practice-client-CODE` is for whoever connects, and has no inbound rules at all. `practice-db-CODE` is for the database, and only lets in 5432, with the first security group as the source. Security groups cost nothing.

Hints in order: they're under Security groups on the left in the EC2 or VPC console. Make `practice-client-CODE` first, or the second one can't choose it. In the source box, search for `sg-` or the name, and don't put in an address.

Ask before moving on: Why not put in your own computer's IP address?

Listen for: It's the back end that should connect to the database, not anybody's home computer. A home address changes. And when a machine with this security group is replaced, the rule doesn't have to change.

**Step 2**

If you install a database on a server yourself, you're also the one who gets up at night to mend it. RDS is asking AWS to look after it. Before turning it on, have me say once more what's charged and how to delete it, and only go on when I agree. Look the price up on the spot at the same time. Look at RDS, Databases once more. If there's another database now, stop, find out whose it is, and just talk the rest through.

Tell me only what's needed: RDS, Create database. Not Easy create, but the way that shows every setting. The engine's PostgreSQL, with the smallest template (Free tier on the free plan, Sandbox on the paid plan), one instance, called `practice-db-CODE`. For the credentials choose Self managed, and tick Auto generate a password. Managed in AWS Secrets Manager beside it is charged for separately, so not that one for practice.

Have me check these one at a time before I click create: `db.t4g.micro`. 20 GB of `gp3`, with storage autoscaling off. Public access is No. The password's Self managed. The only security group is `practice-db-CODE`, with `default` taken off. Deletion protection isn't ticked. Enhanced monitoring is off.

Hints in order: Easy create chooses the security group for you and you can't see which, so we don't use it. The password's shown once, under View credential details, so put it in the password manager at once. If I didn't save it in time, change it with Modify in the administrator window. If it says no permission, see whether public or another size was chosen. That's the guard stopping it.

After clicking create, don't wait for it to finish. Open it while the status is still Creating, and put the ARN and the Resource ID from the Configuration page in the table. If nothing comes back, or it isn't in the list, don't click create again. Have the administrator find this time's CreateDBInstance event and trace it by account, Region, identity and database name to the two IDs. If it can't be found, mark it “to check” and keep an eye on the cost. Making it takes ten minutes or so. While waiting, do the half of step 4 about whose job is whose.

Ask before moving on: Public access is No, and there's the security group that only lets in the ones who connect. Wouldn't one of them be enough?

Listen for: With No, the database has no public address, and from outside you can't even find the door. The security group decides who may knock, and everybody goes past it, from outside and from inside. Even with Yes, nobody outside gets in as long as the security group doesn't let them. But the day a rule's written too wide, the whole world can start trying passwords. With only No and no thought for the security group, any machine in the network that's been broken into can try. Each stops something different, and if one's wrong there's still the other.

**Step 3**

The database is in the back room, so first you have to be in the house. Tell me only what's needed: click the plus in CloudShell, choose Create VPC environment, call it `practice-inside-CODE`, with the default VPC, any one subnet and the security group `practice-client-CODE`. Check first that nobody's using the name. Put the name, VPC, subnet and security group IDs in the table, and after reconnecting only use it if they all match. Then connect with `psql`.

I haven't seen this command before, so just give it to me: `psql "host=DATABASE_ADDRESS port=5432 dbname=postgres user=postgres sslmode=require"`. The address is under Endpoint in the database's details. It'll ask for the password, and nothing shows on the screen while I type. `sslmode=require` means the connection has to be encrypted. To also check that the other side really is the right database, use `verify-full` with AWS's certificate, which is what a real back end should use.

Once I'm in, have me write these myself: a `seats` table where the time slot's the primary key, and the number left can't be empty or below 0. Put in 3 for Saturday morning and 0 for Sunday afternoon. Then take 1 off Sunday afternoon, guessing first what'll happen.

Hints in order: if there's no answer at all, it's mostly the security group, so see whether this CloudShell has `practice-client-CODE`. For “can't be below 0”, use `check`. `\q` gets you out, and `\dt` shows the tables.

Ask before moving on: The back end already says nobody can enrol when it's full. Why should the database stop it too?

Listen for: `create table seats (slot text primary key, remaining int not null check (remaining >= 0));`. Taking off 1 gives an error about breaking a check constraint, and the data doesn't change. Two people enrolling at the same moment, a mistake in the back end, somebody changing the data by hand: in the end they all have to get past the database.

**Step 4**

Go somewhere else and connect again with the same command. Tell me only what's needed: go back to the ordinary CloudShell and use the same command with `PGCONNECT_TIMEOUT=5` in front, so it only waits five seconds. Guess first, then run it.

Hints in order: think first about whether this ordinary CloudShell is in your network. When the database's address is looked up, is the answer a public one or an inside one? `getent hosts DATABASE_ADDRESS` shows you. Then think about whether the security group knows this machine.

Next have me sort out whose job these six are, AWS's or mine: replacing a broken machine, putting on system patches, a backup every day, a slow query, who has the password, testing that a backup can be restored.

Ask before moving on: There are automatic backups. Why still try restoring one yourself?

Listen for: The lookup gives an inside address, which can't be reached from outside, so it times out. The first three are AWS's and the last three are mine. I also decide when the patches and backups happen and how many days are kept. If you've never tried restoring a backup, you don't really know whether you have one, or how long you'd be down.

**Step 5**

There are two options hiding on the page where you delete the database that go on costing money. Tell me only what's needed: go through “Clean-up” one item at a time, and for each one say where to look and what I see. Hints in order: the database first, then the CloudShell environment, and the security groups last. If deletion protection's on, turn it off first. The permissions go right at the end.

Ask before moving on: This time we keep neither kind of backup. If it were a company's database, what would you choose?

Listen for: Whoever's responsible for it decides whether it gets deleted, and nobody answering doesn't mean nobody wants it. If it really has to go, keep a final snapshot, and try restoring it first. The practice data is made up and would only go on costing money, and that's why neither was kept.

### Quick check answers (for the AI only)

1. The first gives it no public address. The second decides who can connect, from outside and from inside.
2. Whether the tables and queries are any good, who has passwords and permissions, how many days backups are kept, and trying a restore.
3. Yes. The disk and the backups are still charged, and after seven days it starts itself again.

### Common mistakes (for the AI only)

- It won't connect, so Public access gets changed to Yes and 5432 gets opened to everybody.
- `default` is still among the security groups, and you think you're only letting in one.
- Keeping a final snapshot out of habit when deleting, and finding out a month later that it's still being charged.

### Explain it back

When would you install Postgres on EC2 yourself, and when would you use RDS? And if somebody asked how you keep a production database safe, what would you tell them?

For the AI only: Mostly use RDS, since somebody looks after the patches, the backups and the machines. Install it yourself if it needs an unusual extension or complete control, or if the price really matters and somebody knows how to look after it. To keep it safe: no public address, only the back end's security group can connect, the connections are encrypted, and I've tried restoring from the backups.

### Next

Where to keep secrets
