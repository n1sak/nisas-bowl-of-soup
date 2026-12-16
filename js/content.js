/* ==========================================================================
   NISA'S BOWL OF SOUP — all the words and photos live here.

   This is the only file you need to touch to add your own content.
   Anything that still starts with "[placeholder]" shows up on the site
   in a lighter, dotted style so it's easy to spot what's left to fill in.
   Delete the "[placeholder]" part once you've written the real thing.
   ========================================================================== */

window.SOUP_CONTENT = {

  backLabel: "back to the table",
  // the little note curving toward the spoon, at the table
  spoonHint: "click me",
  // the line under "welcome to Nisa's bowl of soup", on the opening and at
  // the table; the link gets a faint wavy underline and opens in a new tab
  tagline: {
    text: "cs + math @ yale",
    link: { label: "linkedin", href: "https://www.linkedin.com/in/nisakeshwani/" }
  },
  // Counting visits with GoatCounter (see js/visits.js). goatcounter is the
  // site's code (the "xyz" in xyz.goatcounter.com); null counts nothing.
  // counter is what the bottom-left corner says ({n} is the number).
  // startFrom is added to GoatCounter's count: 200 from last site.
  visits: { goatcounter: "nisa", counter: "unique visitor #{n}", startFrom: 200 },

  // the little letters in the bottom-right corner, there the whole time
  // (M copies `copy` and says `copied`)
  corner: [
    { letter: "L", label: "linkedin", href: "https://www.linkedin.com/in/nisakeshwani/" },
    { letter: "M", label: "copy my email", href: "mailto:nisa.keshwani@yale.edu", copy: "nisa.keshwani@yale.edu", copied: "email copied!" }
  ],

  /* ---- the spoon: about me --------------------------------------------- */

  about: {
    // A few sentences, in your voice. Each line is a paragraph. To make
    // words a link, write them as { text: "...", href: "..." } inside a list.
    // { text: "...", tier: true } opens the soup tier list instead
    // (around: ["(", ")"] puts brackets round it, kept on its line).
    intro: [
      "hi, i'm nisa! i'm studying cs+math at yale university, and i'm from the bay area! #ilovecalifornia",
      ["fun fact: soup is my favorite food... yum! i'm a soupert ", { text: "soup expert", tier: true, around: ["(", ")"] }]
    ],
    // "experience", under the intro: one line each, written the same way as
    // the intro (plain words, and { text, href } for a link).
    nowTitle: "experience:",
    now: [
      ["spring intern @ ", { text: "goodnotes", href: "https://www.goodnotes.com/" }, " (2022 ipad app of the year)"],
      [{ text: "jane street", href: "https://www.janestreet.com/" }, " technology program (summer 2026)"],
      [{ text: "datadog", href: "https://www.datadoghq.com/" }, " sophomore software engineering program (datapups)"]
    ],
    // Under that, a line that opens this list when you hover over it
    // (tap it on a phone).
    positionsHint: "hover over me to see my positions",
    positionsHintTouch: "tap me to see my positions",
    positions: [
      "yale alternative investments - project manager (echo river capital) and quantitative analyst (insight partners, sun hung kai capital partners)",
      "yale cs career fair - director",
      "yes (yale entrepreneurial society) - fellow",
      "yale university cs department - undergraduate learning assistant (ula)",
      "yale wildalg lab - ai researcher under professor liu ($700k funding)",
      "y/cs - software developer + ctf competitor",
      "yale daily news - technology desk (software team)",
      "yhack - organizer for the largest ivy league hackathon (800+ hackers)"
    ],
    // The button under the intro: it stirs the bowl, then opens the photo album.
    stirPrompt: "click me to stir for a surprise",
    // To its right, an arrow to a little bowl (it stirs too), then a lime
    // with a smaller arrow and this note pointing at it.
    limeNote: "(another surprise?!)",
    // Clicking the lime pops up this list.
    tierTitle: "my soup tier list",
    tierBest: "mom's soup (the best and not rankable)",
    // the key, shown under mom's soup as "0." in the same style as the list
    tierKey: { soup: "soup", place: "restaurant (key)" },
    tier: [
      { soup: "mongolian hotpot", place: "yummi hotpot & tea (closed)" },
      { soup: "pho ga", place: "chopstix" },
      { soup: "tan tan udon", place: "marugame udon" },
      { soup: "spicy chang's noodle soup", place: "pf chang's (discontinued)" },
      { soup: "halal udon", place: "koya soho" },
      { soup: "samosa soup", place: "burma superstar" },
      { soup: "hot & sour soup", place: "nice day chinese" },
      { soup: "laghman", place: "turpan uyghur restaurant" },
      { soup: "chicken, ginger, rice soup", place: "yale dining hall" },
      { soup: "tom yum soup", place: "new krungthai" },
      { soup: "rasam", place: "kovai cafe" },
      { soup: "curry khowsa", place: "kyusu burmese cuisine (closed)" },
      { soup: "soup dumplings", place: "din tai fung" },
      { soup: "chicken corn soup", place: "ma's restaurant" },
      { soup: "tomato noodle", place: "yunnan rice noodle house" },
      { soup: "chicken tortilla soup", place: "baja fresh" },
      { soup: "pho chay", place: "mecha noodle bar" },
      { soup: "malatang", place: "mala town" },
      { soup: "chicken vegetable rice soup", place: "eric's deli cafe" },
      { soup: "manchow soup", place: "red hot chili pepper" }
    ]
  },

  /* ---- the sriracha: photo album --------------------------------------- */

  album: {
    note: "my pho-verite moments!",
    // Each group is one spread of the album (two pages side by side; on a
    // phone, two pages in a row), with its title written at the top.
    // The photos are web-sized copies of the ones in photos_videos/, kept in
    // assets/album/ (shrunk, HEIC made into JPG, location data removed).
    // w and h are the picture's size, used to lay the pages out before they
    // load. caption: "..." is written under a photo; alt: "..." describes it.
    // Add video: true for a video. Click any photo to see it big.
    // size: 1.25 makes a photo a bit bigger than the others in its row (it
    // takes room a tall photo beside it isn't using). big: true gives it a row of its own.
    // true shows a little number on each photo (handy for saying which is which).
    numbered: false,
    groups: [
      {
        title: "yale",
        photos: [
        { src: "assets/album/dsc02052-2.jpg", w: 1400, h: 933, caption: "formal", alt: "" },
        { src: "assets/album/img-0982.jpg", w: 1400, h: 935, caption: "froco", alt: "" },
        { src: "assets/album/no-soup.jpg", w: 1400, h: 788, caption: "no soup?", alt: "" },
        { src: "assets/album/dsc01439.jpg", w: 1400, h: 933, caption: "first blizzard", alt: "" },
        { src: "assets/album/yale-farm.jpg", w: 1400, h: 787, caption: "yale farm", alt: "" },
        { src: "assets/album/109-1937-3.jpg", w: 1400, h: 1050, caption: "fall fest", alt: "" },
        { src: "assets/album/109-3729.jpg", w: 1400, h: 1050, caption: "THE GAME!", alt: "" },
        { src: "assets/album/dsc09548.jpg", w: 1400, h: 933, caption: "touchdown", alt: "" },
        { src: "assets/album/c0679.mp4", w: 1920, h: 1080, video: true, caption: "my favorite memory", alt: "" },
        { src: "assets/album/img-7075.mp4", w: 1918, h: 1438, video: true, caption: "blue wave", alt: "" },
        { src: "assets/album/dsc07959-2.jpg", w: 1400, h: 933, caption: "Eid!", alt: "" },
        { src: "assets/album/img-1465.jpg", w: 1400, h: 1015, caption: "holiday dinner", alt: "" },
        { src: "assets/album/c0686.mp4", w: 1920, h: 1080, video: true, caption: "feast of a lifetime", alt: "" },
        { src: "assets/album/dsc00029.jpg", w: 1400, h: 933, caption: "snowball fight", alt: "" },
        { src: "assets/album/screen-recording-2026-02-12-at-6-31-34-pm.mp4", w: 960, h: 544, video: true, caption: "curling!", alt: "" }
        ]
      },
      {
        title: "soup",
        photos: [
        { src: "assets/album/img-6645-2.jpg", w: 1050, h: 1400, caption: "udon in london", alt: "" },
        { src: "assets/album/img-6708-2.jpg", w: 1050, h: 1400, caption: "Uyghur noodles", alt: "" },
        { src: "assets/album/img-1287.mp4", w: 1440, h: 1920, video: true, caption: "Burmese samosa soup with my favorite", alt: "" },
        { src: "assets/album/img-1831.jpg", w: 1400, h: 1050, caption: "mushroom udon", alt: "" },
        { src: "assets/album/dsc03741.jpg", w: 1400, h: 788, caption: "Kintsugi!", alt: "" },
        { src: "assets/album/dsc04313-2.jpg", w: 1400, h: 788, caption: "the most comforting japanese meal", alt: "" },
        { src: "assets/album/dsc04437.jpg", w: 1400, h: 788, caption: "pho in sf", alt: "" },
        { src: "assets/album/img-4382.jpg", w: 1050, h: 1400, caption: "pho with my favorite", alt: "" },
        { src: "assets/album/img-5289.jpg", w: 1400, h: 1050, caption: "yale dining hall", alt: "" },
        { src: "assets/album/img-5707.jpg", w: 1050, h: 1400, caption: "you guessed it... pho again", alt: "" },
        { src: "assets/album/img-7250.jpg", w: 1050, h: 1400, caption: "tom yum soup!", alt: "" },
        { src: "assets/album/img-7223.jpg", w: 1050, h: 1400, caption: "revolving hotpot with my favorite", alt: "" },
        { src: "assets/album/img-7340.jpg", w: 1400, h: 1050, caption: "the best pho of my life", alt: "" }
        ]
      },
      {
        title: "engineering",
        photos: [
        { src: "assets/album/img-7402.mp4", w: 1116, h: 1488, video: true, caption: "sjc airport robot", alt: "" },
        { src: "assets/album/img-6686.jpg", w: 1400, h: 1050, caption: "DECLARED CS+Math!", alt: "" },
        { src: "assets/album/dsc04708.jpg", w: 1400, h: 788, caption: "fdoc", alt: "" },
        { src: "assets/album/img-0272.mp4", w: 2160, h: 3840, video: true, caption: "\"studying\" outside", alt: "" },
        { src: "assets/album/dsc04845-2.jpg", w: 1400, h: 788, caption: "organizing yale's cs career fair!", alt: "" },
        { src: "assets/album/dsc04544.jpg", w: 1400, h: 841, caption: "yc startup school", alt: "" },
        { src: "assets/album/c0975.mp4", w: 1920, h: 1080, video: true, caption: "the coolest train", alt: "" },
        { src: "assets/album/dsc00362.jpg", w: 1400, h: 788, caption: "jane street's tech program", alt: "" },
        { src: "assets/album/dsc08231-2.jpg", w: 1400, h: 788, caption: "organizing YHACK!", alt: "" },
        { src: "assets/album/img-0240.jpg", w: 1400, h: 973, caption: "goodnotes intern!", alt: "" },
        { src: "assets/album/c0956.mp4", w: 1810, h: 1018, video: true, caption: "3d cat!", alt: "" },
        { src: "assets/album/dsc03694.jpg", w: 1400, h: 788, caption: "before", alt: "" },
        { src: "assets/album/dsc03729.jpg", w: 1400, h: 788, caption: "after", alt: "" },
        { src: "assets/album/img-6339.mp4", w: 960, h: 1280, video: true, caption: "grad cap", alt: "" },
        { src: "assets/album/yale-alt-investments.jpg", w: 1400, h: 933, big: true, caption: "yale alternative investments", alt: "" }
        ]
      },
      {
        title: "adventure",
        photos: [
        { src: "assets/album/img-7297.mp4", w: 1440, h: 1920, video: true, caption: "carmel, california", alt: "" },
        { src: "assets/album/boston-skyline.jpg", w: 1400, h: 788, caption: "boston, massachusetts", alt: "" },
        { src: "assets/album/new-haven.jpg", w: 1400, h: 788, caption: "new haven, connecticut", alt: "" },
        { src: "assets/album/dsc03986.jpg", w: 1400, h: 749, caption: "nara, japan", alt: "" },
        { src: "assets/album/dsc02328.jpg", w: 1400, h: 788, caption: "tokyo, japan", alt: "" },
        { src: "assets/album/mt-fuji.jpg", w: 1400, h: 788, caption: "mt. fuji", alt: "" },
        { src: "assets/album/100-0299.jpg", w: 1400, h: 1050, caption: "nyc, new york", alt: "" },
        { src: "assets/album/dsc02706-2.jpg", w: 1400, h: 933, caption: "london, uk", alt: "" },
        { src: "assets/album/dsc00519-3.jpg", w: 1400, h: 933, caption: "san juan, puerto rico", alt: "" },
        { src: "assets/album/dsc01474.jpg", w: 1400, h: 933, caption: "wachusett mountain ski resort", alt: "" },
        { src: "assets/album/amsterdam.jpg", w: 1400, h: 933, caption: "amsterdam, netherlands", alt: "" },
        { src: "assets/album/san-jose.jpg", w: 1400, h: 933, caption: "san jose, california", alt: "" },
        { src: "assets/album/little-yosemite.jpg", w: 1400, h: 933, caption: "little yosemite, california", alt: "" },
        { src: "assets/album/yellowstone.jpg", w: 1400, h: 1050, caption: "yellowstone, wyoming", alt: "" },
        { src: "assets/album/sitka.jpg", w: 1400, h: 1050, caption: "sitka, alaska", alt: "" },
        { src: "assets/album/c0560.mp4", w: 2740, h: 1540, video: true, big: true, caption: "backpacking the appalachian mountains!", alt: "" }
        ]
      },
      {
        title: "friends for life",
        photos: [
        { src: "assets/album/img-0006.jpg", w: 768, h: 1024, caption: "my bestfriend", alt: "" },
        { src: "assets/album/dsc08955.jpg", w: 1400, h: 933, caption: "the best roommates", alt: "" },
        { src: "assets/album/dsc00380.jpg", w: 1400, h: 933, caption: "my beautiful parents", alt: "" },
        { src: "assets/album/c0714.mp4", w: 1162, h: 654, video: true, caption: "sisters!", alt: "" },
        { src: "assets/album/c0728.mp4", w: 1320, h: 742, video: true, caption: "c03 + blizzard?", alt: "" },
        { src: "assets/album/dsc00335.jpg", w: 1400, h: 788, caption: "nyc with gauri", alt: "" },
        { src: "assets/album/c0918.mp4", w: 1920, h: 1080, video: true, caption: "fav place w/ my fav person", alt: "" },
        { src: "assets/album/dsc05993.jpg", w: 1400, h: 788, caption: "ISN + aladdin on broadway!", alt: "" },
        { src: "assets/album/c1015.mp4", w: 3840, h: 2160, video: true, caption: "ice cream cake!", alt: "" },
        { src: "assets/album/dsc05375.jpg", w: 1400, h: 788, size: 1.25, caption: "dinner with shriya", alt: "" },
        { src: "assets/album/img-6589.jpg", w: 1050, h: 1400, caption: "surprise party!", alt: "" },
        { src: "assets/album/c1028.mp4", w: 3840, h: 2160, video: true, caption: "so loved!", alt: "" },
        { src: "assets/album/dsc05923-2.jpg", w: 1400, h: 788, caption: "20th birthday!", alt: "" },
        { src: "assets/album/109-3122.jpg", w: 1400, h: 909, caption: "favorite transportation", alt: "" },
        { src: "assets/album/slithery-sisters.jpg", w: 1400, h: 937, caption: "slithery sisters", alt: "" },
        { src: "assets/album/best-show.jpg", w: 1400, h: 933, caption: "a masterpiece", alt: "" },
        { src: "assets/album/julia.jpg", w: 933, h: 1400, caption: "the best co-head", alt: "" },
        { src: "assets/album/white-elephant.jpg", w: 1400, h: 788, caption: "y-hite elephant", alt: "" }
        ]
      }
    ],
    // Not in the album right now (put a line back into a group to show it).
    unused: [
      { src: "assets/album/boston-fenway.jpg", w: 1400, h: 788, caption: "boston, massachusetts", alt: "" },
      { src: "assets/album/dsc06455.jpg", w: 1400, h: 788, caption: "boston, massachusetts", alt: "" },
    ],
    nextLabel: "turn the page",
    prevLabel: "go back a page"
  },

  /* ---- the soy sauce: thoughts & writing ------------------------------- */

  thoughts: {
    note: "what i've been chewing on",
    // The little note beside the first title (hintTouch is for phones).
    hint: "hover over me to see what it's about",
    hintTouch: "tap me to see what it's about",
    // Each entry opens in place. Use `body` for the full text (one string
    // per paragraph), or `link` to send people to the piece somewhere else.
    entries: [
      {
        title: "red no. 3",
        date: "spring 2025",
        excerpt: "my article in natural selections, rockefeller university's science magazine (page 39).",
        body: null,
        link: "https://selections.rockefeller.edu/wp-content/uploads/2025/04/Natural-Selections-Spring-2025-1.pdf#page=20"
      },
      {
        title: "the precipice, by toby ord",
        date: "reading now",
        excerpt: "my current book, and his reflection on it since.",
        body: null,
        link: "https://www.tobyord.com/writing/the-precipice-revisited"
      },
      {
        title: "we must pace the frontier",
        date: "thinking about",
        excerpt: "dario amodei on the sudden shift toward slowing ai down.",
        body: null,
        link: "https://darioamodei.com/post/we-must-pace-the-frontier"
      }
    ]
  },

  /* ---- the chilies: projects ------------------------------------------- */

  projects: {
    note: "things i built/am building",
    // The little note beside the first project name (hintTouch is for phones).
    hint: "hover over me to explore the project",
    hintTouch: "tap me to explore the project",
    // The button under the list (with a little chili): it opens the secret kitchen.
    // the button that leads to the secret kitchen: [before, the underlined word, after]
    surprisePrompt: ["i dare you to eat this ", "chili", " (for a surprise)"],
    // Only the names show; hovering (or tapping) one opens `what` and `link` below it.
    items: [
      {
        title: "buy me maybe",
        what: "a secondhand marketplace app where your old items do the talking and sell themselves.",
        link: "https://buymemaybe.us/",
        linkLabel: "buymemaybe.us"
      },
      {
        title: "bytes of cheese",
        what: "experimenting with ai bioinformatics at rockefeller university.",
        link: "http://bytesofcheese.com/",
        linkLabel: "bytesofcheese.com"
      },
      {
        title: "tweed reimagined",
        what: "redesigning tweed airport with reverse image search and machine learning models.",
        link: "http://tweedreimagined.com/",
        linkLabel: "tweedreimagined.com"
      },
      {
        title: "topology club",
        what: "a place for 150+ teens from 14+ countries to explore everything from mobius loops to knot theory.",
        link: null,
        linkLabel: "see it"
      },
      {
        title: "soft robotics + ai",
        what: "researching soft robotics and ai at the university of california, santa cruz.",
        link: "https://drive.google.com/file/d/1CAGRAYKlzKoHmfEZrIkugrjCYfA_R091/view?usp=sharing",
        linkLabel: "see the research"
      },
      {
        title: "cougar cravings",
        what: "apps for my high school's math department and cafeteria team (lunch is just as important as calculus).",
        link: "https://github.com/n1sak/CougarCravings",
        linkLabel: "see the code"
      }
    ]
  },

  /* ---- the secret kitchen (behind the chili on the projects page) ------ */

  secret: {
    title: "the secret kitchen",
    note: "shh... you found my secret page! play my game OR make a soup!",
    make: {
      heading: "make your own soup",
      // the toppings call out, one after another, then start over
      shouts: ["pick me!", "choose me!", "love me!"],
      pick: "click a topping to add it to the bowl",
      nameLabel: "name your soup",
      namePlaceholder: "your name",
      yourSoup: "your soup",          // shown until they type a name
      empty: "nothing in it yet... add something!",
      slurp: "slurp it up",
      allGone: "all gone! make another?",
      toppings: {
        sriracha: "a squirt of sriracha",
        soy: "a splash of soy sauce",
        chilies: "a handful of chilies",
        limes: "a squeeze of lime",
        enoki: "enoki mushrooms (nisa's favorite!)",
        noodles: "a nest of rice noodles",
        ramen: "a block of ramen noodles",
        udon: "thick udon noodles",
        egg: "a soft-boiled egg",
        tofu: "a few cubes of tofu",
        bokchoy: "a little bok choy",
        onion: "some green onion",
        basil: "a few basil leaves",
        sprouts: "a pinch of bean sprouts",
        tomato: "a few slices of tomato",
        kingoyster: "king oyster mushrooms",
        babycorn: "a couple of baby corns",
        ricecake: "some chewy rice cakes",
        fishball: "a few fish balls",
        naruto: "a slice of naruto",
        beef: "thin slices of beef",
        shrimp: "a curly shrimp",
        lotus: "some lotus root",
        nori: "a sheet of nori"
      },
      // spice level, from mild to wild (sriracha counts 1, chilies count 2)
      spice: ["spice: none", "spice: a little", "spice: spicy!", "spice: way too spicy!!!"]
    },
    favorite: {
      heading: "my favorite soup",
      text: "i had the most life changing pho ga at a place called Chopstix in carmel, california. this pho reminds me of taking the 17 mile drive on pebble beach."
    },
    game: {
      heading: "catch the toppings",
      howTo: "move the bowl (mouse, finger or arrow keys) to catch what falls. a heart gives you a life back. miss three and it's over!",
      start: "start",
      again: "play again",
      score: "score",
      best: "best",
      over: "game over! you caught"
    }
  },

  /* ---- the limes: contact ---------------------------------------------- */

  contact: {
    note: "say hi! pho better or pho worse",
    squeezePrompt: "squeeze me",
    // what drips out of the lime when it's squeezed (under the links)
    squeezeNote: "send me your favorite soup recommendation!",
    // the little phone after that line: clicking it copies `number` and says
    // `copied`. The number is written out in words so bots reading the page
    // don't spot a phone number; it's turned back into digits only when the
    // phone is clicked. Leave number as null and the phone stays hidden.
    phone: { number: "four zero eight eight zero five zero six zero zero", label: "copy my number", copied: "number copied!" },
    // Leave href as null until you have the real link. `shown` is the
    // address written after the name (clicking it goes to the same place).
    links: [
      { label: "linkedin", href: "https://www.linkedin.com/in/nisakeshwani/", shown: "linkedin.com/in/nisakeshwani" },
      { label: "email", href: "mailto:nisa.keshwani@yale.edu", shown: "nisa.keshwani@yale.edu" },
      { label: "github", href: "https://github.com/n1sak", shown: "github.com/n1sak" }
    ]
  }
};
