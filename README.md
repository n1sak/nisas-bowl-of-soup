# Nisa's Bowl of Soup

A single-page, hand-drawn website. Every picture on it is one of Nisa's own drawings, except a few things drawn in her style at her request: the extra soup toppings in the secret kitchen's soup maker, the little chili beside the surprise button on the projects page, the faint squirts and drops that go into the soup, and the little curved arrow by the spoon (see `js/sections/kitchen-art.js`).
The code only crops, layers, moves and fades them.

## Seeing it

Double-click `index.html`, or, from this folder, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What happens on the page

1. **The opening.** "welcome to", "Nisa's" and "bowl of soup" write themselves in, one row at a time. The heart drops onto the i. The plain bowl appears and its steam starts to boil, and "cs + math @ yale · linkedin" fades in under it, in her letters (words in `tagline` in `js/content.js`; its place on each screen size is `tagline` in the layouts in `js/drawings.js`). When the table is set, the line rides down with the bowl and sits under Nisa's soup. "linkedin" opens her LinkedIn in a new tab (on the opening, without starting the film); her wavy line shows under it only on hover. The line steps away while a page is open.
2. **Sitting down.** Once the bowl is up, "scroll down!" bounces inside it, in Nisa's letters (a little lighter than the other words). One scroll (or a tap, or Enter) plays the rest by itself in about five seconds; scrolling up pulls it back. The three rows of lettering spread apart and swing as they tuck into the corner, with the heart hopping along. The plain bowl is carried (with little hops) to the middle and fills into the "nisa's soup" bowl. The spoon slides in and the soup sloshes. The steam rises and the table line draws itself. The condiments are set down one at a time with a small drop and a little tilt, and the limes roll in a short way. Finally your three *slurp*s float up out of the bowl.
3. **The table.** This is home, and it doesn't scroll. The steam sways, the spoon rocks, and now and then a bottle hops.

Clicking a condiment first puts some of it into the soup (`js/splash.js`). The sriracha hops over the bowl, tips and squirts in. The soy sauce tips and drips. From the limes, only the front cut half (cut out of her drawing) goes over the soup: it's squeezed, drips, then falls in. From the chili bowl, one whole chili (cut out of her drawing) goes over and is diced, and the pieces fall in. While a lime half or chili is away, it's missing from the drawing on the table (hidden, not changed). Everything that falls in disappears at the soup's surface. The squirts and drops are kept faint. Then the soup sloshes and steams, and the spoon stirs. Then the whole table shrinks into a small strip at the top of the screen (steam and all) and that section opens underneath it as the main thing, so it stays one page. The little table stays pressable: press another thing on it and it goes into the soup too, and the page underneath changes to its section. A long section scrolls like a normal page, and the little table scrolls away with it (nothing stays stuck to the top). On a phone the page can be dragged from anywhere (over the photos, the paper beside them, or the little table), and a tap on the little table still reaches it. Only the secret kitchen (and its game) is a page of its own, with the table out of the way:

| Object | Section | Interaction |
|---|---|---|
| The bowl (or its spoon) | about me | At the table, a little curved arrow points to the spoon, with "click me" in her letters riding along the top of its curve (it's hidden during the intro and while a page is open). Pressing it: your three *slurp*s float up, then "about me" opens under the table. Her little table is in the corner here too, and a click on the bowl or the spoon also takes you back. The spoon lifts a little out of the soup, and really stirs: grab it and go round in circles, and it swings round and dips in and out of the soup with your hand while the soup sloshes and steams. Two full circles, or "click me to stir for a surprise" (which does the same stir by itself), opens the photo album. "back to the table" from there goes to the table. |
| Sriracha | photo album | A scrapbook whose pages turn: click, the little < and > in her handwriting either side of the book, swipe, arrow keys, or squeeze the bottle again. Five spreads, one per group (yale, soup, engineering, adventure, friends for life), each with its name written at the top. On a phone, one page shows at a time and each group runs over a few pages of about five photos each (a `big` photo counts as three), so the photos stay a good size; captions there are written a little smaller (15px instead of 18px). The book is book-shaped (two pages, each 3 wide by 4 tall), outlined with Nisa's wavy line, with the same line down the middle as its spine; it's as big as the screen allows, so a little scroll brings all of it in. Each page sets its photos out in neat rows, each given about the same amount of space, whole, not touching and a little tilted; nothing is cropped. A row with fewer photos than the others spreads them across the page and lets them grow a little (up to 1.3×) into the room that leaves. A photo marked `size: 1.25` is drawn a bit bigger than the rest of its row, using room a tall photo beside it leaves spare, so its neighbours keep their size. A photo marked `big: true` gets a row of its own about three quarters of the page wide, and the group's two pages are split so each carries about the same load. Each caption is written on a little white paper label stuck over its photo's bottom edge. If a single word is too long for its label (on a phone, "transportation"), that label is written a little smaller so nothing spills out. Click any photo to see it big (back / next / close, arrow keys, Esc); videos play silently on a loop on the page, and with sound and controls in the big view. |
| Soy sauce | thoughts | Works like the projects list: a plain list of titles, with a small "hover over me to see what it's about" note beside the first. Hover one (or tap or tab to it) and its date, a line about it, and "click to read" open underneath; only one is open at a time. |
| Chilies | projects | A plain list of project names. Hovering one (or tapping it on a phone, or tabbing to it) opens its description and link right underneath. Only one is open at a time, and it folds away when the mouse leaves the list. A small "hover over me to explore the project" note ("tap me…" on phones) sits beside the first name until one is opened. Names are a touch lighter than the other words; the hovered or open one is laid five times over itself (multiply) so it reads darker. The letter pixels are untouched. Under the list, "i dare you to eat this chili (for a surprise)", with a little whole chili beside it (drawn in her style, at her request). Only the word "chili" has her wavy underline. The chili flips, and the secret kitchen opens. |
| (hidden) | the secret kitchen | Only reached through the chili (or `/#secret`, which opens it straight away). The whole table disappears at once as it opens (nothing left fading or growing behind it), and fades back in on the way out. The note reads "play my game OR make a soup!". **Catch the toppings** (first): a game, framed on all four sides by her wavy line. Move her bowl (mouse, finger or arrow keys) to catch the falling condiments. Her hearts are your three lives; a falling heart gives one back. Your best score is kept for the visit. **Make your own soup:** all the toppings sit in one even grid. Every so often three random toppings call out in her letters, one after another: "pick me!", "choose me!", "love me!" (words in `secret.make.shouts`). Once the last has spoken, all three go quiet together and three new ones start again. Click one of her condiments (sriracha, soy sauce, limes) and it flies over her small soup bowl and tips in (the lime is squeezed). Or click one of the 21 pencil-style toppings (chilies, enoki, rice noodles, ramen, udon, a soft-boiled egg, tofu, bok choy, green onion, basil, bean sprouts, tomato, king oyster mushrooms, baby corn, rice cakes, fish balls, naruto, thin-sliced beef, a shrimp, lotus root, nori) and it drops in and floats in the soup, tucked behind the bowl's front rim. Name the soup and the recipe card writes "<name>'s soup" in her letters, with a spice level (chilies and sriracha make it hotter). "slurp it up" floats her three *slurp*s out of the bowl and empties it. **My favorite soup:** the pho ga from Chopstix in Carmel. |
| (on the about page) | experience + positions | Under the intro, "experience:" and three "~" lines (goodnotes, jane street and datadog link to their sites). Under them, "hover over me to see my positions" ("tap me…" on a phone): hovering over it slides the list of positions open below it, and it stays open while the mouse is on the list. A click or tap keeps it open until the next one. Words in `about.now` and `about.positions`. |
| (on the about page) | soup tier list | To the right of "click me to stir for a surprise" (no underline) sit a little "nisa's soup" bowl and a cut lime half, both cut from her drawings. A "->" in her letters points from the words to the bowl (it nudges while the words are hovered), and a smaller "<-" points back at the lime from "(another surprise?!)" (`about.limeNote`; clicking the note opens the tier list too). Clicking the button or the little bowl stirs: her spoon (cut from the same drawing) appears in the little bowl and goes round in step with the big one on the table, then the photo album opens. Clicking the lime squeezes the lime on the table and pops up "my soup tier list": mom's soup on top (not ranked), then her 20 favorites, framed with her wavy line (words in `about.tier`). Esc, "close" or clicking outside closes it. |
| Limes | contact | The links (linkedin, email, github) drip in straight away. Underneath, "squeeze me": hold the lime (or click it) and a note drips out: "send me your favorite soup recommendation!" (words in `contact.squeezeNote`). Right after it sits a little pencil-style phone (`assets/drawings/phone.png`, drawn by Claude at Nisa's request, since none of her drawings has a phone): clicking it copies her number and "number copied!" floats up above it (if a browser won't copy, it offers to call instead). The number goes in `contact.phone.number`, written out in words ("four zero eight …") so bots reading the code don't spot a phone number; it's turned into digits only when the phone is clicked. While it's `null` the phone stays hidden. |

To put the table back down (the page underneath closes): her little table drawing in the top-right corner of each page, with a short wavy underline (it stays in the corner on wide screens; on tall screens it sits at the right, above the title, and scrolls away), "back to the table" at the bottom, Esc, or the browser's back button. Each section also has its own link, for example `/#photos`.

In the bottom-right corner, the whole time (opening, table, every page, secret kitchen), there's a little L and M in her letters, each with a short wavy underline: L opens her linkedin in a new tab; M copies her email and "email copied!" floats up just above the letters for a couple of seconds (if a browser won't copy, M starts an email to her instead) (`corner` in `js/content.js`). They sit on a soft patch of white so a page scrolling under them doesn't run into them, and the big photo view covers them.

