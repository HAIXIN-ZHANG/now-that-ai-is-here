---
name: What Amazon Bedrock is, and when to use it
line: It’s the same model. Why would anyone go round by AWS to get it?
need: Know what an API is, and that AWS is a cloud
time: 25 min
out: A table of your own for when to use Bedrock and when to call directly
checked: 2026-12-30
---
## Explanation

You’ve been calling Claude’s API directly and getting on fine. Then you start a new job. They’re using Claude there too, but there’s no Anthropic key anywhere in the code and no Anthropic on the bill. What are you using, then, you ask. Bedrock, says the person at the next desk.

So you look it up, thinking AWS must have brought out a model.

### It isn’t a model. It’s the purchasing office

A teacher needs felt-tips. She can go to the newsagent herself, of course. Pick them up, pay, keep the receipt. Once a school gets big enough, though, it has a purchasing office. It’s still the same few shops and the same felt-tips. But the orders all go through one place, and that’s where they know who may buy, how much was bought and whose budget it came from.

Amazon Bedrock is that office at AWS. The models are made by other companies, Anthropic, OpenAI, Meta and Mistral among them, and there are some of Amazon’s own. On 30 December 2026 the official overview said there were more than a hundred. Your code goes to Bedrock and says which one it’d like, and Bedrock passes it on and brings the answer back.

So “we use Bedrock” is only half a sentence. It’s like saying, “Ours come from the purchasing office.” Which felt-tips, you still have to ask.

And don’t expect them to write any better for having come through the office. It’s the same model whichever way you ask it.

### What you get for going the long way round

When you call directly, you deal with the company that makes the model. You have an account with them, a key from them and a bill from them. With Bedrock, you deal with AWS.

For one person with a small tool, that second way’s plainly the longer one. But if a company’s had its systems on AWS for years, it’s the other way about.

- **No new supplier.** A new one means a contract, a file at the accounts department and somebody to look after another key. With AWS that was all done long ago.
- **One place decides who may use it.** Which program and which person can call which model is written into AWS’s permissions. That’s called IAM, and it’s the same one that looks after the databases and the files. When someone leaves, you close one identity and that’s that.
- **The money and the records are together.** What the models cost is on the same bill as everything else at AWS, and you can look up who called what, and when.
- **It’s easy to try another.** With models from several companies behind one door, you can compare them without opening an account at each.

None of that has anything to do with how good the answers are. It’s about whether the people running the place can sleep at night.

### The two shelves aren’t always the same

They’re the same felt-tips, but each counter gets its deliveries when it gets them. A new model may turn up at its own company first and reach Bedrock a while later, or on the same day. One may have a new feature that the other hasn’t got yet. And each sets its own prices.

Bedrock has one more layer, which is Regions. A model that’s there in the eastern US may not be there in another Region, or you may need a differently written name to reach it.

So don’t learn by heart which is cheaper or which has more. It may be right today and wrong next month. On the day you need it, open both pages and look.

### I chose Sydney. So is it in Sydney?

Many people like Bedrock because they’ve got rules about data, which isn’t allowed to leave the country. They write Sydney in the program and stop worrying.

The Region you write down is the door you knock on. Where it goes once it’s inside depends on which of three kinds it is:

| How it’s called | Where the request may be handled |
|---|---|
| In this Region only | In the very Region whose door you knocked on |
| Within one part of the world | In one of several Regions there, all in the US, say, or all in the EU |
| Global | Quite possibly in another commercial Region anywhere in the world |

The last two are called cross-Region inference. It goes wherever there’s room, and the good thing about that is that you’re less likely to be turned away at busy times. You can tell which kind it is by how the model’s ID begins. `us.` or `eu.` is one part of the world, `global.` is all of it, and one with nothing in front mostly stays in the Region. Not every model comes in all three.

For a little page with times tables it doesn’t matter where the sums get done. For medical records it does.

### The windows next door

If all you do is call a model, the two ways do much the same. But Bedrock has a few ready-made things standing next to it:

- **Knowledge Bases** cut up your files and store them, and when somebody asks something, they find the passages that belong to it and have the model answer from those. That’s called RAG, and it’s a fair bit of code to build yourself.
- **Guardrails** stand at both ends. The question’s checked on the way in and the answer on the way out. Card numbers, or things you don’t want it to talk about, can be stopped there.
- **Agents** let a model look things up and do things by itself, step by step. AgentCore is a place made for programs like that. It looks after where they run and what they may touch.

They all save you work, and they all cost extra. And there’s one cost that isn’t on the price page. If you want to move out some day, the few lines that call a model are easy to change. A knowledge base that lives in there has to be built all over again. The more comfortable it is, the deeper the roots.

### Two projects, two roads

