/* ==========================================================================
   DRAWINGS — where every piece of Nisa's artwork lives, and how it's cut.

   Nothing here redraws anything. Each "piece" is a window onto one of the
   original files: `rect` is the box (in the drawing's own pixels) that the
   piece shows, and `poly` (optional) trims that box to an outline so two
   pieces of the same drawing can move separately without overlapping.

   Coordinates are measured on the original 1545 × 2000 px files.
   If you re-export a drawing at a different size, scale these numbers.
   ========================================================================== */

window.SOUP_DRAWINGS = (function () {

  const files = {
    welcome: { src: "assets/originals/welcome.jpg", w: 1545, h: 2000 },
    // Nisa's soup, as three layers on the same canvas: bowl, spoon, steam.
    bowl:    { src: "assets/originals/bowl-only.jpg", w: 1545, h: 2000 },
    spoon:   { src: "assets/originals/spoon.jpg", w: 1545, h: 2000 },
    steam:   { src: "assets/originals/bowl-steam-only.jpg", w: 1545, h: 2000 },
    lineup:  { src: "assets/originals/condiments.jpg", w: 1545, h: 2000 },
    // Nisa's condiments on their own, with fewer words on them and no table
    // line (lines up exactly with condiments.jpg and condiments-only.jpg).
    objects: { src: "assets/originals/condiments-simple.jpg", w: 1545, h: 2000 },
    slurp:   { src: "assets/originals/slurp.jpg", w: 1545, h: 2000 },
    // Nisa's handwritten section titles and "back to the table", darkened
    // once with one even curve (her OK; originals in assets/originals). Only needed
    // once a section opens, so they load after the opening has started.
    titles:  { src: "assets/drawings/titles-dark.png", w: 1545, h: 2000, later: true },
    contactTitle: { src: "assets/drawings/contact-title-dark.png", w: 1545, h: 2000, later: true },
    // Nisa's alphabet, cut into one strip (see js/handwriting-data.js), and
    // the wavy line from "back to the table", used to underline links.
    letters: { src: "assets/drawings/handwriting.png", w: 6329, h: 144, later: true },
    wavy:    { src: "assets/drawings/wavy-line.png", w: 996, h: 39, later: true },
    // The two plain steaming-bowl drawings, darkened once (gamma) and
    // aligned to each other so the bowl stays still between frames.
    plainA:  { src: "assets/drawings/steam-frame-a.png", w: 1230, h: 1760 },
    plainB:  { src: "assets/drawings/steam-frame-b.png", w: 1230, h: 1760 }
  };

  /* ---- pieces ----------------------------------------------------------- */

  const pieces = {
    // "welcome to Nisa's bowl of soup", split into its handwritten rows.
    welcomeTo:  { file: "welcome", rect: [330, 110, 1190, 318] },
    nisas:      { file: "welcome", rect: [105, 378, 1290, 955],
                  poly: [[105,378],[566,378],[566,582],[748,582],[748,378],[1290,378],[1290,955],[105,955]] },
    heart:      { file: "welcome", rect: [566, 378, 748, 582] },
    bowlOfSoup: { file: "welcome", rect: [345, 978, 1190, 1200] },

    // The plain bowl used in the opening film. The base stays still;
    // only the steam above the rim swaps between the two frames.
    plainBase:   { file: "plainA", rect: [0, 0, 1230, 1760],
                   poly: [[0,0],[288,0],[288,1000],[930,1000],[930,0],[1230,0],[1230,1760],[0,1760]] },
    plainSteamA: { file: "plainA", rect: [288, 0, 930, 1000] },
    plainSteamB: { file: "plainB", rect: [288, 0, 930, 1000] },

    // Nisa's soup, from its three layers.
    // The bowl has a narrow slot cut where the spoon handle crosses the rim,
    // so the rim doesn't show through the handle. "bowlUnderSpoon" is that
    // slot, shown only while the spoon is out of the bowl.
    bowlBase:  { file: "bowl", rect: [140, 805, 1315, 1735],
                 poly: [[140,805],[417,805],[496,1030],[562,1030],[519,805],[1315,805],[1315,1735],[140,1735]] },
    bowlUnderSpoon: { file: "bowl", rect: [415, 805, 563, 1031],
                 poly: [[417,805],[519,805],[562,1030],[496,1030]] },
    bowlSteam: { file: "steam", rect: [455, 40, 862, 895] },
    // The spoon's window stops at the soup (y 1056), so the scoop is hidden
    // in the soup; it is tall and wide enough for the spoon to slide in and
    // out along its handle. The outline is the area that can be clicked.
    spoon:     { file: "spoon", rect: [200, 290, 690, 1056],
                 poly: [[200,290],[445,290],[600,850],[690,1000],[690,1056],[400,1056],[260,700]],
                 pivot: [530, 1045] },

    // The condiments come from Nisa's condiments-simple drawing, so each one is
    // whole and carries no table line with it.
    sriracha: { file: "objects", rect: [83, 798, 275, 1347] },
    soy:      { file: "objects", rect: [347, 857, 583, 1324] },
    chilies:  { file: "objects", rect: [628, 956, 987, 1344] },
    limes:    { file: "objects", rect: [1025, 1007, 1514, 1320] },

    // The table line comes from the full lineup drawing, with a stencil
    // (made from the condiments-only drawing) hiding the condiments, so only
    // the line is left. It is split in two so the bowl can sit between.
    shelfLeftTable:  { file: "lineup", rect: [0, 1250, 605, 1410], mask: "assets/drawings/table-line-mask.png" },
    shelfRightTable: { file: "lineup", rect: [605, 1250, 1545, 1410], mask: "assets/drawings/table-line-mask.png" },

    // "slurp slurp slurp", one window per word, floated up from the bowl.
    slurp1: { file: "slurp", rect: [225, 515, 475, 665] },
    slurp2: { file: "slurp", rect: [250, 672, 483, 825] },
    slurp3: { file: "slurp", rect: [265, 835, 540, 978] },

    // Handwritten titles, each with its little drawing. "pho-to album" and
    // "food pho thought" overlap a little in height (the p's tail and the
    // thought cloud), so each is cut along the gap between them.
    backLabel:     { file: "titles", rect: [16, 56, 1268, 240] },
    // just the little table from "back to the table" (top corner of each page)
    backTable:     { file: "titles", rect: [1062, 82, 1266, 196] },
    titlePhotos:   { file: "titles", rect: [0, 300, 1545, 668],
                     poly: [[0,300],[1545,300],[1545,600],[1340,600],[1340,668],[0,668]] },
    titleThoughts: { file: "titles", rect: [0, 640, 1545, 1072],
                     poly: [[1335,640],[1545,640],[1545,1072],[0,1072],[0,705],[1335,705]] },
    titleProjects: { file: "titles", rect: [12, 1130, 1516, 1528] },
    titleAbout:    { file: "titles", rect: [12, 1582, 1535, 1984] },
    titleContact:  { file: "contactTitle", rect: [50, 196, 1438, 484] },

    // The two little chili slices in front of the chili bowl, cut along
    // their edges so the "s" of "Projects" and the bowl's line stay out.
    // One cut lime half (the front one), squeezed over the soup when the
    // limes are picked, and one whole chili out of the bowl, that goes in diced.
    limeHalf:  { file: "objects", rect: [1035, 1089, 1282, 1312],
                 poly: [[1175,1089],[1220,1099],[1257,1122],[1277,1157],[1282,1197],[1271,1243],[1246,1278],[1206,1304],[1160,1312],[1115,1304],[1075,1280],[1046,1248],[1035,1212],[1041,1172],[1063,1134],[1099,1105],[1135,1091]] },
    oneChili:  { file: "objects", rect: [785, 966, 908, 1135],
                 poly: [[870,966],[888,971],[891,994],[892,1024],[906,1037],[908,1064],[903,1091],[901,1118],[853,1126],[790,1135],[785,1128],[805,1099],[825,1064],[842,1033],[860,1023],[866,994]] },
    chiliSlices: { file: "objects", rect: [798, 1232, 982, 1338],
                   poly: [[800,1292],[812,1264],[842,1246],[880,1238],[906,1244],[936,1251],[966,1259],[981,1290],[981,1338],[798,1338]] }

  };

  /* ---- layouts ------------------------------------------------------------
     Positions are in "stage units". The stage is 1600 × 1000 units on wide
     screens and 1000 × 1900 on tall (phone) screens, and it is scaled to fit.
     Each group is placed by where its drawing's (0,0) corner lands (x, y)
     and its scale (s).
     ------------------------------------------------------------------------ */

  const layouts = {
    wide: {
      w: 1600, h: 1000,
      intro: {
        // (a touch smaller and higher, so the tagline has room under the bowl
        // and above the bottom of the screen)
        logo:  { x: 497.4, y: -10,  s: 0.40 },   // ink centred on the page
        plain: { x: 660.8, y: 494,  s: 0.22 },  // bowl's ink centred on the page, under "bowl of soup"
        // "cs + math @ yale · linkedin": x is its middle, y its top, f its letter size
        tagline: { x: 800, y: 904, f: 40 }       // under the plain bowl
      },
      table: {
        logo:  { x: 39.2,  y: 30,    s: 0.21 },
        tagline: { x: 779, y: 774, f: 27 },      // under Nisa's soup
        plain: { x: 567.5, y: 149.6, s: 0.346 }, // lines up with Nisa's soup
        bowl:  { x: 518.9, y: 134.7, s: 0.36 },   // bowl-only.jpg sits 22px left, 38px up from the first drawing
        shelfLeft:  { x: 213,   y: -44.9, s: 0.58 },
        shelfRight: { x: 643.5, y: -44.9, s: 0.58 }
      },
      split: true
    },
    tall: {
      w: 1000, h: 1900,
      intro: {
        logo:  { x: 0.3,   y: 68.2, s: 0.66 },
        plain: { x: 234.2, y: 930,  s: 0.42 },  // same
        tagline: { x: 500, y: 1698, f: 62 }
      },
      table: {
        logo:  { x: 24.6,  y: 22.8,  s: 0.3 },
        tagline: { x: 498, y: 1276, f: 44 },     // between the soup and the condiments
        plain: { x: 169.5, y: 322.6, s: 0.5388 },
        bowl:  { x: 94,    y: 300.3, s: 0.56 },
        // On phones the lineup goes back together exactly as drawn.
        shelfLeft:  { x: 5.5, y: 865, s: 0.64 },
        shelfRight: { x: 5.5, y: 865, s: 0.64 }
      },
      split: false
    }
  };

  return { files, pieces, layouts };
})();
