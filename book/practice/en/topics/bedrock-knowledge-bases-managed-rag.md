---
name: Knowledge Bases: managed RAG
line: Put the files in and start asking. So what did it do for you in between?
need: Know what RAG is, have access to Bedrock
time: 60 min
out: A small knowledge base that shows its sources, deleted when you’ve finished
paid: aws
checked: 2026-12-30
---
## Explanation

You had one of those professional organisers in. One afternoon, and the wardrobe, the study and the kitchen were all as neat as a pin, with labels on the boxes.

That evening you need the thermometer.

It’s in one of the boxes for sure, and there’ll be an excellent reason for it.

### What she did for you

Having a model answer from your own files is called RAG. First you find the few passages in the files that have to do with the question, then you put them next to it, and then you let the model write. If you do it yourself, there’s no skipping a step. Read the text out of the file, cut it into pieces, turn each piece into a row of numbers that can be compared by meaning, and store them. When somebody asks, turn the question into numbers too, find the nearest pieces and hand them to the model.

Bedrock’s Knowledge Bases take that whole line of work off you. You give it an S3 bucket with files in it, and it does the reading, the cutting and the storing.

There are two kinds, and you have to choose when you make one:

| Kind | What it’s like |
|---|---|
| Managed: where it’s stored | It sees to that |
| Managed: how it’s cut, which model compares | There are defaults, start with those |
| Managed: good for | Seeing whether it’s any use, without looking after anything |
| Customer-managed: where it’s stored | You choose a vector store and look after it yourself |
| Customer-managed: how it’s cut, which model compares | All up to you |
| Customer-managed: good for | People who already have a store, or want a say in the details |

It really does save you work. And where the organiser put things, you don’t know quite as well as you used to.

### You’ve changed the file, and it doesn’t know

There’s a second version of the rules. You upload the new file to the bucket and ask, and the answer’s still from the first.

What it reads is what it put in order last time. Whether you’ve added, changed or deleted something in the bucket, you have to sync it again. A sync only looks at what’s changed, so it doesn’t start from scratch. But somebody has to press it, or a program does.

It’s the same with deleting. It’s gone from the bucket but nobody’s synced, so it goes on quoting a rule that no longer exists, and it can even show you the source.

### It’s got it wrong. First ask who did

It says: if the hired tent comes back wet, you pay for a new one. You know the rules say it’s enough to dry it.

Don’t start on the prompt just yet. There are two at work in here, one who goes looking and one who writes, and you have to watch them separately. Have it only look first, without writing anything, and see which passages it brings back:

| What it brought back | Whose fault, and what to change |
|---|---|
| The passage about drying it isn’t there | The one who looks didn’t find it. See whether the file’s clear, whether it’s been synced and where it was cut |
| That passage, and an old rule as well | Both are there, and it picked the old one. Take the old file away and sync again |
| Only that passage, and the answer’s still wrong | The one who writes didn’t stick to it. Change the instructions or try another model |

The middle one’s the commonest, and it looks the most like a stupid model. In truth there are two thermometers in the house, and one of them’s wrong.

Each passage comes with a score that says how much it’s like the question. That’s for putting them in order. It doesn’t mean “eighty per cent certain to be right”. And there’s no score that tells you when the answer isn’t in there at all.

### A source is for opening

It can put sources after the answer, this sentence from that file. With a source there it looks very trustworthy.

But a source only says that this passage was in front of it while it was writing. It doesn’t promise that it read it properly. So when you check, open at least a few and read the original. And on a page for users, put the sources where people can click on them, not just a tiny “1”.

A few questions have to be in your test whatever happens, and those are the ones the files don’t answer. The tent people’s rules don’t mention dogs. Then it should say that it isn’t in there, and who to ask.

### Before you put it in, think who’ll be asking

A bucket that isn’t public doesn’t mean that what’s in it won’t get out. A knowledge base goes through the files for whoever’s asking. If the staff pay list’s in the bucket as well, and someone asks what the manager earns, it’s only too happy to help.

So sort it by who’s going to ask. What’s for customers only gets what customers may see. If it has to be all in one, you’ve got to filter by who they are. That’s a job of its own, with tests of its own.

### When you’ve finished with it, go out in order

What’s stored is charged by the month, even if nobody asks. And with every question, the looking and the writing are charged separately. A small one for practice won’t come to much. Forgotten for a year, who knows.

It’s built from several things: the knowledge base, your bucket, the role it made for itself and, with the kind you look after yourself, a vector store as well. Delete the knowledge base, and the rest’s all still there. Make a list and go through it one by one.

## Topic · Knowledge Bases: managed RAG

### Before we start

1. What are the three steps of RAG?
2. Have you used S3? Are you signed in as root or as your practice identity?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- A managed knowledge base is charged every month by how much is stored in it, and again for every search. Having it write the answer costs more, because one question may search several times behind the scenes, and if I choose the model myself, its tokens come on top. This topic puts in three tiny files and searches about ten times. The kind I look after myself needs a separate vector store, and some of those are charged even when nobody uses them, so this topic doesn't choose it. Look up the prices on the official page at the time, don't quote them from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying? If I've been given IAMFullAccess, it has to be taken away again before I go.

