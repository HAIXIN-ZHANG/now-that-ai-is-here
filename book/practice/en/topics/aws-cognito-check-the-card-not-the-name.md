---
name: Cognito: somebody else looks after signing in, you only read the card
line: They changed one name in a request, and somebody else’s place was cancelled.
need: Have done “Who may change this record”, or have written an API that checks what people are allowed to do. No account needed if you only work on your own computer
time: 60 min
out: An address for cancelling that goes by the card and not by the name somebody gives, and a set of cards to try it with
where: aws-practice
paid: aws
checked: 2026-12-31
---
## Explanation

Eleven at night. The person at the hotel desk looks at your ID and hands you a key card.

Up on the fifth floor there’s a long corridor and yellow light. There’s nobody at the door, and no list. There’s only a little black box. You hold the card to it. Green light, click.

It doesn’t know your name. All it knows is that this card came from downstairs, that it’s for this room, and that it hasn’t run out.

Somebody’s knocking next door. “I’m staying here, let me in.” The box does nothing.

### One job for the desk, one for the door

Signing in is really two jobs. One is finding out who’s come: checking the password, sending a code, what to do when it’s forgotten, locking up after too many tries. That’s hard, it’s expensive to get wrong, and it’s much the same everywhere. The other is looking at the card each time a request comes in.

Cognito does the first. It’s AWS’s service for signing in, and its list of people is called a user pool. People sign in there, it gives them a card, and your program only has to read the card. The password never goes near your database, so it can’t leak out of it.

It takes the work off you, but not the worry. The door’s still yours, and how it reads a card is up to you to get right.

### What’s on the card

This sort of card’s called a JWT, a long string with two dots that make three parts of it: which key it was stamped with, what it says, and the stamp.

The middle part looks like a secret code. It’s only written another way, and anybody who gets hold of it can turn it back and read it. So don’t put secrets on a card. The stamp isn’t there to hide anything. It’s there so that nobody can change it. Change one letter, and the stamp doesn’t match.

It’s stamped with a private key, and only the desk has that. The public key’s at an address everybody can see. The door uses it to check the stamp. It can check with it, and it can’t make one.

Save this as `door.mjs` and run it with `node door.mjs`. Four cards try the same door:

```js
import { generateKeyPairSync, sign, verify } from 'node:crypto';

const desk = generateKeyPairSync('ed25519');
const otherHotel = generateKeyPairSync('ed25519');
const stamp = (card, key) => ({ card, seal: sign(null, Buffer.from(JSON.stringify(card)), key.privateKey) });

function open(room, hour, { card, seal }) {
  if (!verify(null, Buffer.from(JSON.stringify(card)), desk.publicKey, seal)) return 'the stamp is wrong';
  if (hour >= card.until) return 'it has run out';
  if (card.room !== room) return 'not this room';
  return 'open';
}

const mine = stamp({ room: 502, until: 36 }, desk);
console.log('my card: ' + open(502, 23, mine));
console.log('back the next afternoon: ' + open(502, 39, mine));
console.log('502 changed to 508 by hand: ' + open(508, 23, { ...mine, card: { ...mine.card, room: 508 } }));
console.log('502 from another hotel: ' + open(502, 23, stamp({ room: 502, until: 36 }, otherHotel)));
```

It prints:

```text
my card: open
back the next afternoon: it has run out
502 changed to 508 by hand: the stamp is wrong
502 from another hotel: the stamp is wrong
```

Look at the stamp first, and then at what the card says. Do it the other way round, and you’ve believed it before you’ve checked whether you should.

### What to look at on a card

- Whether the stamp’s right, and made the way you agreed on. If the card itself says “no stamp needed”, don’t take it.
- Who gave it out, `iss`. That has to be your user pool exactly.
- Which app it was for, `client_id`. There may be other apps in the same pool.
- Whether it’s run out, `exp`.
- What sort of card it is, `token_use`.

The last one’s easy to forget. When somebody signs in, Cognito gives them two. One’s the ID token, which says who this person is and what they’re called. That’s for the page, so that it can say “Hello, Mia”. The other’s the access token, which is for getting in at the door, and that’s the one requests carry. Let the first one in as well, and you’re taking a business card for a key.

For the real thing, use a package. The one AWS recommends is `aws-jwt-verify`, and it checks all of these. If you’re behind API Gateway, it can check at the door for you too. You write it yourself once to see what it’s checking, and what happens when one of them’s missing.

