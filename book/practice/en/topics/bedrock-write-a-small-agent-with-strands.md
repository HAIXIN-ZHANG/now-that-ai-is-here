---
name: Write a small agent with Strands
line: You don’t have to write the loop any more. The brakes are still yours.
need: Have written an agent loop by hand and made a first call to Bedrock, can read a Python function
time: 55 min
out: A small agent that looks up places and asks before it moves anybody, and a table comparing the two
where: bedrock-practice
paid: aws
checked: 2026-12-30
---
## Explanation

If you’ve ever washed your clothes by hand and then bought a washing machine, you know what it’s up to in there. Water in, rub, water out, and round again. If you haven’t, all you see’s a box that makes a noise.

What it saves you is the rubbing. What mustn’t go in is still your business. The first woolly jumper to come out small enough for a doll had it on the label, too.

A framework for agents is a machine like that. The loop you wrote by hand, ask the model, run the tool, hand back the result, ask again, it turns for you. Strands is one of them, open source and made by AWS, for Python and TypeScript. By default it goes looking for a model on Bedrock, so the key you’ve been using will do.

### Hand it your functions

It’s the tutoring centre again. A parent wants to know whether a test paper’s been marked. First you write a perfectly ordinary Python function:

```python
papers = {"Ravi": "marked", "Ellie": "not marked yet"}


def find_paper(name: str) -> dict:
    """Look up whether someone's paper is marked. Can't change marks.

    Args:
        name: the name they signed up with, for example: Ravi
    """
    if name not in papers:
        return {"error": f"No {name} here, please check the name"}
    return {"name": name, "state": papers[name]}


print(find_paper("Ravi"))
print(find_paper("Rafi"))
```

It prints:

```text
{'name': 'Ravi', 'state': 'marked'}
{'error': 'No Rafi here, please check the name'}
```

The part between the three quotes is usually for your colleagues, and you write it if you feel like it. Given to Strands, it becomes the description for the model. Put a line with `@tool` above the function, and it’ll fetch the rest itself. The name of the function’s the name of the tool, that text is the description, what’s under `Args:` describes the details, and `name: str` gives the type.

When you wrote it by hand, the description and the function were in two places, and it was quite normal to change one and forget the other. Now they’re next to each other, and you have to try a bit harder to forget.

The next piece goes after that one. First put `@tool` above `find_paper`, which also has to be imported from `strands`. It needs a package and a key and costs a little, so it wasn’t run here:

```python
import os

from strands import Agent
from strands.models import BedrockModel

model = BedrockModel(
    model_id=os.environ["MODEL_ID"],
    region_name=os.environ["AWS_REGION"],
    max_tokens=300,
)
agent = Agent(model=model, tools=[find_paper], callback_handler=None)
result = agent("Is Ravi's paper marked?", limits={"turns": 4})
print(result)
```

Write down both the model and the Region. If you don’t, it takes a default model of its own and a default Region. It’ll run all right, but you mightn’t guess whose name’s on the bill.

`callback_handler=None` tells it not to type on your screen while it’s thinking.

### The brake’s one argument, and you have to write it

In a loop of your own, you count how many rounds it may go. Strands has something for that called `limits`. `turns` is the most rounds it may go, and you can also stop it by the number of tokens.

And if you don’t write it? It goes round until it thinks it’s finished. Most of the time that’s two or three rounds. But “most of the time” isn’t something to put in charge of money.

There’s one more detail. It looks at the start of each round whether it’s reached the limit, and doesn’t brake halfway. So the tools it’s asked for in a round still get run, and it may use a little more than you said. It’s good as a railing. Don’t use it as a set of scales.

When it’s stopped, look at `result.stop_reason` first. `end_turn` means it’s finished. `limit_turns` means it’s used up its rounds, and if you print `result`, you may get an empty line, so then you have to find a sentence for the user yourself.

### What was it really doing in there?

The machine goes round with the lid shut. When something comes out pink, you have to be able to open it and look.

In `agent.messages` is the whole back and forth, nothing left out: who asked what, which tool it wanted, with what details, and what came back. It’s laid out as in Converse. A `toolUse` is something it asked for, and a `toolResult` is what your function handed back.

How much it used is in `result.metrics.accumulated_usage`, added up over all the rounds. A little question like “Is it marked?” reads more tokens than you’d think, because in the second round it has to read the whole of the first again, and the descriptions of the tools go along every time as well.

| What you see | Where to look first |
|---|---|
| It didn’t use the tool and made up an answer | Is `@tool` there? Does the description say when to use it? |
| It called the same tool several times | Is the `toolResult` something useless that doesn’t tell it what to change? |
| It stopped with `limit_turns` | Is it going in circles, or does this really need a few more rounds? |
| It says it isn’t authorised | The key’s run out, or the identity lacks the permission for streaming calls |

