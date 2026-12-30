---
name: The same ideas on Azure and SageMaker, under other names (ideas only)
line: You know your way round Bedrock. You open the menu in Azure, and there isn’t a word on it you recognise.
need: Know what RAG, an agent and guardrails are each for
time: 40 min
out: A table of names with dates on it, and three places where the names match and the thing doesn’t
checked: 2026-12-31
---
## Explanation

Gemma moved from Leeds to Brisbane, and in the first week she went to the greengrocer’s for a couple of red peppers.

They didn’t do peppers, he said. There was a great shiny heap of them right by his elbow. The sign said capsicums.

### It’s the same vegetable

The things you need for building with AI are there in everybody’s cloud. There’s somewhere to call a model, somewhere to put your documents so it can look things up, somewhere to run an agent. There are guardrails, tests and records. Once you know one cloud, most of what you have to learn in the next is names.

So don’t learn the names by heart. Write down in plain words what it is you want. “A sentence goes in, a sentence comes out.” “Answers from our own documents, and shows where it got them.” Take that list with you, and you’ll be quicker than going round asking everybody for “Knowledge Bases”.

This is what the official pages said on 30 December 2026:

| What you want done | On AWS | On Azure |
|---|---|---|
| Call models from different makers | Bedrock | Foundry Models, in Microsoft Foundry |
| Answer from your documents | Bedrock Knowledge Bases | Foundry IQ |
| Run an agent | Bedrock AgentCore | Foundry Agent Service |
| Stop what shouldn’t be said | Bedrock Guardrails | Guardrails, in Foundry |
| Get the text out of forms and receipts | Textract | Document Intelligence |
| Give a program an identity, not a key | IAM roles | An identity in Entra ID, plus the roles it’s been given |

### Signs get changed

This table will go off, and it won’t take long.

What’s in the Foundry IQ box was called Azure AI Search not long ago, and plenty of articles and job ads still call it that. In the new portal’s list of features it was still marked as a preview, so whether you may use it for customers is a separate question. Foundry itself has changed its name twice. It was Azure AI Studio, and then Azure AI Foundry. The official site has a whole section that lists the old names next to the new ones.

So when you copy down a name, put next to it what day you saw it. And when somebody says “we use Azure AI Search”, you know what they mean, and that’ll do. There’s no need to put them right.

### Same name, different thing

This kind’s worse. On the Friday Gemma went to the fish and chip shop and asked for half a dozen scallops. She sat down with them on the wall outside and bit into one. It was a slice of potato in batter. In Brisbane, that’s a scallop.

SageMaker’s one of those. In anything from before 3 December 2024, SageMaker is the place for training models and running them. That’s now called SageMaker AI. On the same day, the name SageMaker went to something else, a platform that puts data, analytics and AI in one place. When you read something about SageMaker, look first at which year it was written.

### If there’s Bedrock, why is there a SageMaker AI as well?

One’s going out to eat, and the other’s renting a kitchen.

With Bedrock, the models are ready. You order, it comes to the table, you pay for what you had, and you never see the stove. For answering questions and building agents, that’s as far as most companies need to go.

SageMaker AI gives you the kitchen. You bring your own data and do your own training. When it’s done, you choose how big a machine to put it on, and you look after the versions yourself. Say you want to forecast how many boxes will arrive at each warehouse next week. That isn’t a chat. It takes a model of your own, so that’s where you go. The price is that as long as the stove’s on, you’re paying, and somebody has to know how to cook.

There are doors between the two. SageMaker AI has a cupboard of ready-made open models as well, called JumpStart. And some open models you’ve tuned yourself can be moved over and used in Bedrock.

### Three places where the names match and the thing doesn’t

**How you ask for a model.** In Bedrock, you write the model’s ID. In Azure, you make a deployment first and give it a name, and from then on you write the name you made up. So if the code says `model="chat-main"`, you can’t tell which model that is. You have to go and look at the deployment.

**Where it’s processed.** When you deploy in Azure, you choose a type. With a Global one, what you send may be processed in any region that has the model. If it has to stay in one place, you need one of the other types, and new models often get there later. Bedrock can work across regions as well. If your company says data mustn’t leave the country, ask about this one first. The names can wait.

**Who gets in.** The idea’s the same. The program gets an identity, and the identity gets just enough permission. But what each role’s allowed to do has to be read again from the beginning. You can’t guess it from the name.