### Who it is comes from the card

The card’s been checked, and there’s still one step left that’s the easiest to get wrong. Requests often have a name written in them as well: cancel, Mia’s place, English on Saturday. The program takes that name, looks in the sign-ups, sees that it matches, and cancels it.

The name was written by whoever’s asking. Whoever they write, that’s who it is.

Go by the person on the card. There’s a part called `sub`, which is a number the user pool gives to each person. It never changes, and no two are the same. That’s what goes in the sign-ups. Names change, there’ll be two Mias one day, and people get a new email address.

### Once a card’s out, you can’t call it back

The door only looks at the card and doesn’t ask the desk, which is why it’s quick. The price is that when the desk’s only just thrown somebody out, the card in their hand still works until it runs out. Unless you say otherwise, Cognito’s access token is good for an hour, and that hour’s the price. For doors that matter, such as paying money back or deleting an account, you can make the time shorter, or ask again on the spot.

In the morning, at check-out time, the same person’s knocking next door again. This time they really have left the card inside.

## Topic · Cognito: somebody else looks after signing in, you only read the card

### Before we start

1. Signing in and being allowed to do something are two things. Can you say what the difference is? What do 401 and 403 from an API mean?
2. Is the AWS account your own for practice, and is there anything important in it? Is it on the free plan or the paid plan, and is the budget alert there?
3. Do you want to spend money and do all of it, or only work on your own computer?

### Cost first

Once I've answered "Before we start", go through the points below with me. Wait until I've said in so many words "I understand, and the costs are mine" before you begin step 4.

- This uses my own AWS account. **It costs money, and the bill is mine.** Only do it in an account that's just for practice, with nothing important in it. If the account belongs to a company or is shared, only talk it through. If I have no account, or no budget alert, send me to "Open an account: free credit, budget alerts and MFA" first.
- **Which step might start costing money:** Not steps 1 to 3, which are all on my own computer. From step 4, it's charged by how many people sign in this month. The price listed for `us-east-1` on 30 December 2026, for the Lite tier: nothing for the first 10,000 people each month, and then 0.0055 dollars each. This time there's only one, who's made up.
- **What could cost money is text messages and the higher tier:** sending codes by text is charged separately, and with Plus no number of people is free. We turn on neither. A new user pool is Essentials unless you say otherwise, so the command has to say `LITE`.
- **If I have to leave halfway:** Delete the user pool, and the people, the app and the cards that were given out are finished along with it. Then take back the permissions.
- **Look the next day:** Has the Cognito line on the bill moved? Is the user pool really gone?
- Prices change, and they differ between Regions. Before we start, open the official price pages in the references and check on the spot. Don't quote prices from memory.
- On the free plan it comes out of the credit first, and the account closes when that's gone. On the paid plan, once the credit's gone, it's real money. If a page says something needs an upgrade, stop and make sure I understand this. Whether to upgrade is up to me.
- **Delete it all the same day.** If something's left behind, what it costs is mine to pay as well.
- If I don't want to spend anything, do steps 1, 2, 3 and 5 with the pretend desk below, which needs no account. Talk me through step 4, and write down that I didn't do it.

When you're helping:

- Before I turn on anything that's charged for, tell me what it's called, how it's charged and how to delete it at the end. Wait for me to agree.
- In step 4 I type the password myself in CloudShell. It doesn't show on the screen, and I don't tell the AI either. The cards that come back stay in a file. Don't open it and don't paste it: whoever has one can pretend to be this person until it runs out.
- Don't ask for my passwords, verification codes or keys. Before I paste a result, remind me to cover the account ID.

### Today's ticket

Show me this ticket first, just as it is, the way it would turn up at work:

> **Somebody can cancel other people's places, urgent**
> Lachlan told us that they changed the `owner` in a request to Mia's number, right there in the browser, and Mia's place in English on Saturday was gone. They didn't mean any harm, and sent us the screenshots.
> The code's in `cancel.mjs`. Signing in moves to Cognito next month, so change it to go by the card while you're there.
> Done when: people can only cancel their own. No card or a bad card is always a 401. A good card, but not their place, is a 403. Every case has a test.

### Keep a record