### Before it does anything, you’re the one who asks

Looking up a paper is fine any time. Changing a mark isn’t. The framework doesn’t know which tool matters. It treats them all alike and runs whatever’s called.

It’s left you a way in, though. Before each tool runs, it calls a function of yours first. There you look at the name, and if it’s one that matters, you stop and ask a person. If they say no, you write down “The user didn’t agree”, the tool isn’t run this time, and that sentence goes back to the model. It’s the same as the “ask first” list you had when you wrote it by hand, just hung in a different place.

What the function itself ought to check, it goes on checking. Is the name right, are there enough places? Don’t expect that one question to catch it all. When people have said yes often enough, the hand’s quicker than the eye.

### Is it still worth writing your own?

With one model, two or three tools and a few rounds, your own few dozen lines are fine, and there’s one thing less to keep up to date. When you start wanting a second kind of counter, another company’s model, and picking up where it broke off, you’ll notice that you’re building a washing machine. Buy one then, and you’ll know which buttons to look at.

The jumper went to the cat downstairs in the end. It fits beautifully.

## Topic · Write a small agent with Strands

### Before we start

1. In the loop you wrote by hand, when does it stop?
2. What does `python3 --version` print, or `python --version` on Windows? Is bedrock-practice still there, and have you made today's short-term key?

### Cost first

Once I've answered “Before we start”, tell me the points below. Wait until I tell you myself that I understand and that I'm paying for it, and only then begin step 1.

- This topic uses my own AWS account. **It does cost money, and I pay the bill.**
- If I have no account yet, or no budget alert, do “Open an account: free tier, budget alerts and MFA” from the AWS list first. If that topic isn't in English yet, take me through it from AWS's own pages: which plan I'm on, MFA on the root user, a separate administrator called my-admin, and a budget alert.
- What the free plan lets me use changes. If the page says I have to upgrade for this, stop and explain it: after that, anything over the credit is really charged. Whether I upgrade is up to me.
- Step 1 calls no model and costs nothing. After that it's charged by tokens, a question takes two or three rounds with one call each, and the whole topic comes to about fifteen calls, all short. Look up the price on the official page at the time, don't quote it from memory.
- **Clean up afterwards.** Whatever it costs because something wasn't cleaned up, I pay as well.
- If I don't want to spend anything, only talk it through, with pictures and questions instead. I can still learn how it works.

While we're working:

- Before we open anything that gets charged, say what it's called, what it's charged by and how it's deleted in the end. Wait for my yes.
- Never ask for my card number, password, codes or keys. Before I paste a result, have me cover up the account number.
- If I have to leave halfway, ask first: delete what's open now, or keep it and go on paying?

### Starting code

Carry on in the bedrock-practice folder. `.env` has today's key AWS_BEARER_TOKEN_BEDROCK, AWS_REGION and MODEL_ID in it. Python has to be 3.10 or later.

Make a virtual environment in this folder and install the official package. The last line downloads it from the internet:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install strands-agents
```

In Git Bash on Windows, the first two are `python -m venv .venv` and `source .venv/Scripts/activate`. If the folder is a Git repository already, run `git check-ignore .env .venv`, and only if both names are printed are they kept out. If one's missing, add a line to .gitignore and run it again. If .env is still missing, it was most likely committed some time ago. Then don't commit anything else yet, stop tracking it with `git rm --cached .env`, and treat any key that was ever in it as leaked.

Create seats.py. For now it's just two ordinary functions:

```python
seats = {"Saturday": 0, "Sunday morning": 4, "Sunday afternoon": 2}
bookings = {"Jonas": "Sunday morning"}


def get_seats(day: str) -> dict:
    """Look up how many places a group has left. Never changes a booking.

    Args:
        day: the group, for example: Saturday, Sunday afternoon
    """
    if day not in seats:
        return {"error": f"There is no {day} group. There are: {', '.join(seats)}"}
    return {"day": day, "seats": seats[day]}


def move_booking(name: str, day: str) -> dict:
    """Move someone to another group. This really changes the booking. Use get_seats first.

    Args:
        name: the name they signed up with, for example: Jonas
        day: the group to move to, for example: Sunday afternoon
    """
    if name not in bookings:
        return {"error": f"There is no booking for {name}"}
    if seats.get(day, 0) < 1:
        return {"error": f"No places on {day}. The booking wasn't changed"}
    old = bookings[name]
    seats[old] += 1
    seats[day] -= 1
    bookings[name] = day
    return {"ok": True, "name": name, "from": old, "to": day}