### Starting code

Have me make three small files on my own computer, copied word for word:

```text
cancel.txt
Cancelling (updated 1 December): more than 6 hours
before the start, the full fee comes back. Less than
6 hours, half. If you don't come and don't tell us,
nothing.

parking.txt
Parking: there are two spaces outside the door, first
come, first served. On Sundays the primary school
behind us opens its yard for parking as well, free.

papers.txt
Picking up test papers: a teacher marks them, and
they're ready about a week later. Bring the name you
signed up with.
```

The first line of each is the name of the file and doesn't go into it.

Before step 2, get the identities and permissions straight:

- **Practice identity:** stays in the normal window. Making the bucket and the knowledge base, asking, and deleting both are done with this one. The root user can't make a knowledge base.
- **Administrator:** signed in in a private window, with the my-admin from opening the account and not as root. If I haven't got that, go back and make it first. It's only used to give the practice identity permissions, take them back, delete the role and look at the bill.

The practice identity only has permission for Bedrock, so it needs two more for a while. **Before adding them, have me copy the permissions it has now into a table.** Normally that's only AmazonBedrockFullAccess, with AWSCloudShellFullAccess as well if I've done the AWS list, and perhaps IAMUserChangePassword. If there's anything else, stop. It may be left over from last time, or something else may be using it, so find out before we begin.

| Permission for a while | Why, and when to take it back |
|---|---|
| `AmazonS3FullAccess` | To make the bucket, put files in and delete it at the end. Goes back once the bucket is deleted |
| `IAMFullAccess` | Making a knowledge base makes a new role. Goes back as soon as the knowledge base is made |

The second one is big. Whoever has it can give themselves any permission, which is more or less being an administrator, so it's only there for a few minutes. If my account has no root user and only one identity to sign in with, use that one and don't add anything.

Start a “made this time” table too, and fill it in there and then as things are made: the name of the bucket, the names and upload times of the three files, the ID of the knowledge base, the ARN of the role, and the two permissions that were added. In the end only what's in this table gets deleted. I keep the table for myself, and cover the account number before pasting it.

### Quick checks

1. (Step 1) Which steps does “managed” do for you?
2. (Step 4) There's a source next to the answer. Does that make it right?
3. (Step 5) You delete the knowledge base. Are the files in S3 deleted with it?

### Goals

- Make a small knowledge base and check with my own questions whether it finds the right thing.
- Say what's good about managed and what it costs, and delete all of it.

### Leave out

Making one from code, a vector store of my own, permissions on files, pictures and video.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-managed-create.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-agentic-retrieve.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/kb-delete.html>
<https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_manage_delete.html>
<https://aws.amazon.com/bedrock/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Draw the steps a file goes through, from being put in to coming out in an answer | At least five steps, with a ring round the ones it does for me |
| 2 | Make an S3 bucket that isn't public and put the three files in. Write five questions with their answers first | Three files are in the bucket and in the table. One of the questions isn't answered in the files |
| 3 | Make a managed knowledge base, connect it to this bucket and sync | It says available, and the record of the sync shows three files and none that failed |
| 4 | Look first at which passages it finds, then at the answers it writes, once for each of the five | A table: found or not, right or not, source right or not. For the one that isn't there, what it said |
| 5 | Delete everything and take back the permissions | The knowledge base, the bucket and its role are gone and the extra permissions are back, with a screenshot or a list to show it |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see. Delete only what's in the “made this time” table. If the table's lost, a number doesn't match or nobody can say who made something, write “to be checked” and don't delete it today.

- **Knowledge base:** compare the ID and delete this first. Wait until it's really gone from the list before going on.
- **Bucket, look first:** open the one in the table. There should be exactly those three files in it, with the same names and upload times as in the table, no folders and nothing else. If there's one too many or a time doesn't match, stop and find out who put it there.
- **Bucket, then delete:** tick the three files and press Delete. Don't use Empty, which deletes everything without looking at what it is. Then delete the bucket. If the page says it isn't empty, there's still something in it, so go back to the last point. The knowledge base doesn't delete the bucket for me.
- **Role:** change to the administrator window and compare the ARN. Make sure it was made this time and only for this knowledge base. Note the policies whose type is Customer managed, then delete the role.
- **Policies:** once the role is gone, open the policies I noted under Policies in IAM, one by one by their ARN, and see whether any other user or role still has them attached. Delete one only if nobody does and it was made this time. If somebody still has it, it's shared, so leave it and write “to be checked”. If there weren't any, skip this.
- **Extra permissions:** take back only the two added this time. What's left has to be the same as what was copied down at the start. If the bucket isn't deleted yet, don't take back the one for S3.
- **Log group:** this topic doesn't have me make one. If I made one to track down a fault, delete it only if it's in the table and nobody else is writing to it: open CloudWatch in the administrator window and set the top right corner to us-east-1 first. In the wrong Region the list is empty, which doesn't mean it's been deleted.
- Look at the bill as administrator the next day. Some of the figures come later, so look again after two or three days to make sure nothing's still going up. Then sign out.
- A bill of 0 doesn't prove that nothing was charged. Each of the things above has to be gone from its own list. Keep the budget alert.