Fill this in before step 4. **Choose a run code first.** It's the date plus three random lower-case letters, such as `1230kqx`. Everything made this time has it in its name. Wherever it says `CODE` below, put in your own. Copy this table into your notes. At the top, write the run code, the account ID, the Region and the permissions the practice identity had to begin with.

| Step | What it is | Name | ID |
|---|---|---|---|
| 4 | Inline policy | `practice-people-CODE` | It has no ID, so write the name |
| 4 | User pool, with a tag `practice=CODE` | `practice-people-CODE` | The one starting `us-east-1_` |
| 4 | The app in the pool | `web` | The `ClientId`. It goes when the user pool goes |

- **Before making anything, search for its full name.** If the search doesn't work, stop and find out why. If the name's taken, finish off the old table first, then start a new table with a new run code and search again from the first item. If that's taken too, change it again. The temporary permissions change with it.
- **Fill in a row as soon as something's made.** Write the time and the full name before you start, and add the ID the moment you have it. If the connection drops, or there should be an ID and you didn't get one, write "to check". Have the administrator compare the account, the Region, who made it and the activity record. A matching name isn't enough to claim something, make it again or delete it, and neither is a list that happens to be empty just now.
- **Clean-up goes by the IDs in the table and nothing else.** Sort out what was there before, what was made this time and what's still to check. Touch only what was made this time and skip what you didn't get to. Settle anything marked "to check" with the administrator the same day, since it may still be costing money.
- **Take back only the permissions added this time.** Check the account, the real user name and the UserId against the original permissions. Remove only what was added this time and hasn't been changed since. If you do this over two days, check again when you come back, and add back only the ones the rest of the clean-up needs.
- Keep the account ID and the ARNs to yourself. Before pasting anything to the AI, cover the 12-digit account ID inside them.

### Starting code

If I'm paying, I sign in with the practice identity, choose the Region `us-east-1` and open CloudShell, and all the files go there. If I'm not, I work on my own computer. Type `node -v` first, which has to be 22.18 or later. Either way, start with a folder just for this time. Change the first line to your own run code. If it says the folder exists, choose another:

```bash
RUN=1230kqx &&
mkdir -p ~/aws-practice &&
mkdir ~/aws-practice/people-$RUN &&
cd ~/aws-practice/people-$RUN
```

Once that works, make three more files. `desk.mjs` is a pretend desk that can stamp cards. It has a new private key every time it runs:

```js
import { generateKeyPairSync, sign } from "node:crypto";

const pack = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

export function makeDesk(issuer) {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return {
    keys: [{ ...publicKey.export({ format: "jwk" }), kid: "key-1", alg: "RS256", use: "sig" }],
    card(claims) {
      const now = Math.floor(Date.now() / 1000);
      const basic = { iss: issuer, client_id: "school-web", token_use: "access", iat: now, exp: now + 3600 };
      const front = pack({ alg: "RS256", kid: "key-1" }) + "." + pack({ ...basic, ...claims });
      return front + "." + sign("RSA-SHA256", Buffer.from(front), privateKey).toString("base64url");
    },
  };
}

// no stamp, it only says at the top that it needs none
export const noSeal = (claims) => pack({ alg: "none", kid: "key-1" }) + "." + pack(claims) + ".";
export const read = (part) => JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
```

`cancel.mjs` is the code as it is now. **Don't change it yet, and don't tell me what's wrong with it:**

```js
export const signups = new Map([
  ["a1", { owner: "u-mia", slotId: "eng-sat" }],
  ["a2", { owner: "u-lachlan", slotId: "math-sun" }],
]);

export function cancel(request) {
  const { signupId, owner } = JSON.parse(request.body);
  const signup = signups.get(signupId);
  if (!signup) return 404;
  if (signup.owner !== owner) return 403;
  signups.delete(signupId);
  return 200;
}
```

`try.mjs` tries one card after another, and every time it's Mia's a1 that's to be cancelled:

```js
import { cancel, signups } from "./cancel.mjs";
import { makeDesk, noSeal, read } from "./desk.mjs";

const issuer = "https://desk.example/school";
const desk = makeDesk(issuer);
const stranger = makeDesk(issuer);
const mia = desk.card({ sub: "u-mia" });
const lachlan = desk.card({ sub: "u-lachlan" });
const claims = read(mia.split(".")[1]);
const [head, body, seal] = lachlan.split(".");
const changed = Buffer.from(JSON.stringify({ ...read(body), sub: "u-mia" })).toString("base64url");

const cards = {
  "Mia herself": [200, mia],
  "Lachlan's card, Mia's number": [403, lachlan],
  "no card": [401, undefined],
  "a string of nonsense": [401, "abc"],
  "run out": [401, desk.card({ sub: "u-mia", exp: claims.iat - 60 })],
  "stamped by somebody else": [401, stranger.card({ sub: "u-mia" })],
  "Lachlan changed the number on the card": [401, head + "." + changed + "." + seal],
  "says no stamp needed": [401, noSeal(claims)],
  "says it came from elsewhere": [401, desk.card({ sub: "u-mia", iss: "https://desk.example/library" })],
  "for another app": [401, desk.card({ sub: "u-mia", client_id: "library-web" })],
  "an ID token": [401, desk.card({ sub: "u-mia", token_use: "id" })],
};

const settings = { issuer, clientId: "school-web", keys: desk.keys };
for (const [name, [wanted, card]] of Object.entries(cards)) {
  const before = new Map(signups);
  const headers = card ? { authorization: "Bearer " + card } : {};
  const got = cancel({ headers, body: JSON.stringify({ signupId: "a1", owner: "u-mia" }) }, settings);
  console.log(`${got === wanted ? "right" : "WRONG"}  ${name}: ${got}, should be ${wanted}`);
  for (const [id, signup] of before) signups.set(id, signup);
}
```

To run it: `node try.mjs`.

