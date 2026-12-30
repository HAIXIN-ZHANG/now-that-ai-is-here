---
name: Describe an API with OpenAPI
line: The documentation says seats. What arrives says left. Both of them were very sure.
need: Having written a GET and a POST with Express, and having seen Zod
time: 50 min
out: A page about your API that you can click on and try, and that matches the code
where: signup-api
checked: 2026-12-30
---
## Explanation

There’s no recipe for Nonna’s ragù. Ask her, and she says: a bit of salt, wine until it looks right, cook it till it’s done.

She isn’t hiding anything. She’s been making it for forty years, and her hands know how many minutes “till it’s done” is. You make it the way she said, and what comes to the table is another dish.

People who write APIs often talk like that too. “Just call the one for ordering flowers. The parameters are more or less the usual ones.”

### One description that both can read

An explanation written in the chat can’t be found again two days later. Write it as a document, and people can read it, but programs can’t, and nothing can check it for you.

OpenAPI is an agreed way of writing it down, in JSON or YAML, that says these things clearly:

- which addresses there are, and which methods each of them takes;
- what has to be handed in, and which parts can’t be left out;
- what comes back, what it looks like when it worked and what it looks like when it didn’t.

A florist’s with only one endpoint, for ordering flowers, looks like this written down:

```json
{
  "openapi": "3.1.1",
  "info": { "title": "Florist", "version": "1.0.0" },
  "paths": {
    "/bouquets": {
      "post": {
        "summary": "Order a bunch of flowers",
        "requestBody": {
          "required": true,
          "content": { "application/json": { "schema": { "$ref": "#/components/schemas/NewBouquet" } } }
        },
        "responses": {
          "201": { "description": "Ordered" },
          "409": { "description": "Sold out for today" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "NewBouquet": {
        "type": "object",
        "required": ["flower", "stems"],
        "properties": {
          "flower": { "type": "string", "examples": ["tulips"] },
          "stems": { "type": "integer", "minimum": 1, "maximum": 99 }
        }
      }
    }
  }
}
```

It looks long. Read it through and it’s one sentence: send a `POST` to `/bouquets` with the name of the flower and how many stems, from 1 to 99 of them; if it’s ordered that’s 201, and if they’re sold out it’s 409.

`$ref` is “what it looks like is written over there, go and look”. If the same shape’s needed in several places, one copy’s enough.

Nonna’s “a bit”, in here, is `"minimum": 1, "maximum": 99`.

### What can you do with it once it’s written?

Because the way of writing it is agreed, a lot of tools know it.

The one you see most is Swagger UI. It reads this file and draws a web page from it. Every endpoint opens out, you fill in a few boxes, press once, and it’s really sent. Whoever’s writing the page doesn’t have to wait until you’re free, or ask, “What was that field called again?”

There are also tools that go by it to make TypeScript types for the front end, or to put up a pretend back end, so that work on the page can start before the real one’s written.

When you have an AI call an API, you often begin by showing it this description too. If something’s wrong in there, it’ll follow it and get it wrong.

While we’re at it, get to know the names. This specification used to be called Swagger. At the end of 2015 it was handed over to a foundation to look after, later it was renamed OpenAPI, and the name Swagger stayed with those tools. In job ads you often see the two mixed up, and mostly they mean the same thing.

### The hardest part is keeping it true

On the first day, the documentation’s always right.

Later on somebody renames `stems` to `count`. They change the code, they change the tests. The documentation’s in another file, and nobody thinks of it. It won’t give an error. It just goes on quietly telling you about last month.

Out-of-date documentation is more trouble than none. With none, people come and ask. With some, they believe it, write to it for a whole afternoon, and then begin to doubt themselves.

To keep it true, two sides have to become one:

- **Let it grow out of the code**: the rules that check the input and the ones in the documentation are the same copy. Change it once, and both change together.
- **Write the description first and have the code follow it**: the front and back ends talk this file through, then each goes off and does their part, and tests see whether it matches.

For a small project the first saves work. When several teams work together the second’s often used, because what matters is talking it through first.

### Growing it out of Zod

If you’ve already written the checks with Zod, those rules can become the shape in the documentation straight away. This piece has to be run in a folder where `zod` is installed:

```js not-run
import * as z from 'zod';

const NewBouquet = z.object({
  flower: z.string().min(1),
  stems: z.int().min(1).max(99),
});

console.log(JSON.stringify(z.toJSONSchema(NewBouquet).properties.stems));
```

It prints:

```text
{"type":"integer","minimum":1,"maximum":99}
```

That’s the same as the one written by hand above. If it’s changed one day to 50 stems at most, the documentation changes along with it.

It can look after the shape, and not the meaning. When you’d get a 409, whether you can cancel once it’s ordered: somebody still has to write a sentence about that.

### In FastAPI it’s there already

With FastAPI, you don’t have to write this file. The types and the checks are all in the code, and it makes it while it’s at it. `/openapi.json` is for programs and `/docs` is for people, and what draws that page is Swagger UI.

