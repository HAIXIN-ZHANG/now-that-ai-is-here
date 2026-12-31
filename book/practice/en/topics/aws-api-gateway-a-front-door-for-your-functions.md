---
name: API Gateway: a front door for your functions
line: Some people left at the door, and the function never knew.
need: Have done “Lambda: functions without a server to look after” and have a practice identity. Can read HTTP status codes
time: 60 min
out: An address with two routes and a limit on how often it’s called, and a note about the change for your colleagues
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

On the ground floor of the medical centre there’s a desk. Whoever sits there doesn’t treat anybody. They only ask one thing: “What’s the trouble?”

Toothache, third floor. A fall, left and right to the end. Somebody wants to know where the good noodles are round here, gets a shake of the head and goes away.

The dentist upstairs saw eleven people this morning, a nice quiet one. The dentist doesn’t know that forty were stopped downstairs.

### The door doesn’t treat patients

You’ve already given a function its own web address. One address, one function. Whoever comes, and whatever they ask, the function’s woken up first and then has to work it out itself.

API Gateway is the desk that goes in front. It has one address and a list of routes, and each route says who looks after it. When a request comes in, it looks at two things, which method and which path. If they match, it sends it on. If they don’t, it says on the spot that there’s no such thing.

It doesn’t understand places or sign-ups, let alone whether the sums are right. What it can do is the business of a door: know the way, limit how many come through, look at cards, and write down who’s been.

### How it finds the way

A route’s written as the method, a space and the path. Where there’s a part of the path in curly brackets, anything will do. If several match, it takes the most exact one.

A website that lends books has four routes. Save this as `roads.mjs` and run it with `node roads.mjs`:

```js
const roads = ['GET /books', 'GET /books/new', 'GET /books/{id}', 'POST /loans'];

function pick(method, path) {
  const asked = path.split('/');
  const fits = roads.filter((road) => {
    const [m, p] = road.split(' ');
    const parts = p.split('/');
    return m === method && parts.length === asked.length
      && parts.every((part, i) => part.startsWith('{') || part === asked[i]);
  });
  return fits.find((road) => !road.includes('{')) ?? fits[0] ?? 'no such route, so the function sleeps on';
}

for (const [method, path] of [
  ['GET', '/books/new'],
  ['GET', '/books/42'],
  ['POST', '/books'],
  ['GET', '/book'],
]) {
  console.log(method + ' ' + path + ' → ' + pick(method, path));
}
```

It prints:

```text
GET /books/new → GET /books/new
GET /books/42 → GET /books/{id}
POST /books → no such route, so the function sleeps on
GET /book → no such route, so the function sleeps on
```

The last two are different. One has the wrong method, and the other left a letter out. What they get is a 404 from the door, `{"message":"Not Found"}`. Look through the function’s log and there’s nothing. The log isn’t broken. Nobody ever came upstairs.

The real API Gateway has two wider kinds of route as well. One takes everything below a certain path, and one takes whatever’s left over. Wide ones are handy, and they come to the same as having nobody on the door.

### The slip that goes upstairs

Once it knows the way, it writes the request on a slip, which is the `event` the function gets. It looks just like the one from a function’s own address, and it’s called version 2.0. The parts you’ll use most:

- `routeKey`, which route it came by, written just as it is: `GET /books/{id}`.
- `pathParameters`, what was in the curly brackets.
- `body`, what the person said. It’s a piece of text and not an object, so you `JSON.parse` it yourself.
- `requestContext.requestId`, the number of this visit. If something goes wrong, that’s how you find it in the log.

In the function, look at `routeKey` and deal with each one.

There’s an older look too, version 1.0, where the path is called `path`. If you’ve copied code from somewhere and it worked for them but gives you nothing but 404s, see whether it’s looking for `path` or for `rawPath`.

### The same 500, two illnesses

There’s one more thing the door says, `{"message":"Internal Server Error"}`. It’s the most confusing one, because at least two different things sound like that:

| What happened | In the function’s log | Where to fix it |
|---|---|---|
| The function hasn’t allowed API Gateway to call it | Nothing at all for this visit | The function’s permissions |
| The function woke up and fell over by itself | A beginning, and an error | The function’s code |