```

### Quick checks

1. (Step 1) From which parts of the function does @tool take what it tells the model?
2. (Step 3) You want to know what it did on the way. Where do you look?
3. (Step 4) If you don't write limits, when does it stop?

### Goals

- Turn my own functions into tools with Strands, connect a model on Bedrock and get an answer.
- Read which steps it took, how much it used and why it stopped.
- Limit how many rounds it goes, and ask a person before it changes anything.
- Say which jobs the framework does for me and which are still mine.

### Leave out

Remembering the last conversation, several agents, connecting MCP, and running it online.

### References

<https://strandsagents.com/docs/user-guide/sdk/quickstart/python/>
<https://strandsagents.com/docs/user-guide/sdk/model-providers/amazon-bedrock/>
<https://strandsagents.com/docs/user-guide/sdk/tools/custom-tools/>
<https://strandsagents.com/docs/user-guide/sdk/agents/lifecycle-controls/>
<https://strandsagents.com/docs/user-guide/sdk/agents/hooks/>
<https://strandsagents.com/docs/user-guide/migrate/choosing-an-agent-foundation/>
<https://aws.amazon.com/bedrock/pricing/>

Strands changes often. If something here doesn't match, go by what the official page says now.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put `@tool` on both functions, call one directly, then print `get_seats.tool_spec` | Saturday returns 0, the same as without it. I can point out where in the function the name, the description and the details each come from |
| 2 | Write agent.py and give it only `get_seats`. Ask “Are there places on Saturday? If not, what about Sunday afternoon?” | The answer has 0 for Saturday and 2 for Sunday afternoon. It stopped because of `end_turn` |
| 3 | Print `agent.messages` line by line, then the usage | I can count the rounds and the tool calls and see the details. I can say why it used more than an ordinary question |
| 4 | Change the most rounds to 1 and ask the same thing, then change it back to 5 | I see `limit_turns`. The tool did look things up, but there's no proper answer. I can say what the user should be told then |
| 5 | Add `move_booking` and ask a person first. Compare it with the loop written by hand and fill in a table | If I answer n, Jonas is still in Sunday morning. If I answer y, it's Sunday afternoon. Every row in the table says who does it |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- Nothing was made in this topic that goes on costing money. Only the calls were charged. The key expires by itself.
- Leave the virtual environment with `deactivate`. .venv can stay.

### Tutor notes and answer key (for the AI only)

**Step 1**

They're two ordinary Python functions first, and with @tool on them they can still be called directly. The name of the function, the text between the three quotes, each line under Args: and the types all turn into words for the model. If the description's vague, the model will use the tool vaguely. Hints: The first line is `from strands import tool`. @tool goes on the line above def, for both functions. In the terminal: `python -c 'from seats import get_seats; print(get_seats("Saturday")); print(get_seats.tool_spec)'`.

Ask before moving on: What happens if you delete the whole description?

Listen for: It still runs, but only the function's name is left to go by, and the model has to guess.

**Step 2**

Agent takes four things: which model, which tools, the rules, and whether to type while it works. Python doesn't read .env by itself. In this terminal, run `set -a; source .env; set +a` first, which puts its lines into the environment variables. The key isn't written in the code and isn't printed. Write down the model and the Region, or it uses its defaults. Take one of the cheap models of the moment, and check on its page that it supports tool calls and streaming.

Give me this frame, and I fill in the rules and the tools:

```python
import os

from strands import Agent
from strands.models import BedrockModel

from seats import get_seats

model = BedrockModel(
    model_id=os.environ["MODEL_ID"],
    region_name=os.environ["AWS_REGION"],
    max_tokens=400,
)
agent = Agent(
    model=model,
    tools=[],
    system_prompt="",
    callback_handler=None,
)
question = "Are there places on Saturday? If not, what about Sunday afternoon?"
result = agent(question, limits={"turns": 5})
print(result)
print("Stopped because:", result.stop_reason)
```

Hints: `tools=[get_seats]`, the function itself without brackets. For the rules, “Only give numbers the tool found. If it found nothing, say you don't know. Two sentences at most.” `KeyError: 'MODEL_ID'` means that the line above wasn't run in this terminal.

Ask before moving on: Where's the loop?

Listen for: Inside `agent(…)`. It asks the model, runs the tool, hands back the result and asks again.

**Step 3**

Look at what it did, not only at the last sentence. Give me this piece to put at the end:

```python
import json

