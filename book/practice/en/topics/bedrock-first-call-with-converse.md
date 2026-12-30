---
name: Your first call with Converse
line: Change to another model by changing one line.
need: Have access to Bedrock, can run a file with `node` or Python
time: 40 min
out: A small program that can ask different models, and a comparison table
where: bedrock-practice
paid: aws
checked: 2026-12-30
---
## Explanation

The code’s written, and it asks model A. B costs half as much, says your manager, let’s try that. You open the page for B and find that it wants everything in another shape. The instructions go somewhere else, the limit on length has a different name, and the answer’s buried deeper.

It was supposed to be a different model. It’s turned into writing it again.

### One form that they all accept

Every company has its own way of writing a request to its models. Bedrock has models from a good many companies, so if you went by each one’s own way, you’d need a drawer full of forms.

Converse is a general form that Bedrock provides. You fill in its boxes, it turns that into what each model understands, and it turns the answers back into one and the same shape for you. Every model that takes messages in a conversation accepts that form.

It has four boxes:

```js
const request = {
  modelId: process.env.MODEL_ID ?? 'the ID copied from the model catalogue',
  system: [{ text: 'You help at a maths club. Only answer about the club, in two sentences at most.' }],
  messages: [
    { role: 'user', content: [{ text: 'I keep getting fractions wrong. What do I practise first?' }] },
  ],
  inferenceConfig: { maxTokens: 150 },
};

console.log(Object.keys(request).join(', '));
console.log(request.messages[0].content[0].text);
```

It prints:

```text
modelId, system, messages, inferenceConfig
I keep getting fractions wrong. What do I practise first?
```

`modelId` is who you’re asking. `system` has the rules that hold from beginning to end. `messages` is the conversation, back and forth, and if there’s more of it, it goes on at the end. `inferenceConfig` is about how to write, and `maxTokens` is the most it may write.

What people most often get wrong is `content`. You only want to put in a sentence, and it wants an array with a `{ text }` inside. That’s because there needn’t be only text in a message. There may be a picture or a file as well, and each gets a place of its own. Rules go in `system`. Don’t stuff them into `messages`, which is only for what the two sides said.

It runs without `maxTokens` too, and then the model’s own default counts, which is different for each. What it writes costs money, so you’d better set one yourself.

### Sending it is the official package’s job

A real call looks like this. It needs a key and it costs money, so it wasn’t run here:

```js not-run
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
const response = await client.send(new ConverseCommand(request));
```

There’s no line with a key in it, and that isn’t an oversight. The official package looks for it in the environment variables by itself, and if it sees `AWS_BEARER_TOKEN_BEDROCK`, it uses that. If your code never touches it, it can’t print it or commit it by accident either.

In Python the package is called boto3. The boxes have exactly the same names, and you write `client.converse(modelId=…, messages=…)`. According to the official page in December 2026, boto3 has to be 1.39.0 or later to know this kind of key.

### Three things come back: the answer, why it stopped, how much it used

This answer’s made up after the official format, so you can see how to take it apart:

```js
const response = {
  output: {
    message: {
      role: 'assistant',
      content: [
        { reasoningContent: { reasoningText: { text: 'Keeps going wrong, so find the first step that sticks.' } } },
        { text: 'Start with common denominators. Once the bottoms match,' },
      ],
    },
  },
  stopReason: 'max_tokens',
  usage: { inputTokens: 58, outputTokens: 150, totalTokens: 208 },
};

const blocks = response.output.message.content;
const answer = blocks.filter(block => block.text).map(block => block.text).join('');

console.log('Answer in the first block:', Boolean(blocks[0].text));
console.log('Answer:', answer);
console.log('Stopped because:', response.stopReason);
console.log('Read', response.usage.inputTokens, 'wrote', response.usage.outputTokens);
```

It prints:

```text
Answer in the first block: false
Answer: Start with common denominators. Once the bottoms match,
Stopped because: max_tokens
Read 58 wrote 150
```

**The answer’s an array too.** Many examples simply write `content[0].text`, and with a model that only sends one block of text that’s fine. With one that thinks before it answers, the first block may be its thinking, and `text` is empty. Pick out the blocks that have `text` in them and it doesn’t matter who you’re asking.