The first is very common. Click it together on the web page and the permission’s added for you. Make it with commands and you have to add it yourself. When you do, spell out that only this one API may call, and not just anybody.

So when you see a 500, leave the code alone for now. First go and see whether anybody upstairs knows about this visit.

### How many a second

Behind the desk there’s a bucket of tokens. Every second a few go in, and it only holds so many. Whoever comes takes one, and when there are none left, they’re asked to come back later. That’s `429 Too Many Requests`.

How fast they go in is called the rate, and how many fit is called the burst. If you don’t set them, the limit for the whole account applies. On 30 December 2026 [the official page](https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html) said that was ten thousand a second in most Regions. A weekend school has no use for ten thousand, and if somebody gets a loop wrong one day, you don’t want to pay for ten thousand on their behalf.

Don’t lean on it too hard. AWS says itself that it’s a target it does its best to keep to, and not a guaranteed ceiling, so a few more will get in than you worked out. And everybody shares the same tokens. If one person takes the lot, there are none for the others. Counting for each customer separately takes a different kind.

### Two sorts of counter

When you make one, you’re asked whether you want an HTTP API or a REST API. The names aren’t much help, because both are ordinary web APIs. The first is newer, cheaper and has less in it. The second costs more, and adds things like a key for each customer, a limit for each one, checking the contents for you, and remembering answers.

The prices listed for `us-east-1` the same day, for a million requests: 1.00 dollars for the first and 3.50 for the second. Start with the first, and change when you really need something only the second has.

And there’s one thing that’s only about browsers. If the page is at one address and the API’s at another, the browser comes first to ask “Is this allowed?”, which is called CORS. Set it in API Gateway and it answers for you, and the lines you wrote in the function are ignored. If it’s in both places and changing one does nothing, that’s most likely why.

On the way home, the dentist went past the desk and said, quiet day, wasn’t it?

## Topic · API Gateway: a front door for your functions

### Before we start

1. Is the AWS account your own for practice, is there anything important in it, and is there any other API Gateway? Is it on the free plan or the paid plan, and is the budget alert there?
2. Have you done "Lambda: functions without a server to look after"? Do you remember what `event` and `body` are?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 2.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not step 1. From the first knock in step 3, API Gateway and the function are both charged by how often they're called, and nothing when nobody comes. Logs are charged by size, once for writing them and again for keeping them, whether anybody comes or not, so they get deleted at the end. There's a free amount every month, and this won't use it up. The prices listed for `us-east-1` on 30 December 2026 were 1.00 dollars for a million requests to an HTTP API and 0.20 dollars for a million runs of a function, with the running time on top. These steps only make a few dozen, which is less than a cent, before tax.
- **What could cost money is an address that somebody keeps calling.** So it has a limit from the moment it opens, and it's taken down the same day.
- **If I have to leave halfway:** Delete the API first, and the address is gone. Then delete the function, the log and the role by the table, and take back the permissions last.
- **Look the next day:** Are the API Gateway, Lambda and CloudWatch lines on the bill still going up? Are the API, the function and the log group in the table really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 4 and 5 on my own computer with the pretend door below, which needs no account. Talk me through steps 2 and 3, and write down that I didn't do them.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- **The whole world can call this address.** The function holds only made-up places and takes no real names.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID and the address.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **The API for the sign-up page**
> The page team's waiting to connect to it. The last person got halfway. The function's in `index.mjs`, and they said it "basically works".
> Wanted: `GET /slots` to see the places and `POST /signups` to sign up. Two routes, one address. Nothing else gets in.
> Once a second at most. Two or three squeezed together now and then is fine.
> Done when: all five cases have been tried, and you can say who answered in each.

### Keep a record

Fill this in before step 2. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 2 | The function's role | `practice-gate-CODE` | The role's ARN |
| 2 | Inline policy | `practice-gate-CODE` | It has no ID, so write the name |
| 2 | Function | `practice-gate-CODE` | The `FunctionArn` |
| 2 | API | `practice-gate-CODE` | The `ApiId`, ten or so letters and numbers, and the address |
| 3 | Log group, made automatically at the first run | `/aws/lambda/practice-gate-CODE` | Write the whole name |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The temporary permissions change with it. Two APIs may have the same name, which is all the more reason to look first.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write "to check". Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked "to check" with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