After a year in Brisbane, Gemma could say capsicum without thinking.

She went home for Christmas, stood in front of the stall in Leeds market, and asked for two capsicums. The man looked at her.

## Topic · The same ideas on Azure and SageMaker, under other names (ideas only)

### Before we start

1. Whose cloud have you used, and what did you do there? Having looked at it counts.
2. Is this for a new job, for a new project, or are you just curious?

### Starting code

There's no code to write and no service to turn on, so it costs nothing. Have me make a new note called `cloud-names.md`, with today's date at the top.

The ticket's made up, and so is Northhaven Freight:

```text
NORTH-3  Northhaven Freight, a new customer, is on Azure

The assistant we built for the last customer runs on AWS. Bedrock calls the model,
Knowledge Bases looks things up in the company's documents, Guardrails stops what
shouldn't be said, and it runs in a Lambda with an IAM role.
Northhaven says its data can't leave the place it has chosen.
It also has a model it trained itself, which forecasts every night how many boxes will
arrive the next day. It's thinking of moving that to AWS and would like to know more.

We meet on Friday and need one page: what stays, what changes, what we don't know yet.
```

### Quick checks

1. (Step 2) A tutorial tells you to use Azure AI Search. Is it too old to bother with?
2. (Step 3) What goes in `model` in a request on Azure?
3. (Step 4) You only want a ready-made model to answer questions. Do you need SageMaker AI?

### Goals

- Write down what has to be done first, then look up what each cloud calls it, with the date I saw it.
- Name three places where the names match and the way it works doesn't.
- Say when to use Bedrock and when to use SageMaker AI.

### Leave out

How to sign up, prices, how to do the move, and Google Cloud.

### References

<https://learn.microsoft.com/en-us/azure/foundry/what-is-foundry>
<https://learn.microsoft.com/en-us/azure/foundry/how-to/navigate-from-classic>
<https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/what-is-foundry-iq>
<https://learn.microsoft.com/en-us/azure/foundry/agents/overview>
<https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview>
<https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/endpoints>
<https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types>
<https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/configure-entra-id>
<https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html>
<https://docs.aws.amazon.com/decision-guides/latest/decision-guides/bedrock-or-sagemaker.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | From the ticket, write in plain words the five things the assistant has to do. No product names allowed | Five lines that somebody who has never used a cloud can follow |
| 2 | For each line, find what Azure calls it, check it on the official page and write the date. Then find out what three old names are called now | Five lines, each with a name, a link and a date. All three old names are matched up |
| 3 | Find three places where the names match and the way it works doesn't | One sentence for each: how it is on AWS, how it is on Azure, and what to ask Northhaven first |
| 4 | Four jobs. For each, choose Bedrock or SageMaker AI | A reason for each of the four choices. I can say which two things SageMaker means now |
| 5 | Write the page for Friday, and answer one comment from a colleague | Three parts: what stays, what changes, what we don't know yet. The last one isn't empty |

### Tutor notes and answer key (for the AI only)

Names, dates and what's still a preview change quickly. For every box, have me open the page in the references and see what it says today. If it isn't the same as the answers below, the page is right. Tell me it's changed. Don't go by your own memory either.

**Step 1**

Leave the product names aside, and write down what each one does for us.

An answer: call a model. Answer from the company's documents and say where it came from. Stop what shouldn't be said. Somewhere to run our code. The code uses an identity to make its calls, not a key.

If I write "use Knowledge Bases for RAG", ask: How would you tell the receptionist what that does?

Ask before moving on: Why no names in this step?

Listen for: With a name, I'd go looking for whatever sounds like it, not for whatever does the job.

**Step 2**

One line at a time. As soon as I find it, I write the date.

An answer, as seen on 30 December 2026: Foundry Models. Foundry IQ, still marked as a preview in the new portal's list of features, though its own page says some of its features are generally available. Guardrails in Foundry, where the part for agents is a preview too. Somewhere to run code, such as Azure Functions, or hand the agent to Foundry Agent Service. Entra ID, plus roles.

The three old names: Azure AI Search is now Foundry IQ. Azure AI Foundry is now Microsoft Foundry. Azure AI Services is now Foundry Tools.

If I'm stuck: does it say "preview" anywhere on the page? Whether we may use a preview for a customer is a separate question.