Before step 4, I sign in as the administrator in a private browser window (the one from step 4 of "Open an account", not root. If I haven't got one, I go back and do that step first) and do one thing. **First, copy what's already under the practice identity's Permissions into the table.** Normally that's just `AWSCloudShellFullAccess`. If I've done the Bedrock list there's `AmazonBedrockFullAccess` too, and there may be an `IAMUserChangePassword`. If there's anything else, stop and find out where it came from before we start.

Give the practice identity an inline policy for a while, called `practice-people-CODE`. Change the two places that say `CODE` to your own. The user pool only gets its ID once it's made, so this goes by the tag instead. A pool without this run code on it can't be deleted. But the first part could also put that tag on an older pool, and then that one could be deleted too. So the first part goes as soon as the pool's made in step 4.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["cognito-idp:CreateUserPool", "cognito-idp:TagResource"],
      "Resource": "*",
      "Condition": { "StringEquals": { "aws:RequestTag/practice": "CODE" } }
    },
    {
      "Effect": "Allow",
      "Action": [
        "cognito-idp:DescribeUserPool",
        "cognito-idp:CreateUserPoolClient",
        "cognito-idp:AdminCreateUser",
        "cognito-idp:AdminSetUserPassword",
        "cognito-idp:DeleteUserPool"
      ],
      "Resource": "arn:aws:cognito-idp:us-east-1:*:userpool/*",
      "Condition": { "StringEquals": { "aws:ResourceTag/practice": "CODE" } }
    },
    { "Effect": "Allow", "Action": "cognito-idp:ListUserPools", "Resource": "*" }
  ]
}
```

If mine is the new kind of account that signs in with Google or GitHub, don't add the permissions. I use my own identity. Use the Region AWS gave me, and change every `us-east-1` to it.

### Quick checks

1. (Step 1) The request says `owner: u-mia`. Can you believe it?
2. (Step 2) Can other people read the middle part of a card?
3. (Step 3) The stamp's right. What else do you look at?

### Goals

- Say what a sign-in service looks after, and what's still left to your own program.
- Take a JWT apart, write down what to check on it, and who gets in when one of the checks is missing.
- Only go by the person on the card, and tell a 401 from a 403.

### Leave out

Making the sign-in page, signing in with Google, a second step when signing in, where to keep the refresh token, several roles for one person, Cognito's identity pools.

### References

AWS, what Cognito is: <https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html>

AWS, checking one of these cards: <https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html>

AWS, the access token: <https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-access-token.html>

AWS, the ID token: <https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-id-token.html>

AWS, checking at the door for you: <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-jwt-authorizer.html>

The JWT standard: <https://www.rfc-editor.org/rfc/rfc7519>

Node.js, checking a stamp: <https://nodejs.org/api/crypto.html>

AWS, Cognito prices: <https://aws.amazon.com/cognito/pricing/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `try.mjs`, see how many of the eleven lines are wrong, and say who the code believed | Only the line where Mia comes herself is right. I can say who wrote the `owner` |
| 2 | Make `look.mjs`, take a card apart and print the first two parts. Change one letter and put it back together | I can see parts such as `sub` and `exp`. I can say why it can be read but not changed |
| 3 | Write `check.mjs`, then change `cancel.mjs` to go only by the person on the card | All eleven lines are right |
| 4 | (Costs money) Make a real user pool and one made-up person, sign in, and check real cards with my own `check` | The access token gets through and prints a `sub`. The ID token's stopped |
| 5 | Write a note about the change and answer one review comment | The note has the eleven lines before and after, and says how the numbers in the sign-ups have to change |
| 6 | Delete everything and take the permissions back. If I only worked on my own computer, say which things would have to be deleted | Every item in the clean-up has been checked, and the results pasted |

### Clean-up

Step 6 is doing this, so make sure it's all done before we finish. Have me confirm each item and paste the results. Delete only what's in the "Keep a record" table. If the table's lost, get the run code and the IDs back from the original output and the activity record. Don't claim things from a list alone. If something can't be traced or doesn't match, write "to check" and don't delete it today.

Paste the names and IDs in the commands from the table, not from variables, and add `--region us-east-1` to each.

- **The cards that came back:** `rm card.json` in this time's folder.
- **The user pool:** `aws cognito-idp delete-user-pool --user-pool-id ID_IN_THE_TABLE`. The people and the app in it go too, and there's no getting them back. Check the ID once more first.
- **Check they're really gone:** Run the command from step 4 that look for the name again. Nothing in the table is there any more. An error doesn't count.
- **Look again from somewhere else:** In the administrator window, open User pools in Cognito. Look at `us-east-1` first and then at the Region I usually use. These are shown one Region at a time. If I don't recognise something, write it down and don't delete it.
- **Take back the permissions:** Once all that's confirmed, delete the inline policy `practice-people-CODE` from the practice identity. What's left should be the same as what was copied down at the beginning.
- **Check they've really been taken back:** Wait a few seconds, then run `aws cognito-idp list-user-pools --max-results 10 --region us-east-1` in CloudShell. It should have no permission (an error with `AccessDenied` in it). Then sign out as the administrator.
- **The bill:** The figures come in late. Look the next day and again two or three days later, both times as the administrator. On the free plan, see whether the credit's still going down. On the paid plan, look at the Cognito lines. Whether something's been deleted is decided by what's in the lists.
- **New accounts that sign in with Google or GitHub:** No permissions were added, so skip the two items about taking them back. Do everything else as yourself. The bill and the credit are under Billing in AWS Settings.
- **The files on my computer:** It's all made up, so keep them or delete them.

### Tutor notes and answer key (for the AI only)

I haven't seen the AWS commands before. Give them to me straight, one at a time, and say what each one does. Give me the functions for checking a stamp straight as well, if I haven't seen them.

**Step 1**

Have me read `cancel.mjs` first and guess how many of the eleven will get in, and then run it.

All eleven are 200, even the one with no card. Only the first ought to be.

This has to come up: `signup.owner !== owner` looks as if it's checking what somebody's allowed to do. Really it's holding what they wrote themselves up against the answer they were after.

If I'm stuck: who wrote the `body` of the request? If the page has no box for it, does that mean it can't be changed?

Ask before moving on: Would it do to hide `owner` on the page?

Listen for: No. You can send a request without the page. The door has to see for itself.

**Step 2**

Only say what's needed: in `look.mjs`, use `makeDesk` to give Mia a card, take it apart at the dots, and print the first two parts with `read`.

Then have me change the `sub` in the middle part to `u-lachlan`, put it back together and keep it, to try in step 3.

This has to come up: never paste a real card into one of those pages that "read a JWT for you". Whoever can read it can use it too.

If I'm stuck: `token.split(".")`. `exp` is in seconds since 1970, so multiply by 1000 before giving it to `new Date`.

Ask before moving on: Could this person's phone number go on the card?

Listen for: Better not. Everybody who gets hold of it can see it, and it may stay behind in the browser and in logs.

**Step 3**

Only say what's needed: `check(token, { issuer, clientId, keys })` gives back what the card says if it's good, and throws an error if it isn't. `cancel` checks the card first and answers 401 on an error. Then it holds `claims.sub` up against the sign-ups, and answers 403 if it isn't theirs.

Give me the two lines for checking the stamp:

- `const key = createPublicKey({ key: jwk, format: "jwk" });`
- `verify("RSA-SHA256", Buffer.from(head + "." + body), key, Buffer.from(seal, "base64url"))` is `true` when it's right

If I'm stuck: see first whether `alg` is `RS256`. That's up to me and not to the card. Find the key in `keys` by its `kid`, and don't take the card if it isn't there. Once the stamp's right, look at `iss`, `client_id`, `token_use` and `exp`. A string of nonsense gives an error by itself when it's taken apart, so just catch it.

When it's done, have me comment out one check after another, run it each time, and see which line goes wrong. With the `alg` check commented out, "says no stamp needed" still doesn't get in, because the stamp's still checked as RSA. Be clear about that, and keep the check all the same. We don't rely on luck.

Ask before moving on: Why is a bad card a 401, and somebody else's place a 403?

Listen for: 401 is "I don't know who you are, go and sign in". 403 is "I know who you are, and you can't do this", and signing in again won't help.

**Step 4**

Before making anything, have me say how it's charged for and how to delete it, and only go on when I agree. First `aws cognito-idp list-user-pools --max-results 60 --query "UserPools[].Name" --region us-east-1`, and only go on if the name isn't there.

One at a time:

- `N="practice-people-$RUN"`
- `POOL=$(aws cognito-idp create-user-pool --pool-name "$N" --user-pool-tier LITE --user-pool-tags "practice=$RUN" --admin-create-user-config AllowAdminCreateUserOnly=true --query UserPool.Id --output text --region us-east-1); echo "$POOL"`, and it goes in the table straight away. The last setting keeps people outside from signing themselves up
- Back in the administrator window, I delete the whole first part of `practice-people-CODE` (`CreateUserPool` and `TagResource`) and save it. Nothing after this needs it. Skip this if no permissions were added
- `CLIENT=$(aws cognito-idp create-user-pool-client --user-pool-id "$POOL" --client-name web --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH --query UserPoolClient.ClientId --output text --region us-east-1); echo "$CLIENT"`
- `aws cognito-idp admin-create-user --user-pool-id "$POOL" --username mia --message-action SUPPRESS --region us-east-1`, which sends no message

The password's up to me, and the AI doesn't see it: `read -rs PW`, and I type one that's only used here. At least eight long, with small and capital letters, a number and a symbol. For the symbol use `!` or `-`, and no commas or quotation marks. It's normal that nothing moves on the screen. Press Enter at the end.

- `aws cognito-idp admin-set-user-password --user-pool-id "$POOL" --username mia --password "$PW" --permanent --region us-east-1`
- `(umask 077; aws cognito-idp initiate-auth --auth-flow USER_PASSWORD_AUTH --client-id "$CLIENT" --auth-parameters "USERNAME=mia,PASSWORD=$PW" --region us-east-1 > card.json); unset PW`. `umask 077` means only I can read `card.json`

This has to come up: not being on the screen isn't the same as not showing. While the command runs, the password's right there after it, and anyone on the same machine who can list what's running can read it. That's all right for a made-up person in a pool that goes the same day. Don't pass a real password this way.

Make `real.mjs`, which gets the public keys from the user pool's public address:

```js not-run
import { readFileSync } from "node:fs";
import { check } from "./check.mjs";