If I'm paying, I sign in with the practice identity, choose the Region `us-east-1` and open CloudShell, and all the files go there. If I'm not, I work on my own computer. Type `node -v` first, which has to be 22.18 or later. Either way, start with a folder just for this time. Change the first line to your own run code. If it says the folder exists, choose another:

```bash
RUN=1230kqx &&
mkdir -p ~/aws-practice &&
mkdir ~/aws-practice/gate-$RUN &&
cd ~/aws-practice/gate-$RUN
```

Once that works, make two more files. `index.mjs` is the function the last person left half done. **Don't change it yet, and don't tell me what's wrong with it:**

```js
const slots = [
  { id: "sat-am", name: "Saturday morning", left: 3 },
  { id: "sun-pm", name: "Sunday afternoon", left: 0 },
];

function reply(statusCode, data) {
  const headers = { "Content-Type": "application/json; charset=utf-8" };
  return { statusCode, headers, body: JSON.stringify(data) };
}

export const handler = async (event) => {
  console.log(JSON.stringify({ route: event.routeKey, id: event.requestContext.requestId }));

  if (event.routeKey === "GET /slots") return reply(200, slots);

  if (event.routeKey === "POST /signups") {
    const { slotId } = JSON.parse(event.body);
    const slot = slots.find((one) => one.id === slotId);
    if (slot.left === 0) return reply(409, { error: slot.name + " is full" });
    return reply(201, { slot: slot.name });
  }

  return reply(404, { error: "the function has nothing like this" });
};
```

`gate.mjs` is a pretend door, just for this computer. The real API Gateway has many more rules. This one has only learnt four things: know the way, limit how many, write the slip, and answer 500 when the function falls over:

```js
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { handler } from "./index.mjs";

const routes = ["GET /slots", "POST /signups"];
const rate = 1; // tokens added each second
const burst = 2; // how many the bucket holds
let tokens = burst;
let last = Date.now();

function takeOne() {
  const now = Date.now();
  tokens = Math.min(burst, tokens + ((now - last) / 1000) * rate);
  last = now;
  if (tokens < 1) return false;
  tokens -= 1;
  return true;
}

const server = createServer(async (req, res) => {
  const rawPath = new URL(req.url, "http://localhost").pathname;
  const routeKey = req.method + " " + rawPath;
  function send(status, body) {
    console.log("door " + routeKey + " " + status);
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" }).end(body);
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!routes.includes(routeKey)) return send(404, '{"message":"Not Found"}');
  if (!takeOne()) return send(429, '{"message":"Too Many Requests"}');

  const event = {
    version: "2.0",
    routeKey,
    rawPath,
    headers: req.headers,
    requestContext: { requestId: randomUUID() },
    body: Buffer.concat(chunks).toString() || undefined,
    isBase64Encoded: false,
  };
  try {
    const answer = await handler(event);
    send(answer.statusCode, answer.body);
  } catch (error) {
    const where = error.stack.split("\n").slice(0, 3).join(" ");
    console.log("the function fell over " + event.requestContext.requestId + " " + where);
    send(500, '{"message":"Internal Server Error"}');
  }
});

server.listen(3100, "127.0.0.1", () => console.log("The pretend door is open: http://127.0.0.1:3100"));
```

Let it run in the background. Everything it says goes into `gate.log`:

```bash
node gate.mjs > gate.log 2>&1 &
```

Only go on when `cat gate.log` shows that it's open. If it says `EADDRINUSE`, another program is already using 3100, so change 3100 in the file and everywhere after it. When you change `index.mjs`, type `kill %1` first and then start it again.

Before step 2, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do two things. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

First, make a role for the function. Under IAM, Roles, search for this time's name. If it isn't there, choose Create role, AWS service, Lambda. The only permission is `AWSLambdaBasicExecutionRole`, and the name is `practice-gate-CODE`. Put the ARN in the table straight away.

