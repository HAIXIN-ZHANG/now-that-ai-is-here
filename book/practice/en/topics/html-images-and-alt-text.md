---
name: Images and alt text
line: The picture never turned up. The page is left holding a question mark.
need: A web page you’ve written, and relative paths
time: 30 min
out: A course page that still makes sense without its pictures
checked: 2026-12-25
---
## Explanation

You’re driving to a wedding. The invitation is on your phone and it’s a picture. You’ve got both hands on the wheel, so you ask the phone to read it out.

“Image,” it says.

You wait. That’s all it has to say. What time, which hall, all of that is drawn inside the picture.

### The page only knows where to look

Make two files in the same folder. The first is `invite.svg`. An SVG is a picture written out as text. The browser draws it from the description, which saves you hunting for a photo.

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">
  <rect width="900" height="600" fill="#f4dfe0"/>
  <text x="450" y="280" font-size="70" text-anchor="middle">Mina and Theo’s wedding</text>
  <text x="450" y="400" font-size="50" text-anchor="middle">10 April, 5 pm, Lakeside Hall</text>
</svg>
```

The second is `invite.html`. Open it in a browser.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Invitation</title>
<h1>Please come</h1>
<img src="invite.svg">
<p>Parking is through the east gate.</p>
</html>
```

`<img>` has no closing tag because nothing goes inside it. The picture is a separate file. `src` only says where to fetch it from, starting in the folder this page lives in.

Anything you have to fetch might not be there. Change `invite.svg` to a name that doesn’t exist, say `invite-old.svg`, and refresh. The pink invitation is gone and there’s a little broken-image icon in its place. The rest of the page is as warm as ever. Please come. Parking is through the east gate. The east gate of what?

### Put in a word for it

Leave the name wrong for now and add `alt`, which is short for alternative text.

```html
<img src="invite-old.svg" alt="Mina and Theo’s wedding, 10 April, 5 pm, Lakeside Hall">
```

There’s still no picture, but the time and the place are back. It’s also the line the phone in the car would read. People who can’t see the screen get around the web with a screen reader, and this is how every picture reaches them.

You don’t need to write “This is an image of”. The screen reader says that part itself. It’s no help to mention that the background is pink or the writing is centred, either. Before you write, cover the picture with your hand. What does the reader no longer know? Write that down.

So one photo can need different words in different places. Take a shot of Lakeside Hall from the outside.

| Where it’s used | What to put in `alt` |
|---|---|
| In the invitation, so people know which building to walk up to | Small white hall by the lake, with two pine trees at the door |
| The whole picture is a link back to the album | Back to the album |
| Under a heading, because it looks nice | Nothing at all, written `alt=""` |

Leaving it empty, as in the last row, is different from leaving it out. Empty means “don’t worry about this one”, and the screen reader moves on. Leave `alt` out and you’ve forgotten to say anything. There’s still a picture standing there with no name, and some software has nothing left to read but the filename. I, M, G, underscore, two, zero, four, one.

In Chrome or Edge, select the `<img>` in Inspect and open the Accessibility pane to see the difference. Give it words and they become the image’s name. Leave `alt` empty and the image isn’t handed to the screen reader at all.

Change `src` back to `invite.svg` and keep the `alt`.

### Wider than the phone

This invitation is 900 pixels wide. Bring the window in to 360 and you have to drag the page sideways to see all of it. Add this line above the `<h1>`.

```html
<style>img { max-width: 100%; height: auto; }</style>
```

`max-width: 100%` means no wider than whatever the picture sits in. It won’t stretch a small picture. `height: auto` lets the height follow the width. Measured again, the image is 344 wide and 229 high, still the shape it was drawn in.

### The words get there first

Text usually arrives before pictures do. Until a picture turns up, the browser doesn’t know how tall it is, so it doesn’t save it any room.

On your own computer the file arrives too quickly for you to notice. So we held it back by half a second in Chrome, in a window 360 wide, and measured. The parking line first appeared 114 pixels from the top. When the picture landed, it dropped to 329. If that line had been a link and your finger was already on its way down, you’d have tapped something else.

Write in the picture’s own size.

```html
<img src="invite.svg" width="900" height="600"
  alt="Mina and Theo’s wedding, 10 April, 5 pm, Lakeside Hall">
```

This time the line stayed at 329 from start to finish. The browser uses 900 and 600 to work out the proportions. How big the picture ends up is still decided by that `<style>` line.

### When a picture looks wrong