### Tutor notes and answer key (for the AI only)

**Step 1**

To do RAG yourself you cut up the text, turn the pieces into vectors, store them, search when a question comes, put the passages in the prompt and write the answer. Managed takes care of everything in the middle. There are two kinds. Managed looks after the storage as well. With customer-managed the vector store is yours, and so are its cost and upkeep. AWS recommends the managed kind. Hints: Draw “file” and “answer” first, then fill in the middle. Which steps are done before anybody asks anything? Which have to be done for every question?

Ask before moving on: The rules have changed. You only change the file in S3. Does it know straight away?

Listen for: No, it has to be synced again.

**Step 2**

Questions first, then the knowledge base, or it answers so smoothly that I'll think it's right. The bucket mustn't be public. It isn't by default, so leave that alone. Keep the bucket and the knowledge base in the same Region. Ask first whether the two extra permissions have been added, and as that's done, explain why the second is only there for a few minutes.

Hints: A bucket's name has to be unique in the whole world, so add a string of my own numbers. Before making it, search my list of buckets, and if the name's there, take another. In us-east-1, making a bucket again that's already mine may give no error, and what looks new is really the old one. Open it once it's made, and it should be empty. Upload the three .txt files as they are, and put the name of the bucket, the file names and the upload times in the table. Questions could be: what comes back if I cancel 4 hours before, where can I park on Sunday, when are the papers ready, is there a refund if I just don't come, do you have a group for children.

Ask before moving on: Which one tests whether it makes things up?

Listen for: The one about children. It isn't in the files.

**Step 3**

The root user can't make one, so use the practice identity and check in the top right corner who's signed in. Where to find it in the console changes. When this prompt was written, the managed kind was under Built-in tools in Amazon Bedrock AgentCore. Follow the official page and choose Managed, not the one where you pick your own vector store. Hints: Keep the default, Managed, for the embedding model. Choose Amazon S3 as the data source and point it at my bucket. For permissions, let it make a new service role and don't choose an existing one. Put the role's ARN and the knowledge base's ID in the table, then sync.

If it still says a permission's missing, see which action the error names, and have me add only that one as administrator and take it back afterwards. Don't give it administrator permissions. As soon as it says available, have me go to the administrator window and take back IAMFullAccess before we go on.

Ask before moving on: Why does it need a role?

Listen for: It has to read my bucket, and it needs leave to do that.

**Step 4**

There are two ways to get it wrong: not found, or found and answered badly. So look at them separately. Turn off generating answers first and look only at the passages it finds. Then turn it on, and if a model can be chosen, take a cheap one. When a managed knowledge base writes an answer, one question may call the model and search several times, charged separately, so once for each of the five questions is enough. For the names of the buttons go by the page on the day. If generating answers isn't to be found, look only at the passages, write “not on the page” under “right or not”, and the step counts as done. Hints: Open the knowledge base and find where to test it. For each question, see first whether the top passage is from the right file. Then look at the number next to the answer, open it and compare it with the original.

Ask before moving on: It found the right passage and still answered “the full fee comes back”. What do you change?

Listen for: The side that writes: clearer instructions, or another model. The files and how they were cut can stay as they are.

**Step 5**

What's stored in a managed knowledge base is charged by the month, even if it's very little here. Delete in order, and confirm each in its own list. Hints: When I delete the knowledge base, the page has me type something to confirm. Wait until it's gone from the list. A bucket can only be deleted when it's empty, so follow the clean-up list: compare with the table first, then delete those three files. In the administrator window, find the role in IAM by the ARN in the table, delete it and its policies as the list says, then take back the permission for S3.

Ask before moving on: What happens if you only close the web page?

Listen for: It's all still there and goes on being charged.

Quick checks: 1. Cutting up, turning into vectors, storing and searching, and often putting the results in a better order too. 2. Not necessarily. Open it and compare it with the original. 3. No, I have to delete them myself.

Watch for changing a file without syncing and thinking it's broken, for following an old guide to a vector store of my own and forgetting to delete it, so it's charged all the time, for practising with real company files, when only made-up ones should be used, and for using a bucket that something else uses too and pressing Empty at the end, so other people's files are gone as well.

### Explain it back

When would you rather build RAG yourself than use the managed one? And what does a managed knowledge base do for you?

For the AI only: If I want to decide for myself how to cut and how to search, if with a lot of data it works out cheaper, or if I may want to move it some day. It splits, embeds, stores and searches my documents. I still have to check that it finds the right passage.

### Next

Guardrails: what they catch and what they miss