Second, give the practice identity an inline policy for a while, also called `practice-gate-CODE`. Change the three places that say `CODE` to your own:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:AddPermission",
        "lambda:DeleteFunction"
      ],
      "Resource": "arn:aws:lambda:us-east-1:*:function:practice-gate-CODE"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::*:role/practice-gate-CODE",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } }
    },
    {
      "Effect": "Allow",
      "Action": ["logs:FilterLogEvents", "logs:DeleteLogGroup"],
      "Resource": "arn:aws:logs:us-east-1:*:log-group:/aws/lambda/practice-gate-CODE*"
    },
    {
      "Effect": "Allow",
      "Action": ["lambda:ListFunctions", "logs:DescribeLogGroups"],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": ["apigateway:GET", "apigateway:POST", "apigateway:PATCH", "apigateway:DELETE"],
      "Resource": ["arn:aws:apigateway:us-east-1::/apis", "arn:aws:apigateway:us-east-1::/apis/*"]
    },
    {
      "Effect": "Allow",
      "Action": "iam:CreateServiceLinkedRole",
      "Resource": "arn:aws:iam::*:role/aws-service-role/ops.apigateway.amazonaws.com/*"
    }
  ]
}
```

The fifth part covers every HTTP API in this Region. There's no way to pick out just this one beforehand, because it has no ID yet. So if there are somebody else's APIs in there, only talk it through this time. Once there's an ID in step 2, it gets narrowed down to that one. The last part's there because AWS makes itself a role called `AWSServiceRoleForAPIGateway` the first time an API is made. The whole account shares it and it costs nothing. **It isn't from this time, so don't delete it.**

If mine is the new kind of account that signs in with Google or GitHub, still make the role, but don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) How do you tell a 404 from the door and a 404 from the function apart?
2. (Step 3) You've made the route with commands, the first knock is a 500, and the function's log is empty. What do you check first?
3. (Step 4) The limit's once a second. Does that mean it will never be more than once?

### Goals

- Give a function two routes and a limit, with nothing else getting in.
- See a 404, a 429 or a 500 and say whether the door or the function answered, and how you know.
- Find the log from a request ID, fix the problem, put it up again, and explain it so that colleagues can rest easy.

### Leave out

Signing in and cards, a domain name of your own, the extras of a REST API, WebSocket, access logs, making these things from code.

### References

AWS, choosing between HTTP and REST APIs: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html>

AWS, how it finds the way: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-routes.html>

AWS, connecting Lambda, and what the slip looks like: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html>

AWS, making one with commands: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-examples.html>

AWS, limiting how many: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html>

AWS, tracking down a 500: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-troubleshooting-lambda.html>

AWS, CORS: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-cors.html>

AWS, limits of HTTP APIs: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-quotas.html>

AWS, the shared role: <https://docs.aws.amazon.com/apigateway/latest/developerguide/using-service-linked-roles.html>

AWS, who may change which API: <https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazonapigatewaymanagementv2.html>

AWS, API Gateway prices: <https://aws.amazon.com/api-gateway/pricing/>

AWS, Lambda prices: <https://aws.amazon.com/lambda/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the pretend door and knock four times, as the ticket says: see the places, sign up for Saturday, sign up for Sunday, and take a route that isn't there | 200, 201, 409 and 404. With `gate.log` in front of me, I can say which time the function wasn't woken |
| 2 | (Costs money) Put the function up. Make the API and two routes, and open the door with the limit already on | All the rows of the table have an ID except the log group. I can say how the door, the route and the function are joined up |
| 3 | (Costs money) Knock once and see a 500. Find out which kind it is, and add what's missing. Then do the four knocks from step 1 again | Before, the function's log is empty. After, the four status codes are the same as in step 1 |
| 4 | Knock twenty times in one go. Count the status codes, then count how often the function was woken | There are some 429s. The number of times the function woke matches the number that weren't 429 |
| 5 | Deal with a report: somebody signs up and sees a 500. Find the log from the request ID, change `index.mjs` and put it up again. Write a note about the change and answer one review comment | The two that were 500 are now 400 and 404, and say plainly what's wrong. The note has before and after |
| 6 | Delete everything and take the permissions back | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **The API:** First `aws apigatewayv2 get-api --api-id API_ID_IN_THE_TABLE`, and see that the name is from this time. Then `aws apigatewayv2 delete-api --api-id API_ID_IN_THE_TABLE`. The two routes and the limit go with it, and the address stops opening at once.
- **The function:** `aws lambda delete-function --function-name FUNCTION_ARN_IN_THE_TABLE`.
- **The log:** Only if it was made this time, isn't shared with anything and is still there, run `aws logs delete-log-group --log-group-name LOG_GROUP_IN_THE_TABLE`.
- **Check they're really gone:** Run the three commands from step 2 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open API Gateway, Lambda, and Log groups in CloudWatch. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **The role:** In the administrator window, under IAM, Roles, match the ARN and delete `practice-gate-CODE`. Leave `AWSServiceRoleForAPIGateway` alone.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-gate-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws apigatewayv2 get-apis --region us-east-1` in CloudShell. It should have no permission (`AccessDeniedException`). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the API Gateway, Lambda and CloudWatch lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The pretend door:** `kill %1`. Everything in that folder is made up, so keep it or delete it.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does. Don't say what's wrong with `index.mjs`. Wait for the report in step 5 and let me find it myself.