const [pool, clientId] = process.argv.slice(2);
const issuer = "https://cognito-idp.us-east-1.amazonaws.com/" + pool;
const { keys } = await (await fetch(issuer + "/.well-known/jwks.json")).json();
const { AuthenticationResult } = JSON.parse(readFileSync("card.json", "utf8"));

for (const kind of ["AccessToken", "IdToken"]) {
  try {
    console.log(kind + ": let in, " + check(AuthenticationResult[kind], { issuer, clientId, keys }).sub);
  } catch (error) {
    console.log(kind + ": not taken, " + error.message);
  }
}
```

`node real.mjs "$POOL" "$CLIENT"`

This has to come up: making a person as the administrator and swapping a password for a card directly is only to keep the practice short. On a real site, people type their password on Cognito's own sign-in page, and your program never touches it.

If I'm stuck: `NotAuthorizedException` is most likely a typing mistake in the password, so start that part again. If it says the password isn't good enough, see which kind of character is missing. It's right that the ID token's turned down over the app or the kind of card: it keeps the app in a part called `aud` and not `client_id`.

Ask before moving on: Delete the user pool now. Does your `check` still take the card in `card.json`?

Listen for: If it already has the public key, yes, until the card runs out. It only looks at the card and doesn't ask the desk.

**Step 5**

The note about the change, in three to five sentences: how Lachlan did it, where we look now to see who it is, and the eleven lines before and after. Say what isn't finished: the numbers in the sign-ups have to become the `sub` from Cognito, and how to match them up one by one.

The review comment: "You wrote `check.mjs` yourself, and I'm not easy about that. Shouldn't we use `aws-jwt-verify`?" Have me answer it.

If I'm stuck: if it's our own, who mends the holes later on? If we change over, can the eleven lines stay?

Ask before moving on: All eleven are right. What haven't we tried?

Listen for: Change over. Somebody's always looking after the package AWS recommends, and when the keys change it fetches the new ones by itself, which ours doesn't. Keep the eleven lines, and run them again afterwards. What hasn't been tried: the desk changing its key, and machines whose clocks don't agree.

**Step 6**

Only say what's needed: go through the clean-up item by item, and for each one say where I looked and what I saw. If I only worked on my own computer, have me say what I'd have to delete if I'd made the real ones.

Ask before moving on: Once it's live for real, can a user pool be deleted just like that?

Listen for: No. Everybody's account is in there. Deleted, they can't be brought back, and passwords can't be exported either. Turn on the setting that protects it from being deleted.

### Quick check answers (for the AI only)

1. No. Whoever's asking wrote it. Go by the `sub` on the card.
2. Yes, it's only written another way. The stamp just keeps it from being changed.
3. Who gave it out, which app it was for, whether it's run out, and whether it's an access token.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `check.mjs`:

```js not-run
import { createPublicKey, verify } from "node:crypto";
import { read } from "./desk.mjs";