for message in agent.messages:
    for block in message["content"]:
        if "toolUse" in block:
            use = block["toolUse"]
            print("Wants:", use["name"], json.dumps(use["input"]))
        elif "toolResult" in block:
            print("Got back:", block["toolResult"]["status"], block["toolResult"]["content"])
        elif "text" in block:
            print(message["role"] + ":", block["text"])

print("Used:", result.metrics.accumulated_usage)
```

Every further round, the conversation so far and the descriptions of the tools have to be read again, so what's read grows like a snowball. The usage is added up over the rounds. It may ask about both groups in one round or in two, and both are right. Count what was printed and don't correct me towards one of them. Hints: Each “Wants” should have a “Got back”. Count how often it spoke, and that's the number of rounds. The usage has what it read, what it wrote and the total.

Ask before moving on: The “2” in the answer, which line in this record does it come from?

Listen for: The one where get_seats came back. If there's a number in the answer that isn't in the record, it was made up.

**Step 4**

Have me guess first what the user will see if it may only go one round, and then try. It checks at the start of each round and doesn't stop halfway. So the tools it asked for in the first round are still run, and then it stops. limits only counts for this one question, and the next starts from nothing. Hints: `limits={"turns": 1}`. There's no error, and `print(result)` is most likely empty, so look at why it stopped. Change it back to 5. If it did answer in one round, it probably didn't use the tool, so look in the record for where that number came from.

Ask before moving on: It stopped with limit_turns. What should the program do?

Listen for: Not take a half-finished thing for an answer. Tell the user it hasn't finished looking and that they can try again or ask a person, and keep the record to see whether it was going in circles.

**Step 5**

It may look things up as it likes, but changing somebody's booking needs a yes first. The framework leaves a way in and calls my function before each tool runs. Set event.cancel_tool to a sentence there, the tool isn't run this time, and that sentence goes back to the model. Give me this piece, and I fill in the two lines in the middle:

```python
from strands.hooks import BeforeToolCallEvent


def ask_first(event: BeforeToolCallEvent) -> None:
    if event.tool_use["name"] != "move_booking":
        return
    plan = event.tool_use["input"]
    # Add: say exactly what is going to be done, and ask y or n
    # Add: if it isn't y, set event.cancel_tool


agent.add_hook(ask_first)
```

add_hook has to come before the question. tools needs move_booking too, and the import needs that and bookings. Change the question to “I'm Jonas. I can't come on Sunday morning, please move me to Sunday afternoon.” Print bookings at the end. Hints: `answer = input(f"Move {plan.get('name')} to {plan.get('day')}? (y/n) ")`. `if answer != "y":`. `event.cancel_tool = "The user didn't agree. The booking wasn't changed"`. Each run starts with fresh data, so the two tries don't get in each other's way.

The table has these rows: asking the model, running the tool, handing back the result, counting the rounds, handing back errors, writing the tools' descriptions, deciding the most rounds, deciding what a person has to be asked about, and checking the details. One column is who did it by hand and one who does it with Strands. For reference, by hand it was all me. With Strands it does the first five, and the last four are still mine.

Ask before moving on: Would it be enough to write “ask the user before moving anybody” in the instructions?

Listen for: No. That asks it to remember, and it may forget. The question that's written in code it can't get round.

Quick checks: 1. The name of the function, the text between the three quotes, the descriptions under Args: and the types. 2. In agent.messages, which has every tool it wanted, with the details and what came back. 3. When the model itself doesn't want any more tools. If it's going in circles, it just goes on.

Watch for `ModuleNotFoundError: No module named 'strands'`, which means not being in the virtual environment, so run source again in a new terminal, and for a forgotten @tool, which gives no error, only a line `unrecognized tool specification`, and then the model has no tools and makes something up. If it isn't authorised, the short-term key has expired, or the identity lacks bedrock:InvokeModelWithResponseStream, because it streams by default, and `streaming=False` in BedrockModel is worth a try. If it doesn't know the model, some need an ID with a prefix such as us. in this Region, so copy it from the model's page. Watch too for an old guide that has me install strands-agents-tools, which is no longer maintained and isn't needed here, and for throwing an error inside a tool, which hands the model a long piece of internal information. Return a useful error sentence instead.

### Explain it back

In an interview they ask, “With a framework, what did you still write yourself?” How do you answer? And what does the framework do for you, and what is still your job?

For the AI only: The tools and their descriptions, the checking of details, the most rounds it may go, what a person has to be asked first, and what the user's told if it stops halfway. The loop and the format of the conversation are its work. It runs the loop: it calls the model, runs my tools and sends the results back. I still write the tools, set the limits, and decide which actions need approval.

### Next

Compare two models with your own questions