**Step 1**

Set a variable first, and use it for the pretend door and the real one: `API_URL=http://127.0.0.1:3100`. The four knocks go like this. Have me guess the status code each time, and leave a second or two before the next:

- `curl -i "$API_URL/slots"`
- `curl -i -H 'Content-Type: application/json' -d '{"slotId":"sat-am"}' "$API_URL/signups"`
- The same one with `sun-pm` in place of `sat-am`
- `curl -i "$API_URL/slot"`

Then `cat gate.log`. Each time the function wakes there's a line starting with a curly bracket, with the number of this visit in it.

This has to come up: the two 404s look different. The door's is `{"message":"Not Found"}`, and the function's own is `{"error":"the function has nothing like this"}`. For now the function never gets to say it, because the door has only two routes.

Ask before moving on: I want to add a `DELETE /signups`. How many places have to change?

Listen for: Two. A route at the door, and a part in the function. Change only one, and it's the door's 404 on one side or the function's 404 on the other.

**Step 2**

The door, the route and the function are three things. The API is the door, an integration is the wire that runs to the function, a route is the sign on the wall, and a stage is opening for business.

Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree. Look for three names first, and only go on if none is there: `aws apigatewayv2 get-apis --query "Items[].[Name,ApiId]" --output text --region us-east-1`, `aws lambda list-functions --query "Functions[].FunctionName" --region us-east-1` and `aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/practice-gate-$RUN" --query "logGroups[].logGroupName" --region us-east-1`.

Putting up the function:

- `ACCOUNT=$(aws sts get-caller-identity --query Account --output text)`
- `zip function.zip index.mjs`
- `aws lambda create-function --function-name "practice-gate-$RUN" --runtime nodejs24.x --handler index.handler --role "arn:aws:iam::$ACCOUNT:role/practice-gate-$RUN" --zip-file fileb://function.zip --region us-east-1`. The `FunctionArn` it prints goes in the table straight away
- `FUNCTION="arn:aws:lambda:us-east-1:$ACCOUNT:function:practice-gate-$RUN"`

Building the door. Each one prints an ID. If nothing comes back, look with the search above and don't make it twice:

- `API=$(aws apigatewayv2 create-api --name "practice-gate-$RUN" --protocol-type HTTP --query ApiId --output text --region us-east-1); echo "$API"`, and **put it in the table straight away**
- Back in the administrator window, in the fifth part of `practice-gate-CODE`, I change the one ending `/apis/*` into two, ending `/apis/ID` and `/apis/ID/*`, with the same beginning. The one ending `/apis` stays. Save it, and no other API can be touched. Skip this if no permissions were added
- `LINE=$(aws apigatewayv2 create-integration --api-id "$API" --integration-type AWS_PROXY --integration-uri "$FUNCTION" --payload-format-version 2.0 --query IntegrationId --output text --region us-east-1); echo "$LINE"`
- `aws apigatewayv2 create-route --api-id "$API" --route-key 'GET /slots' --target "integrations/$LINE" --region us-east-1`
- The second route I write myself, from the first.
- `aws apigatewayv2 create-stage --api-id "$API" --stage-name '$default' --auto-deploy --default-route-settings ThrottlingBurstLimit=2,ThrottlingRateLimit=1 --region us-east-1`