Ask before moving on: A job ad says "experience with Azure AI Search". How do you read that?

Listen for: They want somebody who can do retrieval and answer from company documents. The old name will be around for a long time yet.

**Step 3**

Once the names match, it's very easy to think everything else does.

The three, with answers:

- Asking for a model. In Bedrock, the model's ID. In Azure, the deployment name you made up. Ask Northhaven: Who creates the deployment, and what will it be called?
- Where it's processed. Azure has Global, Data Zone, and types that stay in one geography. Global may process it in any region. Ask: Is "the place we've chosen" a data centre in one city, a country, or a larger area?
- Who gets in. IAM roles and their policies become identities in Entra ID and roles in Azure. Ask: Who's allowed to give out roles?

Ask before moving on: Which of the three questions has an answer that could stop the whole thing?

Listen for: The second. The model we want may not be available yet in the place they allow. So ask that one first.

**Step 4**

Go out to eat, or rent a kitchen?

The four jobs: answer customers on the website. Northhaven's own model, which forecasts boxes every night. Take an open model, tune it on tens of thousands of our own old orders, and choose the size of the machine ourselves. Write a one-line summary of each of two thousand letters every night.

An answer: Bedrock. Then SageMaker AI, since the model's their own. It runs once a night, so use a batch job and don't keep an endpoint on all day. Then SageMaker AI again, and if the architecture's on the supported list, the tuned model can be moved into Bedrock. Then Bedrock, where batches are cheaper. Any other choice with a sound reason counts as right.

SageMaker means two things now. SageMaker AI is for training models and running them. SageMaker is the platform that puts data, analytics and AI together. It changed on 3 December 2024.

While we're here: some features don't take new customers any more. SageMaker Model Monitor is one, and it says so at the very top of its page. Look for that line before you choose.

Ask before moving on: "SageMaker's more professional, so it's better." Is that right?

Listen for: No. If you've got nothing to train yourself, renting a kitchen only gets you more washing-up.

**Step 5**

The people at the meeting want to know whether it can be done and what to ask first. They don't want a list of names.

An answer. What stays: the test questions, the way the prompt's written, how the documents are cut up, and the code that does the marking. What changes: the layer that calls the model, retrieval, the guardrail settings, identity and permissions. What we don't know: where the data has to stay, whether the model we want is available there, whether we may use the parts of Foundry IQ and the guardrails that are still previews, and how big the box model is.

The prompt stays, but the test questions still have to be run again in the new place. It's a different setup, and the scores will move.

Play a colleague and leave only this comment: "They're all big companies, and everything's got a match on the other side. It's only names. Tell the customer two days."

What they've got right is that the jobs are the same, and everything I've learnt still counts. What isn't right is the two days. We haven't asked where the data's processed, and the test questions have never been run over there. What can be promised in two days is a page of clear questions, and the smallest version that runs from end to end.

As the colleague, nod when you hear "ask first where the data's processed", or "the test questions have to be run again".

### Quick check answers (for the AI only)

1. No, it's still worth reading. It's called Foundry IQ now. The ideas are good, but check the buttons and the code against today's pages.
2. The name you gave the deployment, which isn't necessarily the name of the model.
3. Mostly not. Bedrock is enough. Go to SageMaker AI when you have to train something yourself and choose the machines.

### Common mistakes (for the AI only)

- Learning a table by heart with no date on it, and taking it to a meeting six months later.
- Not checking names that came from an AI. What it learnt is often the name before this one.
- Seeing "guardrails" on both sides and thinking they stop the same things.
- Writing "experienced with Azure" in a CV after only matching up names. "Built this on AWS, and know what it corresponds to on Azure" stands up better.

### Explain it back

1. Somebody from Northhaven asks, "You haven't done this on Azure before. Is that all right?" What do you say?
2. You've used Bedrock. How would you do the same thing on Azure?

For the AI only: Say honestly that we haven't. The jobs to be done are the same, and we've got test questions that can show it still answers correctly after the move. I know of three things that are different, and I want to find out where the data may be processed before I promise a date. For the second: the pieces are the same: models, retrieval, guardrails and an identity for the app. On Azure I'd look at Microsoft Foundry and Foundry IQ. First I'd ask where the data may be processed, and then I'd run our test questions again.

### Next

Logs, cost and cleaning up: turn the lights off before you go.
