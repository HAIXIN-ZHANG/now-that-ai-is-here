---
name: Writing tests with pytest
line: Before you believe the scales, weigh a bag of rice.
need: Python functions, and having installed a package with uv
time: 40 min
out: A set of tests that catch mistakes
where: python-practice
checked: 2026-12-30
---
## Explanation

You’ve bought new bathroom scales. You step on, and since last week you’ve put on three kilos.

You step off, go to the kitchen and come back with a bag of rice in your arms. It says ten kilos on the bag. You put it on. Thirteen. You feel a great deal better.

A test is that bag of rice. Take something you already know the answer to, put it on and see what it says.

### A function and an assert

pytest is the testing tool people use most with Python. You have to install it: `uv add --dev pytest`. `--dev` says you only need it while you’re writing code.

First, something to test. `scale.py` works out what it costs to post something by weight:

```python
def postage(kg):
    if kg <= 0:
        raise ValueError("the weight has to be more than 0")
    if kg <= 1:
        return 12
    return 12 + (kg - 1) * 5
```

Next to it goes `test_scale.py`:

```python
import pytest

from scale import postage


def test_first_kilo_has_one_price():
    assert postage(1) == 12


@pytest.mark.parametrize("kg, money", [(0.5, 12), (2, 17), (3, 22)])
def test_known_weights(kg, money):
    assert postage(kg) == money


def test_nothing_to_send():
    with pytest.raises(ValueError, match="more than 0"):
        postage(0)
```

Type `uv run pytest` and the last line says `5 passed`.

There’s no `describe` and no `expect(…).toBe(…)`. Start the filename with `test_`, start the function name with `test_`, and it finds them by itself. To check something you write one `assert`, followed by what you believe to be true.

The `parametrize` in the middle is the same thing done with different numbers. One function and three sets counts as three, and if one of them breaks it tells you which.

The last one’s the other way round. This is supposed to raise an error, and it’s only a failure if it doesn’t.

### When it breaks, it has plenty to say

Change `* 5` to `* 6` and run it again, and it sets the two sides out for you:

```text
E       assert 18 == 17
E        +  where 18 = postage(2)
```

It got 18. It should have been 17. The 18 came from `postage(2)`. Other tools want you to pick the right phrase before they’ll tell you this much. Here a plain `assert` does it.

### You have to know what’s on the bag

There’s a kind of test that’s very quick to write and no use whatsoever:

`assert postage(3) == 12 + (3 - 1) * 5`

What’s on the right is copied from the code. If the code’s wrong it’s wrong too, and the pair of them stand there nodding at each other.

On the right you want the number you worked out somewhere else. Do it on paper or look it up in the price list. When you have an AI write tests, this is the place most worth looking at. Quite often it’s read the code first and then decided what the answer “should” be.

There’s something else to guard against. If a test has never once failed since the day it was written, how do you know it’s awake? When you’ve finished, break the code on purpose and see whether it shouts. If it does, put the code back.

### After the decimal point

`assert 0.1 + 0.2 == 0.3` doesn’t pass. Computers are always a tiny bit out when they store decimals. Write `assert 0.1 + 0.2 == pytest.approx(0.3)`, which means near enough will do.

And which ones do you test? The ones on the edge. Exactly one kilo, zero, nothing at all, the very most you allow. From the ones in the middle, one’s enough.

You took the scales back. On the new pair the bag of rice weighs exactly ten kilos. Then you got on.

## Topic · Writing tests with pytest

### Before we start

1. How do you usually know a function you've written is right?
2. What does `uv --version` say? If it isn't there, do “Virtual environments, and installing packages with uv” first, or install uv the way that topic shows.

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once. Then install pytest, which you only need while writing code:

```bash
uv add --dev pytest
```

Open that folder in VS Code and make a new file, `price.py`. If you already have one with that name, choose another. The rules: a course costs 120 dollars. Three or more get 10% off. You can sign up for five at most in one go:

```python
def price(courses):
    if courses < 1 or courses > 5:
        raise ValueError("sign up for 1 to 5 at a time")
    money = courses * 120
    if courses > 3:
        money = money * 0.9
    return money
```