This has to come up: only the last one opens the door, so the limit goes in there and is on from the moment it opens. `$default` needs single quotes. In double quotes the terminal takes it for a variable, and it comes out empty.

If I'm stuck: if it says the role can't be used, wait a few seconds and try again. It's most likely so new that it doesn't count yet. In a new terminal the variables are empty. Check first that it's still the same account, paste `RUN` and `API` back from the table, and `echo` them before going on. Inside the `zip` there has to be `index.mjs` itself and not a folder.

Ask before moving on: It's one wire. Why can both routes use it, and how does the function know which one it was?

Listen for: The wire only says which function. The `routeKey` on the slip says which route.

**Step 3**

`API_URL="https://$API.execute-api.us-east-1.amazonaws.com"`. Knock once at `/slots`. It's a 500, `{"message":"Internal Server Error"}`.

Ask me first: the code was fine in step 1, so do I start by changing the code? Have me look with the log group command from step 2. There's no log group yet. The function's never been awake.

Add the permission, for just this one API to call: `aws lambda add-permission --function-name "practice-gate-$RUN" --statement-id from-api --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn "arn:aws:execute-api:us-east-1:$ACCOUNT:$API/*/*/*" --region us-east-1`. Wait a few seconds, knock again, and then do all four.

The log group's there now. Write its whole name in the table.

This has to come up: the two permissions point in opposite directions. The role says what the function may call. This one says who may call the function.

If I'm stuck: still a 500? See whether `$API` in the `--source-arn` is empty. A 429 on signing up only means I knocked too fast, and nothing's broken. Nothing's misspelt and it's still a 404? Look at the method and the path. One missing s is enough.

Ask before moving on: It works without the `--source-arn` too. Why write it?

Listen for: Without it, an API Gateway in somebody else's account might be able to call my function as well, and I'd be paying.

**Step 4**

If I'm not spending money, I knock at the pretend door and look at `gate.log`.

Twenty knocks at once, and then count: `for i in $(seq 20); do curl -s -o /dev/null -w '%{http_code}\n' "$API_URL/slots" & done | sort | uniq -c`.

Have me guess first how many 200s there'll be. There are two tokens in the bucket and they're refilled slowly, so it ought to be two or three. At the pretend door it mostly is. At the real one there'll be a few more, perhaps a good many more. Write down what really came out.

How often the function woke: wait a minute, then `aws logs filter-log-events --log-group-name "/aws/lambda/practice-gate-$RUN" --filter-pattern '"GET /slots"' --start-time $((($(date +%s) - 300) * 1000)) --query "length(events)" --region us-east-1`. That's the last five minutes, so take off the ones from step 3. For the pretend door, count the lines in `gate.log` that start with a curly bracket.

This has to come up: for the 429s, the function didn't wake once. So a limit at the door also saves work and money behind it.

If there isn't a single 429, do it again with fifty. If there still isn't, write that down as it is. AWS says itself that it does its best and doesn't promise.

Ask before moving on: The page gets a 429. What should it do? Knock again straight away?

Listen for: Not straight away. Try again after a while, wait longer each time, stop after a few, and tell the person that it's busy. Knocking again at once only makes the crush worse.

**Step 5**

Give me the report, as if a colleague had sent it:

> Two people say they can't sign up, and the page says "Something went wrong". One was using an old bookmark, and the slot looked like `fri-pm`. The other's a school we work with. They send it from a program, and they say "We sent it, just without any content."

Only say what's needed: first make both of those 500s happen, then find one line in the log for each and say which line of the code it fell over on.

The knocks: once like the sign-up in step 1, with `{"slotId":"fri-pm"}`. Once `curl -i -X POST "$API_URL/signups"`, with nothing at all. At the real door there's a line `apigw-requestid`. Copy it down. That's the `requestId` on the slip.

