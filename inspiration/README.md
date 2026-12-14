# Inspiration

A running board for the next version of on a hill. Send a link (a post, a site,
a video) or drop a file in `media/` and say so: it gets an entry here, and its
video, frames or images go in `media/<nn-name>/`.

`media/` is gitignored. It is other people's work, kept on this machine only.
Colours marked as sampled were read off video frames, so they can be a few
values off.

Last updated 2026-12-13 · 15 references

## What keeps coming back

Read together, the picks repeat five ideas. These are the real brief.

1. **Warm paper, one dark surface, one accent.** Edo's drawer is `#EDE9E1`,
   Ardia `#F1ECE2`, folvra a parchment, Palak's prints one blue on cream. The
   site's `--color-paper` is already `#f2efe9`, so keep it. What the picks add is
   a second, much darker surface for the thing in focus (Edo's card `#1F1F1F`,
   Osmo's band `#211613`), not more greys.
2. **Interface as a physical object.** A drawer of index folders (Edo), a file
   tree and desktop (Sanrok), slides bent round a cylinder (Osmo), torn paper
   between sections (Ardia). The projects drawer is already this idea, and Edo's
   folder tabs are the most direct upgrade for it.
3. **Painted, not rendered.** Hakimi's painted farmhouse, Ardia's brush-stroke
   meadow, the grain in Palak's prints, folvra's etching. The gate already draws
   a 3D scene; the picks say draw it as paint or print, and a hill is the
   obvious subject.
4. **One typeface, tuned hard.** Edo uses one mono at every size. Ardia uses one
   variable grotesk at weights from 540 to 740 and tracks it tight. Martian Mono
   is the site's one face; the lesson is to push its weights and sizes further,
   not to add a second face. folvra's small italic serif over a huge grotesk is
   the one exception worth trying once.
5. **The real thing, and something to touch.** Ardia puts a working browser in
   the page ("Not a screenshot"). Sanrok runs each project live in its centre
   panel. Javi's whole homepage is a sentence you can type into, and folvra lets
   you change what the hand is made of. For a portfolio: projects that open as
   small working pieces, not PNGs, and at least one thing a visitor can play
   with.

## References

### 01 · Reviews drawer · Edo Lunardi

[x.com/edo_lunardi/status/2085743043982897338](https://x.com/edo_lunardi/status/2085743043982897338)
· video, 17 s · `media/01-edo-reviews-drawer/`

Testimonials as a filing drawer. Eight folders with staggered index tabs: client
names on the light tabs, black tabs as alphabet dividers (B–C, F–H, I–N). The
box is labelled "REVIEWS / 08 FILES". Scrolling opens each folder in turn: a
dark card slides up out of it with "REC 001 / 008", the quote, a name and a role.
Built with Lenis and Motion.

- **Motion.** On load the drawer builds from the bottom up, one folder at a
  time, each fading from grey to full ink, in about 1 s. Scroll drives the rest:
  the active card rises out of its folder while the others stay still. Between
  cards, the old one drops back as the next rises, overlapping by about 0.4 s.
- **Look.** Ground `#EDE9E1`, 1px ink outlines and no fills, except the card
  `#1F1F1F` and the black tabs. One mono face: uppercase for labels, sentence
  case for quotes, the role in grey `#727272` (sampled).
- **Take.** This is the projects drawer. Folders are projects, with the name on
  the tab and the year or kind on the black divider tabs; the card is the
  project summary. It already suits Martian Mono and the paper colour.
- **Watch.** A scroll-pinned section runs several screens tall. It needs a
  reduced-motion version: every folder listed, and the card opens on click.

### 02 · Curved 3D slider · Osmo

[x.com/osmosupply/status/2086831722163773655](https://x.com/osmosupply/status/2086831722163773655)
· video, 7 s · `media/02-osmo-curved-slider/`

A GSAP slider whose slides curve toward the viewer, as if you stood inside a
cylinder. The post says one value flips the curve away, into a globe. Prev and
Next pills with dots between them.

- **Look.** Ground `#4C3630`, a cocoa brown in place of black. Each card is a
  photograph over a `#211613` band with one bold word: GRĀSS, STĒPS, SK!N, CÄP,
  WØOD, the diacritics used as decoration. Next is cream `#E6DBCA` and Prev
  dark, so fill alone says which is primary (sampled).
- **Motion.** Each slide's rotation follows its distance from the centre. A step
  takes about half a second with a soft ease-out, and the curve holds during the
  move, so the row reads as turning rather than sliding.
- **Take.** A carousel for the photo-led projects (the barbershop). The globe
  variant ties in with the Globe already in the gate.
- **Watch.** Use it as one deliberate moment, with arrow keys and visible
  controls, never autoplay.

### 03 · Farmer house · Hakimi Hamizi

[x.com/HakimiHamizi/status/2129868776061673503](https://x.com/HakimiHamizi/status/2129868776061673503)
· video, 10 s, 4K · `media/03-hakimi-farmer-house/`

A hand-painted scene in the anime-background tradition: a wooden farmhouse seen
from below, a tall cumulus cloud, fruit trees, cosmos flowers, a white kei
truck. It is a cinemagraph. A difference image between 0 s and 5 s shows only
the flowers along the bottom moving; sky, house and trees are still.

- **Colour.** Sky `#1586BA`, fruit `#FB952B`, deep greens. Flat painted shapes
  with soft edges and no outlines (sampled).
- **Take.** The brief for a gate: a still painting with one small thing alive.
  A low camera looking up the slope is the on-a-hill shot. It is cheap to run:
  one still image and one animated layer (a short loop, or a shader sway on a
  cut-out).
- **Watch.** The style is tied to one famous studio's films. Make it yours, with
  your palette and a real place, not a pastiche.

### 04 · Blue prints · Palak

[x.com/Palakonweb/status/2090003678103265595](https://x.com/Palakonweb/status/2090003678103265595)
· 4 images, made with ChatGPT · `media/04-palak-blue-prints/`

Two-colour prints, cobalt `#0839B2` on cream, with a grain like risograph or
screen print. Tiny figures against huge forms: riders on a plain, a lamppost in
a vortex, a man at the centre of a spiral, a man walking a street between
towers seen from below. Every one has a moon or a star.

- **Take.** A two-ink illustration system: one ink on the paper. Swap the blue
  for the accent `#ff3b14` and it becomes a house style for project covers or
  section breaks. A small figure in a big world is a person on a hill.
- **Watch.** These are generated. Fine as mood; if generated art goes on the
  site, say so, or redraw over it.

### 05 · App icon process · Sofia

[x.com/sofiabuilds/status/2129457238578495530](https://x.com/sofiabuilds/status/2129457238578495530)
· 6 images · `media/05-sofia-app-icon/`

A process thread for the Bothplace iOS icon: references from icon.museum,
sketches of "connection" (hands, figures, knots), the final soft glassy "b" in
light blue and on black, then the icon on a home screen.

- **Take.** The format more than the icon: a project page that shows the path,
  references to sketches to final to in use, in four frames with one line each.
  The title also drops the icon itself between its words, the inline-image
  heading trick.

### 06 · folvra, "The Commission" · screenshot

Pasted in chat, no link, not saved. Drop the file in `media/06-folvra/` to keep
it.

A studio-payments page set as a Renaissance etching: a sepia landscape with a
domed church and a bridge, a steel robot hand reaching for a human hand that
holds a velvet coin purse. The headline is a small italic serif "The" over a
huge grotesk "Commission". Serif nav, uppercase mono buttons (DEMO filled,
INQUIRE outlined). A segmented control, "ROBOT HAND: Steel | Clockwork |
Porcelain", swaps the hand's material.

- **Take.** The material switch: one object, three finishes, the visitor picks.
  Here that could be the hill or the portrait as paint, print or wireframe.
- **Watch.** The fresco parody is that page's whole idea; leave it with them.

### 07 · JW Studios

[byjwstudios.com](https://byjwstudios.com/) · site

Handmade leather goods and custom footwear. Full-bleed film photographs per
category (cows at a fence for leather, shoes hung on a pinboard for footwear),
each with a small label bottom-left in bold uppercase sans. A centred script
wordmark, lowercase serif links split left and right, a thin marquee above.
Then one shoe in 24 colours, three across on grey: the range is the picture.

- **Take.** The colour grid as a way to show range, for example every project's
  cover in one grid. The lowercase nav split around a centred mark.
- **Watch.** The photographs carry it. It only works with your own.

### 08 · Sanrok Studio

[sanrok.studio](https://sanrok.studio/) · site

A studio portfolio built like a desktop. On the left, a file tree (Apps &
Tools, Projects, Art, Games) with small icons and a line-drawn tuft of grass in
the corner. In the centre, whatever is open runs live: a canvas of floating
note windows, an image library, a starfield with a name-oracle card. On the
right, a playlist of showreels with play, pause and a timer, and an "Ask
questions about SANROK" box. Mono with a serif for display, very small type,
warm grey ground.

- **Take.** The portfolio as a working space: projects are open, not described.
  The ask box is a fair idea for a CV.
- **Watch.** Dense and desktop-first; hard to carry to a phone.

### 09 · Ardia

[ardia.dev](https://ardia.dev/) · site

The landing page for a free Arc-style browser. "Touch grass." in a heavy
grotesk over a live painted 3D meadow: a hill, a sun, blocky sheep and cows,
grass flecked with flowers, all drawn with a brush-stroke filter so it reads as
thick paint. Torn-paper edges between sections. Below, a working browser in
the page: "NOT A SCREENSHOT. GO ON, CLICK A TAB."

- **Numbers.** Ground `#F1ECE2`, ink `#16130F`. One face, Allo (variable): h1
  136px, weight 740, tracking −0.032em, line height 0.95; h2 73px at 740; nav
  15px at 540; small labels 12px at 620 with +0.065em tracking. The meadow is
  one WebGL2 canvas, and each button carries its own small WebGL canvas for a
  glass effect.
- **Take.** The nearest reference to the site's name: a hill, painted, live.
  Torn edges as section breaks suit the paper ground.
- **Watch.** The meadow and "Touch grass" are its signature. Take the technique
  (a paint filter over a simple low-poly scene), not the scene.

### 10 · recent.design · source

[recent.design](https://recent.design/) · gallery

A daily-curated grid of design work, mostly short loops: interface, 3D objects,
posters, type, with filters for Web, Interface, Branding, Motion, Illustration,
Posters and Print. A place to find references, not one itself. Its loops (a
dot-matrix dome, a glass coin, a clear Game Boy) set the bar for one object,
lit well.

### 11 · Cult UI · source

[cult-ui.com](https://www.cult-ui.com/) · component library

shadcn-based components and blocks: device mockups (iPhone, Pro Display, Apple
Watch, a keyboard), charts, AI-agent blocks. A plain white catalogue. Parts for
project pages, such as a device frame for a mobile project, not a source of
taste.

### 12 · Brain Dead · not opened

[wearebraindead.com](https://wearebraindead.com/). The browser extension
refused the domain.

### 13 · SLAM · not opened

[slam.co/about](https://slam.co/about). The browser extension refused the
domain.

### 14 · Javi, "fun" page

[fun.javii.es](https://fun.javii.es/) · site · `media/14-javi-fun/`

A personal page by a designer and developer from Zaragoza that is one sentence
and nothing else: "Heeeeeeeey! I'm Javi, a visual designer & developer…", set
huge, justified edge to edge, breaking mid-word wherever the line ends ("jAv /
i", "DesiGne / r"), with random letters capitalised. Cut-out photographs of
objects sit between and over the words: a hand, a crown, a palette, sunglasses,
a traffic cone, a light bulb, a bagel, a cassette, a sneaker, a rubber duck. It
ends on the email and "fUn.jaVii.eS" with a loose row of more objects.

- **Numbers.** Inter at about 149px in a 1165px-wide window, weight 460,
  tracking −0.035em, line height 1.06, `word-break: break-all`,
  `text-align: justify`. Ink `#0A0A0A` on pure white. 44 transparent-background
  photographs, 120–215px wide, about the height of a line.
- **Build.** The sentence is one `contenteditable` paragraph with its own text
  made transparent and a blue caret, so a visitor can click anywhere and type;
  the visible letters and objects are drawn over it and reflow with the edit.
  A visually hidden `h1` ("Javi, visual designer and developer") carries the
  real title.
- **Motion.** The first screen types itself out on load. The rest types as you
  scroll down to it, and each object pops in as its word arrives (a quick fade,
  about 0.2 s).
- **In the skill's terms.** The whole page is a type moment; nothing else
  competes. Equal edges are taken literally: justified break-all text touches
  both margins on every line. The pictures are real photographs of objects,
  never drawings. The face is Inter, which the taste skills ban by name, and it
  still works: the setting does the work, not the font.
- **Take.** In Martian Mono the same trick gets stricter: every letter is the
  same width, so justified break-all text becomes an exact grid of characters,
  and each object can take whole cells. A good home for it is a side room, not
  the main page: Javi keeps it on a `fun.` subdomain. Here that would be a route
  of its own (a `/fun` page), or just the about page's opening line.
- **Watch.** Mid-word breaks and random capitals are hard to read past one
  sentence, so keep it to one sentence. It needs the hidden real heading, as
  Javi has it. Not checked at phone width: the browser window would not go that
  narrow.

### 15 · Clothes racks · your photos

Pasted in chat · photos · `media/15-clothes-racks/`

The two racks behind the wardrobe idea. One is a chrome rolling rack on four
casters, with navy plastic joints and an H-shaped base. The other is a black
bar hung from two ceiling hooks on thin black rope, with wire hangers and a
row of clothes that goes from light grey to black, on a white wall.

- **Take.** The ceiling rail is the entrance: the bar drops from the ceiling on
  its ropes, the hangers pop on and wobble, the clothes fall onto them, and
  each piece of clothing is a menu item. The rolling rack is the alternative:
  it rolls in from the side. Both are drawn as fashion flats (the outline
  drawings used for garment specs), in blue on white.
- **Watch.** The clothes on the rail read light to dark, left to right. That
  order is worth keeping if the outfits ever get more than two colours.