export function check(token, { issuer, clientId, keys }) {
  const [head, body, seal] = (token ?? "").split(".");
  const { alg, kid } = read(head);
  if (alg !== "RS256") throw new Error("not stamped the way we agreed");
  const jwk = keys.find((one) => one.kid === kid);
  if (!jwk) throw new Error("there is no such key");
  const key = createPublicKey({ key: jwk, format: "jwk" });
  if (!verify("RSA-SHA256", Buffer.from(head + "." + body), key, Buffer.from(seal, "base64url"))) {
    throw new Error("the stamp is wrong");
  }
  const claims = read(body);
  if (claims.iss !== issuer) throw new Error("not from our desk");
  if (claims.token_use !== "access") throw new Error("not a card for the door");
  if (claims.client_id !== clientId) throw new Error("for another app");
  if (claims.exp <= Date.now() / 1000) throw new Error("it has run out");
  return claims;
}
```

The function in `cancel.mjs`. The `signups` above it stays as it is, and `import { check } from "./check.mjs";` goes at the very top:

```js not-run
export function cancel(request, settings) {
  let claims;
  try {
    claims = check(request.headers.authorization?.replace("Bearer ", ""), settings);
  } catch {
    return 401;
  }
  const { signupId } = JSON.parse(request.body);
  const signup = signups.get(signupId);
  if (!signup) return 404;
  if (signup.owner !== claims.sub) return 403;
  signups.delete(signupId);
  return 200;
}
```

### Common mistakes (for the AI only)

- Taking the card apart without checking the stamp. That it comes apart doesn't mean it's real.
- Calling the API with the ID token.
- Checking the card, and then still using the name from the `body` afterwards.
- Writing the card in the log. Everybody can see the log, and the card hasn't run out yet.
- Using the email address as the number. People change it, and the old one may go to somebody else.

### Explain it back

1. The office asks: we've got Cognito now, so how could anybody still cancel somebody else's place? What do you say?
2. Why isn't it enough to check that the token's signature is valid?

For the AI only: Cognito only looks after who they are. Whether they may cancel this one is for us to check, with the number on their card against the number in the sign-ups. Before, it was held up against a number they'd written themselves. For the second: a valid signature only proves who issued the token and that nobody changed it. I still check the issuer, the app, the expiry and the token type, and then whether this person may touch this record.

### Next

Write down what you built: it was all clicked together, and nobody can click it again.