Looking in the log takes two goes. First with the number I copied: `aws logs filter-log-events --log-group-name "/aws/lambda/practice-gate-$RUN" --filter-pattern '"THAT_NUMBER"' --query "events[].message" --output text --region us-east-1`. The line it finds has another number in front, Lambda's own. Look once more with that one, and I see this visit from beginning to end, with the line it fell over on. For the pretend door, look at the lines in `gate.log` that say "the function fell over". They name the line in `index.mjs`.

This has to come up: both faults come from the same thought, that "nobody will send rubbish". In one, `find` found nothing and gave back `undefined`. In the other there was no `body` at all, and `JSON.parse` fell over.

If I'm stuck: ask first whether the person got it wrong or we're broken. If they got it wrong, it should start with a 4. Put `JSON.parse` in a `try`, and answer 400 if it can't be read. If `slot` is empty, answer 404 and say there's no such time.

When it's changed, try it at the pretend door first and then put it up: `zip function.zip index.mjs`, then `aws lambda update-function-code --function-name "practice-gate-$RUN" --zip-file fileb://function.zip --region us-east-1`. Wait a few seconds before knocking.

Then have me write a note about the change in three to five sentences: who ran into what, why, what changed, how it was tried, and what hasn't been dealt with. After that, give me this review comment to answer: "API Gateway's already stopping things in front, so the function doesn't need to check the contents as well. Take the `try` out."

Ask before moving on: Which half of that comment is right?

Listen for: The door does stop people who take the wrong route or come too fast. But this kind, an HTTP API, doesn't look at the contents. Only a REST API can. So the check stays. In the answer, include the link to the official comparison, and there's no need for "you're wrong".

**Step 6**

Take the door down first and then what's behind it. With no door, nobody outside can knock.

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw.

Ask before moving on: Once the API's deleted, does the function go with it? And why isn't `AWSServiceRoleForAPIGateway` deleted?

Listen for: No. The function, the log and the role each have to be deleted separately. That role belongs to the whole account. Another API may need it one day, and it costs nothing.

### Quick check answers (for the AI only)

1. Look at the answer, and at the function's log. The door says `{"message":"Not Found"}`, and this visit isn't in the function's log.
2. Whether the function has allowed this API to call it.
3. Not necessarily. There are a few tokens saved up in the bucket, and AWS says it's a target it does its best to keep to and not a promise.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. The sign-up part of `index.mjs`:

```js not-run
  if (event.routeKey === "POST /signups") {
    let slotId;
    try {
      ({ slotId } = JSON.parse(event.body));
    } catch {
      return reply(400, { error: "The sign-up is missing or cannot be read" });
    }
    const slot = slots.find((one) => one.id === slotId);
    if (!slot) return reply(404, { error: "There is no such time. Reload the page and choose again" });
    if (slot.left === 0) return reply(409, { error: slot.name + " is full" });
    return reply(201, { slot: slot.name });
  }
```

### Common mistakes (for the AI only)

- Changing the code as soon as there's a 500. First see whether the function woke up.
- Leaving out `Content-Type` when knocking, and `body` may turn into a string of gibberish. See whether `isBase64Encoded` on the slip is `true`.
- Taking the easy way with a single `$default` route that accepts everything. People who've lost their way wake the function too.
- Sorting the routes in the function by `event.path`. That's version 1.0. In version 2.0 it's `rawPath`, and `routeKey` is safer for this.
- Setting CORS in API Gateway and writing it in the function as well. Changing the one in the function does nothing.
- Thinking a limit protects the bill. It stops a loop that's gone wrong. It doesn't stop somebody who means it. You still need the budget alert.

### Explain it back

1. An API answers 500. In what order do you look for the cause?
2. Why put an API gateway in front of a Lambda function?

For the AI only: First see whether this visit is in the function's log. If it isn't, nobody called the function, so check the permission and the wiring. If it is, use the request ID to see which line it fell over on. Find the cause before changing anything. For the second: it gives several functions one address, sends each request to the right one, and turns away unknown paths and too many requests before they cost anything behind it.

### Next

DynamoDB: think of the questions first, then make the table.