**Look at why it stopped, and look at that first.** That sentence breaks off at “Once the bottoms match,” and it plainly isn’t finished. `stopReason` admits it: `max_tokens`, cut off at the limit. If it had finished and stopped by itself, it’d say `end_turn`. A person can tell when they’ve only got half a sentence. A program can’t, and will save it in the database. So look at the reason first and use the content after that.

There are a few others, such as `tool_use` when it wants a tool, and `guardrail_intervened` when a guardrail stopped it. For now it’s enough to know them when you see them.

**How much it used** is what the cost’s worked out from, with reading and writing kept apart. It wrote 150 here, exactly the limit, which fits with that sentence. Thinking counts as writing. So sometimes you only get to see half a sentence, and most of those 150 went on thinking.

### Changing the model: same code, new exam

`modelId` comes from an environment variable, so changing the model means changing one line in `.env`. This is where that general form earns its keep.

But only the form’s the same. Their temperaments aren’t. Given the same “two sentences at most”, one keeps to it strictly and another gives you two very long ones. Given the same sum, one gets it right, and another gets it wrong with great confidence.

So before you change, get a few questions ready, ones that you really run into. Have each model answer them, and note whether it’ll do and how many tokens it wrote. If the cheap one gets them all right, use the cheap one. “It runs” only means that it said something back.

Don’t change the ID from memory either. In this Region some models only answer to an ID with `us.` or `global.` in front, so copy it from the model’s page.

### The name of an error is easier to recognise than the rest of it

| Name | Where to look first |
|---|---|
| `AccessDeniedException` | The key, the identity’s permissions, or whether this model’s open to you yet |
| `ValidationException` | The form’s filled in wrongly. `content` isn’t an array, say, or the ID’s wrong |
| `ResourceNotFoundException` | What you’re asking for isn’t here. Look at the ID and the Region |
| `ThrottlingException` | You’re asking too often. Wait a bit and try again |

They don’t always keep to that so neatly, and the same mistake may go by another name with another model. Read the name and the sentence after it to the end, and then do something. Change one thing at a time. If you change two and it works again, you don’t know which to thank.

## Topic · Your first call with Converse

### Before we start

1. Is the bedrock-practice folder still there? Have you made today's short-term key?
2. JavaScript or Python?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- Calling a model is charged by tokens, and what it reads and what it writes count separately. This topic makes about ten calls, all short. Look up the price on the official page at the time, don't quote it from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying?

### Starting code

Carry on in the bedrock-practice folder from the last topic. `.env` has today's key and AWS_REGION in it. Install the official package, one of the two:

```text
JavaScript: npm install @aws-sdk/client-bedrock-runtime
Python: make a virtual environment first, then pip install boto3
```

### Quick checks

1. (Step 1) Why are there several ways to call Bedrock?
2. (Step 3) The answer has stopped. How do you know whether it had finished or had reached the limit?
3. (Step 4) After changing the model, is it enough that the code runs?

### Goals

- Call a model with Converse and understand the answer, the reason it stopped and the usage.
- Change to another model without changing the rest of the code, and compare.

### Leave out

Streaming, tools, pictures and caching.

### References

<https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html>
<https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html>
<https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/javascript_bedrock-runtime_code_examples.html>
<https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html>
<https://aws.amazon.com/bedrock/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at what a request looks like and circle four things on paper: the model, the instructions, the conversation, the limit | I can point to all four and say what each is for |
| 2 | Write `ask`, ask it something and print the answer | There's an answer in the terminal, and no key to be found in the code |
| 3 | Print the reason it stopped and the usage as well. Set the limit to 20 and see what changes | I've seen both `end_turn` and `max_tokens` |
| 4 | Put the model's ID into an environment variable, change to another model and ask the same three questions | The code hasn't changed. There's a table with three rows and two columns that says who answered well and how much they used |
| 5 | Get it wrong three times on purpose: the Region, the model's ID and the key | A line for each error with what I saw and where to look |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Nothing was made in this topic that goes on costing money. Only the calls were charged. The key expires by itself.