**Visits.** Visits are counted with [GoatCounter](https://www.goatcounter.com) (`js/visits.js`): anonymous totals only, no cookies, nothing that identifies a person. Nisa's private dashboard shows visits and unique visitors per day, where people came from, country and region, phone or laptop and browser, plus events for what they did: `open-<room>` each time a condiment's page opens (`open-secret` for the secret kitchen), `copied-email` and `copied-number`. In the bottom-left corner, "unique visitor #1,234" is written in her letters on the same soft patch of white as the L and M (the number is unique visitors from GoatCounter plus `visits.startFrom`, 200 from her last site). Set it up with `visits.goatcounter` in `js/content.js` (the site's code, the "xyz" in xyz.goatcounter.com); while it's `null` nothing is counted or shown. In GoatCounter's settings, "Allow adding visitor counts on your website" must be on for the corner counter, and "Region" under data collection for regions. Visits from the laptop's local copy aren't counted.

**Small surprises**
- Move the mouse quickly through the steam and it leans away, like you're blowing on it.
- Click the heart in the logo and it falls into the soup.
- Click the bowl at the table: your three handwritten *slurp*s float up, then "about me" opens.
- Click the logo to replay the opening.

**Accessibility**
- Everything works by keyboard (Tab, Enter, Esc, arrows) and touch.
- A focused object wiggles.
- With "reduce motion" turned on, the opening is skipped and nothing loops.

## Adding your content

Everything you write goes in **`js/content.js`**. Text that starts with `[placeholder]` shows up grey and dotted on the site, so it's easy to see what's left.

- **Photos:** Nisa's originals are in `photos_videos/` (untouched). Their web copies are in `assets/album/`: photos shrunk to 1400px on the long side and saved as JPG (HEIC doesn't show in most browsers), with location data removed; videos made into 720p MP4. They're listed in `album.groups`, each group with a `title` and its `photos`, like this: `{ src: "assets/album/name.jpg", w: 1400, h: 933, caption: "...", alt: "..." }` (add `video: true` for a video). Move a line to move a photo; `album.unused` holds the ones not shown. `numbered: true` shows a little number on each (temporary, for picking). Photos are never cropped, filtered or framed.
- **Writing:** add entries to `thoughts.entries`. Use `body` (a list of paragraphs) to show the piece on the site, or `link` to send people somewhere else.
- **Projects:** add entries to `projects.items`. Only the `title` shows in the list; `what` and `link` open underneath it. `hint` / `hintTouch` are the little note beside the first name; `surprisePrompt` is the chili button.
- **Secret kitchen:** everything is in `secret`: the intro note, the topping lines (including the drawn toppings) and spice words (`make`), your favorite soup (`favorite.text`), and the game's words (`game`).
- **Contact:** fill in `contact.links`. For email, use `href: "mailto:you@example.com"`.