To run the tests, type `uv run pytest`. It looks for files in this folder that start with `test_`.

### Quick checks

1. (Step 1) How does pytest know which functions are tests?
2. (Step 2) You want to test the same thing with several sets of numbers. What's the shortest way to write it?
3. (Step 3) How do you test “this should raise an error”?

### Goals

- Write a test, run it and make sense of why it says something's wrong.
- Use `parametrize` for several sets, and `raises` for what should be an error.
- Pick numbers on the edge, and break the code on purpose once you've finished.

### Leave out

Fixtures, stand-in objects (mocks), coverage, and testing an API, which is in “Test your endpoints” in the FastAPI list.

### References

<https://docs.pytest.org/en/stable/getting-started.html>
<https://docs.pytest.org/en/stable/how-to/parametrize.html>
<https://docs.pytest.org/en/stable/how-to/assert.html#assertions-about-expected-exceptions>
<https://docs.astral.sh/uv/concepts/projects/dependencies/#development-dependencies>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `test_price.py`, test that one course is 120 and get it to pass. Then test exactly three. Work out what it should be from the rules, on paper | One passes and one doesn't. You can read that it came to 360 and should have been 324. Put the code right by the rules and both pass |
| 2 | Turn one to five courses into a single `parametrize` | One function, and all 5 show as passed. The five answers aren't sums copied from the code |
| 3 | Test that 0 and 6 courses raise an error. Then break the code on purpose three times and see which test shouts | All 7 pass. Each of the three breaks turns at least one red, and putting it back makes them all green |

### Tutor notes and answer key (for the AI only)

**Step 1**

Look at the rules and not the code, and have me write down on paper what three courses should cost. The essential point: filename and function name both start with `test_`, with an `assert` inside. On the left is what it worked out, on the right is what I worked out. Hints in order: `from price import price`. `assert price(3) == 324`. The rule says three or more, and the code says `> 3`. If it says `no tests ran`, check both names.

Ask before moving on: A test fails. Does that always mean the code's wrong?

Listen for: No. The number on the right may be wrong, or the rule may not be clear. Go back to the rule before deciding which side to change. Don't change the number on the right just to turn it green.

**Step 2**

If I've never written one, show me the postage in the explanation. Hints in order: `@pytest.mark.parametrize("courses, money", [(1, 120), …])`. The function's parameter names match the ones in that string. The five numbers are 120, 240, 324, 432 and 540. The essential point: the decimals here happen to compare equal. If one day you get a long string of digits, use `pytest.approx`.

Ask before moving on: If an AI writes these five numbers, what do you check?

Listen for: That they came from the rules and not from running the code. If the code was wrong at the time, it would take the wrong ones as the right answers.

**Step 3**

Hints in order: `with pytest.raises(ValueError):`, with the call indented inside it. You can use `parametrize` for the two numbers too. Break it three times, one place at a time. Change `0.9` to `0.8`. Change `>=` back to `>`. Change `> 5` to `> 6`. If nobody shouts at one of them, there's nobody watching that edge, so add a test.

Ask before moving on: If you'd only tested two and four courses, which of the three breaks would have got past?

Listen for: The last two. Numbers in the middle don't show mistakes at the edge.

### Quick check answers (for the AI only)

1. By name. Files and functions both start with `test_`.
2. `@pytest.mark.parametrize`.
3. `with pytest.raises(the kind of error):`.

### Common mistakes (for the AI only)

- It also finds a file called `price_test.py`, but it won't find `testprice.py`.
- Putting several lines inside one `with pytest.raises`. The first raises the error and the rest never run.
- Printing something in a test and checking it by eye. Without an `assert` it always passes.
- `No module named 'price'`: you're not running it from this folder. Try `uv run python -m pytest`.

### Explain it back

A colleague says, “The tests are all green, so there's nothing wrong.” What one thing would you ask? How do you know your test really works?

For the AI only: Ask which numbers were tested, where the expected answers came from and whether anyone has broken the code on purpose. Green only says that what was written down is right. To know a test works, break the code and see it fail. If it stays green, it isn't testing what you think it is.

### Next

What JavaScript developers get wrong first: especially the things that don't report an error.