Marek teaches primary school and wants a small page that makes up times-table questions. It’s for his own class, a few dozen calls a day. He’s got no AWS account and nobody looking over his shoulder. Calling directly, he’s up and running in half an hour. With Bedrock he’d have to understand accounts, identities and Regions first, and there wouldn’t be one question on the page yet.

A chain of dental clinics wants a tool where staff can ask things. The bookings have been on AWS for years, the IT people look after dozens of identities, and the rules say that nothing may leave a certain part of the world. Opening an account with somebody else now would mean months of explaining. Going through Bedrock, with a way of calling that stays where it should, is simply the next thing along.

Neither of them said a word about which model’s cleverer. Look at what you’ve already got and who you have to answer to, and it mostly settles itself.

If you can’t decide, take the shorter road first. As long as you’re only calling a model, the layer that does the calling is about all you’d have to change later.

## Topic · What Amazon Bedrock is, and when to use it

### Before we start

1. Have you used AWS? Which parts of it?
2. Have you called Claude's or OpenAI's API directly?

### Starting code

No code needed, and no account either. Have me open the first page under “References” and follow along there.

### Quick checks

1. (Step 1) Is Bedrock a model?
2. (Step 2) You use a model on Bedrock. Who sends the bill?
3. (Step 3) What sort of company would rather use it?

### Goals

- Say in a sentence or two what Bedrock is and what it isn't.
- For a particular project, say which way to go and why.

### Leave out

How to get access, how to write the code, and comparing the models.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/endpoints.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html>
<https://aws.amazon.com/bedrock/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | With a food court as the picture, say what Bedrock looks after | I can say whether the models are made by others or by AWS, and what else it gives me |
| 2 | Fill in a comparison: account, key, bill, permissions, which models | Five rows and two columns are filled in, with “look up” where I'm not sure |
| 3 | Choose a way for three projects: my own practice, a small tool for a school, a bank's help desk | Each has a choice, and the reason uses something from the table |
| 4 | Recognise its four parts: calling a model, Knowledge Bases, Guardrails, agents | One sentence each, with the step it saves me |

### Tutor notes and answer key (for the AI only)

**Step 1**

It's like a food court at work. There are dishes from several kitchens, one card pays for them all, and one door lets you in. Bedrock is that row of counters inside AWS. It has Amazon's own models and models from companies such as Anthropic and Meta. It isn't any one of them. Hints: Open the overview and find the sentence that introduces it. See which companies it names. Then see what it lists besides calling models.

Ask before moving on: Someone says, “The model we use is Bedrock.” What's wrong with that?

Listen for: Bedrock is where you get models from. You still have to say which one.

**Step 2**

Calling directly means dealing with the company that makes the model. Going through Bedrock means dealing with AWS: an AWS account, AWS permissions and an AWS bill. When models arrive, which features they have and what they cost can differ between the two, so it has to be looked up at the time. Hints: For permissions, who may use it is called IAM at AWS. The bill comes together with other AWS services. As for models, not every Region has every one.

Ask before moving on: The same model, both ways. Is the price always the same, and are all the features there?

Listen for: Not necessarily. Each has its own prices and features, so look at both before using it.

**Step 3**

Neither way is always right. See what's already there. A company that's on AWS already doesn't need a new contract or new keys, and the logs and permissions join up. If there are rules on which Region data stays in, it can choose one. Hints: What matters most to someone practising? Simple and cheap. Where are the school's systems now? What is a bank most afraid of?

Ask before moving on: You call the address in Sydney. Is it always handled in Sydney?

Listen for: Not necessarily. Cross-Region inference may send the request to another Region to be handled, sometimes within one part of the world and sometimes anywhere. If there are rules, choose the right kind.

**Step 4**

If I only call a model, the two are much the same. What it has extra are the ready-made things alongside. Knowledge Bases are managed RAG, Guardrails check what goes in and out, and AgentCore is for running agents. Managed means less work, a bill, and a harder move later. Hints: How many steps does RAG take if you build it yourself? Which of them does it do for you? Do guardrails check the input or the output? Which one have you no use for now?

Ask before moving on: If you want to move away later, which is the hardest to take along?

Listen for: Just calling a model is the easiest to move. Managed things like knowledge bases and agents are tied to it more closely.

Quick checks: 1. No, it's a service for getting at many models. 2. AWS. 3. One that uses AWS already and has rules on permissions and where data stays.

Watch for going by articles from two or three years ago that say you have to apply for each model first, when most can now be used straight away, so go by the official page, and for thinking that answers get more accurate through Bedrock, when the model is the same.

### Explain it back

A colleague asks, “Why don't we use the company's own API directly?” What do you say? And when would you use Amazon Bedrock?

For the AI only: It depends. If we're on AWS already and permissions, bills and logs can all be in one place, it's worth it. For practising by myself, calling directly is simpler. I'd use it when the team already runs on AWS and wants one place for access control, billing and logs across several models.

### Next

Get access: Region, short-term key and budget. Before that, finish opening an account from the AWS list