It only knows what you’ve told it, though. The 404 and the 409 that you throw yourself inside a function don’t turn up in the documentation by default. You add them on the decorator:

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Florist")


class NewBouquet(BaseModel):
    flower: str = Field(min_length=1, examples=["tulips"])
    stems: int = Field(ge=1, le=99)


@app.post("/bouquets", status_code=201, responses={409: {"description": "Sold out for today"}})
def order(new: NewBouquet):
    if new.flower == "tulips":
        raise HTTPException(status_code=409, detail="Sold out for today")
    return new
```

It writes a 422 for you as well, because it knows that it’s going to check.

### Who’s this page for?

`/docs` is very handy, and it’s handy for everybody. For an API that’s only for your own use, think before it goes live whether people outside should be able to see it too.

Hiding it doesn’t make it a lock. An endpoint that ought to check who’s signed in still has to check. You can put the documentation away in a drawer, and the door’s still the same door.

## Topic · Describe an API with OpenAPI

### Before we start

1. Have you used somebody else's API? Did you read the documentation, ask somebody, or try things one by one until it worked?

### Starting code

This group shares the folder `signup-api` with the Node.js and Express group. Every topic makes files of its own in it and leaves the others' alone. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

If there's already a `signup-api`, go into it and run `npm install express zod swagger-ui-express`. If you've installed them before, typing it once more does no harm. If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod swagger-ui-express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name and change both places in that block that say `signup-api`.

When it's installed, have a look at `package.json`. The number after `express` should start with 5, and `type` should be `module`. The code in this group all uses `import`. If your AI or an old guide gives you `require`, ask it to change that, and don't mix the two.

Open the folder in VS Code and make two new files. If there are already files with those names, see first whether you want to keep them, and if you do, choose other names.

`docs.js`:

```js
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import * as z from 'zod';
import openapi from './openapi.json' with { type: 'json' };

const courses = [
  { id: 1, name: 'English', left: 3 },
  { id: 2, name: 'Maths', left: 0 },
];
const signups = [];

const NewSignup = z.object({
  courseId: z.int().min(1),
  name: z.string().trim().min(1).max(40),
  people: z.int().min(1).max(4),
});

const app = express();
app.use(express.json());

app.get('/courses', (req, res) => {
  res.json(courses);
});

app.get('/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));
  if (!course) {
    res.status(404).json({ error: 'No such course' });
    return;
  }
  res.json(course);
});

app.post('/signups', (req, res) => {
  const result = NewSignup.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: 'Something is not filled in correctly' });
    return;
  }
  const course = courses.find((item) => item.id === result.data.courseId);
  if (!course || course.left < result.data.people) {
    res.status(409).json({ error: 'Not enough places' });
    return;
  }
  course.left -= result.data.people;
  const signup = { id: signups.length + 1, ...result.data };
  signups.push(signup);
  res.status(201).json(signup);
});