| What you see | What it probably is |
|---|---|
| A broken-image icon with the words from `alt` | The picture didn’t arrive. Find its row in the Network panel of Inspect and see which address the browser really asked for. |
| Nothing, not even the icon | It didn’t arrive either, and `alt` happens to be empty. |
| Tall and thin, as if someone picked it up by the ears | There’s a `width` and a `height`, but no `height: auto`. |
| The page slides sideways on a phone | `max-width: 100%` is missing. |

## Topic · Images and alt text

### Before we start

When the internet is slow and the pictures don't load, can you still tell what a page is about?

### Starting code

Create a new folder called course-images, open it in VS Code and make these three files. The pictures are short pieces of code that the browser draws, so there's nothing to download.

images/poster.svg

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#e8d9c5"/>
  <text x="600" y="380" font-size="120" text-anchor="middle">English taster</text>
  <text x="600" y="520" font-size="64" text-anchor="middle">Sunday 10:00, activity room, level 2</text>
</svg>
```

images/wave.svg

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="40" viewBox="0 0 600 40">
  <path d="M0 20 Q75 0 150 20 T300 20 T450 20 T600 20" fill="none" stroke="#b08d57" stroke-width="4"/>
</svg>
```

index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Course enrolment</title>
  </head>
  <body>
    <h1>Course enrolment</h1>
    <p>This weekend's courses. First come, first served.</p>
  </body>
</html>
```

### Quick checks

1. (Step 1) An image won't load. Which two things do you check first?
2. (Step 2) A little tick stands beside the word "Paid". Should its alt say anything?
3. (Step 3) An image has width="900" and height="600", with max-width: 100% and height: auto. How high is it in a column 300 wide?

### Goals

- Put an image on a page without it spilling over a small screen.
- Write alternative text for what an image does, not what it looks like.

### Leave out

srcset and images in several sizes, compression tools and making icons.

### References

<https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_images>
<https://www.w3.org/WAI/tutorials/images/decision-tree/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put the poster on the page and keep it inside a narrow screen | The poster shows, and at a width of 375 the page doesn't slide sideways |
| 2 | Write a suitable alt for the poster and one for the wave, then break both paths on purpose | Without the poster you can still read the time and place. Without the wave nothing extra appears |
| 3 | Stop the text jumping while the image loads, then choose alt for three other pictures | Width and height are set, the shape is right, and each of the three choices has a reason |

### Tutor notes and answer key (for the AI only)

**Step 1**

An img has no closing tag. src says where the picture is and alt holds the words for anyone who can't see it. A relative src starts from where this page is. If a picture won't load, check the path first, then upper and lower case in the name. Start with `<img src="images/poster.svg" alt="">` and leave alt for the next step. If it's wider than the screen, add `<style>img { max-width: 100%; height: auto; }</style>` in the head. height: auto lets the height follow the width.

Ask before moving on: It works on your computer and gives a 404 online. What's the most likely reason?

Listen for: Upper or lower case doesn't match, or the image was never committed.

**Step 2**

Ask what a reader would no longer know if the picture were taken away. That's the alt. Words on a poster are information, so they have to be written out. Decoration gets `alt=""` and a screen reader skips it. Leaving alt out isn't the same: some screen readers then read the filename. If stuck, ask which three things someone needs from the poster. They don't need to write "image:", as the screen reader announces that. Put the wave below the sentence. What goes missing without it? One good answer is "English taster, Sunday 10:00, activity room, level 2" for the poster and an empty alt for the wave.

Ask before moving on: "A beige poster with black writing in the middle" is accurate. Why is it no use?

Listen for: It describes the look and leaves out the time and place.

**Step 3**

Images arrive after the text. The browser doesn't know the height in advance, so the text below gets pushed down. With `width="1200" height="800"` on the img it can keep the right space free. Those are the picture's own dimensions, not the size on screen. They're in the first line of the svg. Then ask about three pictures: a search button with only a magnifying glass on it, a photo of a teacher with the name written beside it, and a chart of enrolments over the last three months. Go back to the same question each time. The button gets its job, "Search". The photo can be empty because the name is already there. The chart gets its conclusion, with the numbers given separately in text or a table.

Ask before moving on: Is it all right if the time and place appear only on the poster?

Listen for: Not really. Put them on the page as text too, so people can copy, search, translate and enlarge them.

Watch for an absolute path from their own computer, an alt stuffed with keywords, and pictures taken from the web. For a public page they should use their own photos or check the licence.

### Quick check answers (for the AI only)

1. The path, counted from the folder the page is in, and the name, with its capitals and its ending.
2. No, write alt="". The word beside it says it already, and nobody needs to hear it twice.
3. 200. The two numbers give the proportions, and the space is kept before the picture arrives.

### Explain it back

How do you decide what to write in alt?

For the AI only: I ask what the reader would miss without the image and write that. If it's only decoration, I use an empty alt.