## How the drawings are used

| File | Where it's used | What was done to it |
|---|---|---|
| `assets/originals/welcome.jpg` | the opening and the logo | Split into four windows: three rows plus the heart. Pixels untouched. |
| `assets/originals/bowl-only.jpg`, `spoon.jpg`, `bowl-steam-only.jpg` | the bowl at the centre of the table | Three layers on one canvas. The spoon's window stops at the soup, so its scoop is hidden until it lifts out; a narrow slot is cut from the bowl where the handle crosses the rim, so the rim doesn't show through it. Pixels untouched. |
| `assets/originals/nisas-soup-spoon.jpg` | kept for reference | The first all-in-one bowl drawing. |
| `assets/originals/condiments-only.jpg` | kept for reference | The earlier condiments with all their labels. The table-line stencil was made from it. |
| `assets/originals/condiments-simple.jpg` | the condiments, and the little chili | The fewer-words version (no "sriracha", "soy sauce", "chilies" or "lime" labels), on the same canvas. Each object is its own window, so it lands whole, with no table line attached. The two chili slices in front of the bowl are also cut out on their own (trimmed along their edges) as the little chili on the projects page. Pixels untouched. |
| `assets/originals/condiments.jpg` | the table line | Shown through `assets/drawings/table-line-mask.png`, a stencil made from the condiments-only drawing that hides the condiments, so only the line is left. The stencil is never seen; it only decides what shows. The line is split so the bowl can sit between the two halves. Pixels untouched. |
| `js/sections/kitchen-art.js` | the extra toppings in "make your own soup" and the little chili by the surprise button, **and nowhere else** | **The only pictures on the site that aren't Nisa's own drawings.** Nisa OK'd new drawings in her style for just these: the soup-maker toppings, the surprise chili, the drops and squirt that go into the soup, and the arrow by the spoon. Drawn a little lighter than her pencil, each trimmed and centred so they line up in the grid, one per frame so the page doesn't freeze. The chilies (soup maker and surprise button) follow her chili bowl: plump pods, short bent stems, soft smudgy shading. They're drawn in the browser with a pencil-like brush (grainy graphite dots along slightly wobbly lines, in her soft grey), the same way every visit. |
| `assets/originals/alphabet.jpg` | every other word on the site (intros, buttons, captions, links) | Each character cut from its box on the sheet, set on one shared baseline, with the template's printed lines left out, and packed into `assets/drawings/handwriting.png`. **Darkened once, with one even adjustment, like the titles**, so small text stays readable. Digits and symbols drawn lightly get one stronger curve of their own, with Nisa's OK, so their tone matches the letters. Her first sheet is kept as `alphabet-first.jpg`. `js/handwriting.js` spells any text with those letters, and the real words stay hidden underneath for screen readers. A character not on the sheet (page 1 only, so no accented letters) falls back to the typed font. On the page, each letter is that strip laid three times over itself (multiplied), so the words read darker and easier (at Nisa's request); the strokes themselves are untouched. |
| `js/motion.js` | how the drawings move | Every move (pours, wiggles, hops, the soup sloshing, the stir) follows one smooth curve, finely sampled and played by the browser, so nothing stops dead at each pose or stutters. Moves only, never the drawings themselves. |
| `js/splash.js` | what goes into the soup | The squirt, drops, squeezed lime half and diced chili, and the "chute" that makes them disappear at the soup's surface. Used at the table and in the soup maker. |
| `assets/drawings/wavy-line.png` | the underline on buttons and links, and the top and bottom of the game's frame | The wavy line from "back to the table", darkened like the titles, stretched to each link's width. |
| `assets/drawings/wavy-line-vertical.png` | the left and right sides of the game's frame | The same wavy line, turned 90°. |
| `assets/originals/slurp.jpg` | the slurp when the bowl is clicked | Split into its three words, which float up one after another. Pixels untouched. |
| `assets/originals/titles.jpg`, `contact-title.jpg` | section titles and "back to the table" | One window per title, each with its little drawing: pho-to album, food pho thought, port-pho-lio, pho starters, contact in-pho. "pho-to album" and "food pho thought" are cut along the gap between them, since the p's tail and the thought cloud overlap in height. The typed words stay hidden underneath for screen readers. Shown from `assets/drawings/titles-dark.png` and `contact-title-dark.png`: **darkened once, with the same even adjustment for both (Nisa's OK)**, so the pale pencil matches the condiments. Strokes and texture unchanged. The white paper is made see-through (each pixel's alpha is how dark it is, so it looks identical on white), so a title never puts a white box over the table when a short window slides it up underneath. `handwriting.png` and `wavy-line.png` are see-through the same way. |
| `assets/drawings/favicon-32.png`, `favicon-512.png`, `apple-touch-icon.png` | the tab icon, and the icon when the site is saved to a phone's home screen | The bowl window from `bowl-only.jpg` (the same one as the table's bowl), centred in a square and shrunk. **Darkened once, with one even adjustment**, because at tab size the pale pencil fades to almost nothing. See-through like the titles; the phone icon keeps white paper behind it, because phones fill see-through icons with black. |
| `assets/drawings/link-preview.jpg` | the picture shown when a link to the site is pasted into LinkedIn, iMessage, Slack or an email (with the title "Nisa Keshwani · CS + Math @ Yale"; the browser tab still says "Nisa's Bowl of Soup") | A picture of the table as the site draws it, 1200 × 630. Nothing in it is new. Retake it if the table changes. |
| `assets/originals/bowl-steam-1/2.jpg` | originals, kept for reference | — |
| `assets/drawings/steam-frame-a/b.png` | the steaming bowl in the opening | Made from the two steam drawings. **Darkened once, with the same even adjustment for both (Nisa's OK)**, and frame B shifted 3px × 19px so the bowls line up. Strokes and texture unchanged. |

White paper in the drawings disappears into the page through a "multiply" blend, so drawings can overlap without white boxes.

The cut lines are in **`js/drawings.js`**, in each drawing's own pixel coordinates. If you re-export a drawing at a different size, scale those numbers to match.

## Drawings that would make it better

In order of impact:

1. **More steam frames for the "nisa's soup" bowl.** Two or three more drawings of only the steam, like `bowl-steam-only.jpg`: same canvas, each a little different. With them the steam would really boil instead of swaying. Add each to `files` in `js/drawings.js` and add a piece `bowlSteam2`, `bowlSteam3`… with the same `rect` as `bowlSteam`; they start cycling automatically.
2. **A loose pencil circle or underline.** It would mark keyboard focus instead of the dashed outline.
3. **Optional:**
   - Photo corners or tape for the scrapbook.
   - A scan of a real sketchbook page for the background.
   - Herbs, sprouts or a napkin, as future sections or surprises.
4. **Every drawing at about 3000px wide, as PNG.** The objects get larger when picked up and would stay crisp on Retina screens.

## Files

```
index.html             the page
css/style.css          paper, cut-outs, animation, layout
js/content.js          ← your words, photos, links
js/drawings.js         which part of which drawing is which piece
js/core.js             shared helpers (stage scaling, pieces)
js/motion.js           smooth movement: pours, wiggles, hops, sloshes, the stir
js/handwriting.js      writes every word in Nisa's letters
js/handwriting-data.js where each letter sits on the alphabet strip
js/scene.js            builds the table, steam, idle life, surprises
js/intro.js            the opening film
js/rooms.js            lifting the table and opening sections under it
js/splash.js           squirts, drops, the squeezed lime and diced chili going into the soup
js/sections/*.js       one file per object
assets/originals/      Nisa's drawings, as given
assets/drawings/       the two aligned, darkened steam frames, the darkened titles, and the table-line stencil
photos_videos/         your original photos and videos (not used by the page; kept off GitHub)
assets/album/          their web copies, shown in the album
```

All of Nisa's drawings (not the photos) are shown a bit darker than their files, at her request: one even curve (`#pencil-darker` in `index.html`, applied in `css/style.css`) darkens the pencil, keeps white paper white, and makes see-through drawings a little more solid. The files and strokes are untouched; to undo it, delete the one `filter` line in the css.

All the words are in Nisa's handwriting, from her alphabet sheet. Gaegu (Google Fonts) is still loaded, only as the fallback for characters she hasn't drawn. To add one, draw it, cut it onto `assets/drawings/handwriting.png` and add its position to `js/handwriting-data.js`.