app.get('/openapi.json', (req, res) => {
  res.json(openapi);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

const port = process.env.PORT ?? 3000;
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port + '/docs');
});
```

`openapi.json`:

```json
{
  "openapi": "3.1.1",
  "info": { "title": "Course sign-up", "version": "1.0.0" },
  "paths": {
    "/courses": {
      "get": {
        "summary": "See all the courses",
        "responses": {
          "200": {
            "description": "The list of courses",
            "content": {
              "application/json": {
                "schema": { "type": "array", "items": { "$ref": "#/components/schemas/Course" } }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Course": {
        "type": "object",
        "required": ["id", "name", "seats"],
        "properties": {
          "id": { "type": "integer", "examples": [1] },
          "name": { "type": "string", "examples": ["English"] },
          "seats": { "type": "integer", "description": "How many places are left" }
        }
      }
    }
  }
}
```

Run `node --watch docs.js` and open `http://127.0.0.1:3000/docs`. Whichever file you change, save it, wait until the terminal says it's started again, and then refresh the page.

Don't go on until you see the "Running" line. If it says `EADDRINUSE`, there's already another program on this port. Don't close it, and don't go on trying things either, or it's that one you'll be asking. Open on another port: `PORT=3005 node --watch docs.js`. For the addresses below, go by what comes after "Running", and don't just remember 3000.

### Quick checks

1. (Step 1) You'd like a sentence on the `/docs` page to say something else. Do you change that page?
2. (Step 2) Four endpoints use the same shape through `$ref`. You add a field to it. In how many places?
3. (Step 4) The documentation is made from the code. Somebody changes when you get a 409. Does the sentence about it change by itself?

### Goals

- Read an OpenAPI file, and add an endpoint's address, what it takes and what it gives back.
- Try an endpoint directly in Swagger UI.
- Have the input rules in the documentation come from the code, without copying them out a second time.

### Leave out

Writing it in YAML, making types for the front end, how to put signing in into the documentation, versions of an API, and GraphQL.

### References

<https://spec.openapis.org/oas/latest.html>
<https://learn.openapis.org/>
<https://zod.dev/json-schema>
<https://github.com/scottie1984/swagger-ui-express>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open `/docs`, open out `GET /courses`, press Try it out and then Execute. Compare the shape of `Course` in the documentation with what really came back, item by item | You find the one that's different: it's `seats` in the documentation and `left` in what came back. You change the documentation and not the code, and after a refresh they match |
| 2 | Add a piece for `/courses/{id}`: one number, 200 is one course, and 404 is one error. Write the shape of the error as `Error`, in `components` | There's one more on the page. Fill in 1 and it's English, fill in 9 and it's 404, and both are in the documentation |
| 3 | Add a piece for `POST /signups`: write the shape of what's handed in, `NewSignup`, by hand for now, with three answers, 201, 400 and 409 | On the page you can change the example a little and sign up, and see 201. Sign up for Maths and you see 409 |
| 4 | Change the most people from 4 to 6, only in the Zod in the code, and look at the documentation. Then have `NewSignup` come from `z.toJSONSchema`, and do it again | The first time it's still 4 in the documentation, and the second time it turns to 6 by itself. The one written by hand in `openapi.json` has been deleted |

### Tutor notes and answer key (for the AI only)

**Step 1**

Ask me first who wrote this page. `docs.js` hands `openapi.json` to Swagger UI, which only does the drawing. When the documentation and the code differ, there's no error of any kind. Which side counts? People are already using `left`, and changing the code would break things for them, so here it's the documentation that changes. The one in `required` has to change too.

Ask before moving on: The front end followed the old documentation and wrote `course.seats`. What will they see?

Listen for: `undefined`. The page says "undefined places left", or has a blank, and there's no error either.

**Step 2**

If I'm stuck: in the documentation the address is `/courses/{id}`, with curly brackets and not a colon. The number goes in `parameters`: `{ "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }`, and one in the path always has to be `required`. For an answer with a body, copy the piece from `/courses`, take away the `items` layer, and `$ref` straight to `Course`. With a comma missing in the JSON, `node` simply stops with a `SyntaxError`, which says which line and which character. VS Code draws a red line too.

Ask before moving on: Why does 404 have to be in the documentation as well?

Listen for: Whoever writes the page has to have a sentence ready for it. If it isn't there, they'll think it's always found.

**Step 3**

If I'm stuck: `requestBody` and `responses` are side by side. The three in `NewSignup`: `courseId` is a whole number, `name` is 1 to 40 characters, `people` is a whole number from 1 to 4, and all three are in `required`. For 201 it's enough to write only `description` for now, and if I like I can add a `Signup` later. Every answer has to have a `description`. Without it, it doesn't follow the specification, and the page won't necessarily tell you. 400 is filled in wrongly, and 409 is not enough places. Why you'd get a 409 can't be written in the shape, and has to go in `description`.

Ask before moving on: When you press Execute on this page, is that really signing up?

Listen for: Yes. It really sent the request, and there really are fewer places. The practice server goes back to how it was when it starts again. One that's online won't.

**Step 4**

The first time: change `max(4)` to `max(6)`, save, and see that it's still 4 in the documentation. That's drifting apart.

The second time, in `docs.js`, add a line before `app.get('/openapi.json', …)`:

```js
openapi.components.schemas.NewSignup = z.toJSONSchema(NewSignup, { io: 'input' });
```

`io: 'input'` says you want "what it looks like when it's handed in". Here the two are the same. They'd be different if there were defaults or conversions. The `courseId` that comes back has an extra, very large `maximum`. That's the biggest whole number JavaScript can count exactly, and you can ignore it. An extra line with `$schema` is normal too. 3.1 uses the JSON Schema way of writing.

Ask before moving on: Where else can it still drift apart?

Listen for: `Course` is still written by hand, and so are the status codes. You could write a Zod schema for what's sent back too, and add a test to compare.

Once it's been tried, 6 can go back to 4.

**Watch for**

Writing `"swagger": "2.0"` from an old guide, where the parameters are written differently as well. Here it's `"openapi": "3.1.1"`. Writing the documentation in comments, with a long `@swagger` piece above every route. It works, and it's still a second copy written by hand. Putting real passwords or phone numbers in the examples. A lot of people will see the documentation. Writing only what it looks like when it works, and not when it doesn't. Having an AI write the front end from the documentation, without checking first that the documentation's up to date.

### Quick check answers (for the AI only)

1. No. Swagger UI only draws it from `openapi.json`, so change what that file's made from.
2. One. They all point to the same copy.
3. No. The shapes come from the code, but the meaning doesn't. Somebody has to rewrite that sentence, or a test has to notice.

### Explain it back

1. A workmate says, "The code's the best documentation, there's no need to write this." What do you say?
2. How do you keep your API docs in sync with the code?

For the AI only: The person writing the page can't always read the back end's code, and shouldn't have to go digging for the name of one field. A description can be read and tried out, and tools can use it. If more than half of it's generated from the code, it isn't much work either. I generate the request schemas from the same Zod rules the server uses to check input, so there's only one copy. For the rest, I try the endpoints against the docs or add a test.

### Next

Authentication and authorisation: what's different. The endpoints are all written. Who's allowed to come and use them?