### Tutor notes and answer key (for the AI only)

**Step 1**

Each company's models have their own format for requests. Converse is one way of writing them that Bedrock provides, so a different model doesn't need a different format. The four are modelId, system, messages and inferenceConfig. content is an array, because a message can hold more than text. Bedrock also accepts Anthropic's and OpenAI's own ways of writing. If I already have code like that, less has to change. We're learning Converse because it's the same for most models. Hints: Show me this shape: `{ modelId, system: [{ text }], messages: [{ role: 'user', content: [{ text }] }], inferenceConfig: { maxTokens: 200 } }`. Which part has the rules and which the question? Where would the last answer go?

Ask before moving on: Why must you write maxTokens?

Listen for: What it writes is charged by the amount. Without a limit the default decides, and that may be long.

**Step 2**

The official package looks for the key by itself and uses AWS_BEARER_TOKEN_BEDROCK if it finds it. The key isn't written in the code and isn't printed. Hints for JavaScript: `import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime'`. `new BedrockRuntimeClient({ region: process.env.AWS_REGION })`, then `await client.send(new ConverseCommand({ … }))`. The answer is in `response.output.message.content[0].text`. Some models put a block of thinking first, so look for the one with text in it. Run it with `node --env-file=.env ask.js`. Hints for Python: `boto3.client('bedrock-runtime', region_name=…)`. `client.converse(modelId=…, messages=…, inferenceConfig=…)`. The answer is in `response['output']['message']['content'][0]['text']`, and here too, look for the block with text if there's thinking first. Python doesn't read .env by itself, so set those two variables in the terminal first.

Ask before moving on: Who hands the key to AWS? Which line of your code?

Listen for: There's no such line. The official package reads it from the environment variables.

**Step 3**

Besides the text there's a receipt: why it stopped and how much it used. If stopReason is end_turn, it had finished. If it's max_tokens, it was cut off, and an answer that was cut off can't be used as a whole one. Hints: Print response.stopReason and response.usage. Change maxTokens to 20. Ask something that takes a while to answer.

Ask before moving on: What if the answer that got cut off was JSON?

Listen for: It can't be read, or half of it is missing. So look at why it stopped before reading the content.

**Step 4**

Only here do you see what the general form is good for. The code stays the same and the results don't. If I change the model, it has to sit my own exam again. Hints: Add MODEL_ID= to .env and read it in the code. Choose another of Amazon's own from the catalogue and copy its ID. Three questions: a fact, something to rewrite, and one where it ought to say it doesn't know. Some models can't be called directly in some Regions and need an ID with a prefix such as us. in front, so copy what the model's page says.

Ask before moving on: The cheap one does all three well. Do you still need the dear one?

Listen for: No. We'll talk about it again when there's a question it can't do.

**Step 5**

While there's no pressure, get to know a few errors by sight. Read the name and the explanation first and then do something. Get one thing wrong at a time and put it back afterwards. Hints: Change the Region and not the key. Leave a letter out of the model's ID. For the key, copy its line in .env first and keep the copy with a # in front. Then change a few characters in the middle of the original, and put it back afterwards. Only deleting the last two may not show anything.

Ask before moving on: It worked yesterday, and first thing this morning it doesn't. What's your first guess?

Listen for: The short-term key has expired. Make a new one.

Quick checks: 1. Some are there for code that's already written, and one is the same for all sorts of models. 2. Look at stopReason. 3. No, see with my own questions whether the answers are right.

Watch for content written as plain text, when it should be an array with `{ text }` in it, for system written into messages, when it goes separately, and for forgetting `--env-file=.env`. Then the official package looks for another identity, and the error seems to have nothing to do with the key.

### Explain it back

Your boss wants to change to a cheaper model. What do you have to do? And what does the Converse API give you?

For the AI only: Change the ID, run the same set of questions, compare what's wrong and what it cost, and see whether it stops at the limit more often. It gives you one request format for many models, so I can switch models without rewriting the code. I still have to test the answers.

### Next

Put it online with Lambda and a role
