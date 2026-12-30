# Portfolio - Alexandre Teixeira

Personal site, built with React + Vite + React Router. Simple on purpose: one
narrow centred column, IBM Plex Sans for text and IBM Plex Mono for headings,
labels and code, blue as the only colour. The logo is a small pixel padlock that has been opened.

Pages: me (`/`), experience, projects, write-ups and blog. The home page is just
the name, a photo, a motto and a few short lines (studies, the Natas level I'm
stuck on, interests, CV downloads, contact). The other pages use a wider
column: experience shows each job as a level (LV 1 to LV 4), projects show
picture cards for the ones with screenshots or a video (a card opens a panel
with the details, galleries and video under its row) and then a short list of
the rest, and
write-ups list every level with its OWASP tag.

A few small touches: titles glitch (cyan/violet split) when a page opens and on
hover; small pixel sprites sit next to page titles. The background is a nod
to Project Hail Mary and Interstellar, drawn as a pixel canvas: a slow
starfield, Gargantua on the left (drawn with real gradients and glow on its own
small canvas, then shown at the same chunky pixel size as the rest: the lensed
halo over and under the shadow, a photon ring and a bright disk across the
front; it swallows stars that pass too close), Tau Ceti in the
top-right corner, the Petrova line (Astrophage migrating between Tau Ceti and
the planet Adrian). All of it is original pixel art.

The space scene carries a few security nods. The padlock from the logo hides
in the stars as a constellation (top left), locked shut. Gargantua doubles as a blackhole route, the real defence that silently
drops unwanted traffic: hovering it shows `0.0.0.0/0 → null0`. Its gravity
also lenses the stars behind it into short arcs. The mouse
acts as an infrared source, so nearby Astrophage swarm to it. Clicking
empty space releases a burst of light. Clicks on links, buttons and images are
left alone. The scene is faded out behind the text; on phones only the stars
are drawn.

Flint, a rock-shelled alien, lives in the space scene: he drifts round
Gargantua on a tilted orbit, passing behind it on the far side. He slowly falls
in (`src/assets/flint-space.webp`: floating, tugged, flailing, spinning and
finally spaghettified at the horizon), then drifts in again from far out. He
only shows when Gargantua does. Click him and he answers in his musical language (an ocarina-like voice with
low hums and clucks). What he said appears enciphered (a Caesar shift)
until you click it to decrypt: one of about seventy-five original lines, mostly security and space
jokes, often about how close he is to the black hole. Each click also pulls
him a little way back out.
Gargantua stays in the left margin, sliding further left or hiding when the
content column needs the room.

The email starts ROT13-encoded and
decrypts when clicked. Animations stop when the visitor prefers reduced motion.

Earlier versions are kept in `archive/` (`v1-minimal`, `v2-guitar`), each with
an `ARCHIVE.md`. They are not part of the build.

## Your photo

Put the image in `public/media/` (for example `public/media/me.jpg`) and set
`"photo": "/media/me.jpg"` in `profile` in `src/content.json`. Change
`photoAlt` to describe it. Until then the home page shows a pixel stand-in.
The frame is square.

## Security of the site itself

- A strict Content Security Policy is added to `index.html` at build time by a
  small plugin in `vite.config.js` (GitHub Pages cannot send headers, so it is a
  `<meta>` tag). It is left out of `npm run dev`, which needs inline scripts.
  The only external origins allowed are YouTube's privacy-enhanced embeds and
  thumbnails, loaded when a walkthrough is opened.
- Fonts are self-hosted from `@fontsource` packages (IBM Plex
  Sans and IBM Plex Mono) and there are no trackers. Assets are never inlined as `data:` URLs
  (`build.assetsInlineLimit: 0`), since the CSP only allows fonts from the site.
- `public/.well-known/security.txt` (RFC 9116) gives a security contact. Renew
  its `Expires` date before it passes.

## Run it

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Output goes to `dist/`, deployable anywhere static (Vercel, Netlify, GitHub
Pages, Cloudflare Pages). If your host doesn't do SPA rewrites automatically,
add a rewrite rule so `/experience`, `/projects`, `/writeups` and `/blog` don't 404 on refresh.

## Structure

```
src/
  content.json              Shared website/PDF content, skills and CV selections.
  data.js                   Website exports, asset paths, level labels, OWASP Top 10 names.
  projects.js               Every project in one shape, for the select screen and the project pages.
  sprites.js                Pixel-art sprites (padlock, bug, key, floppy, cartridge, ...).
  index.css                 Colours, fonts, the list style, tags, glitch effect.
  main.jsx                  Entry point, plus a note in the console.
  App.jsx                   Routes: /, /experience, /projects, /projects/<id>, /writeups, /writeups/<id>, /blog, /blog/<slug>.
  components/
    Layout.jsx              Header (padlock + nav), footer.
    Sprite.jsx              Draws a sprite from sprites.js as crisp SVG squares.
    Flint.jsx               Flint drifting round Gargantua and falling in; talks on click.
    flintLines.js           Flint's lines and how he picks the next one (no repeats, fits the moment).
    Santa.jsx               Santa flying through the background, December 2026 only.
    gargantua.js            Gargantua's on-screen position, shared by Background and Flint.
    Background.jsx          Pixel canvas: Gargantua, Tau Ceti, the Petrova line, Adrian.
    PageHead.jsx            Sprite and glitching title at the top of each page.
    Decrypt.jsx             Scrambled text that settles into place.
    EmailReveal.jsx         ROT13 email that decrypts on click.
    Media.jsx               Walkthrough videos, screenshot galleries and the image viewer.
  pages/
    Home.jsx                Name, photo, motto, a few lines, CV and contact links.
    Experience.jsx          Jobs as levels, then education.
    Projects.jsx            The select screen: project list on the left, preview on the right.
    Project.jsx             One project's page, /projects/<id>.
    Writeups.jsx            Each series as a list of levels with OWASP tags.
    WriteupSeries.jsx       One series: a level index, then every level in full.
    Blog.jsx                The posts, as save slots.
    Post.jsx                One post, /blog/<slug>.
    CodeBlock.jsx           Code in posts: an editor-style window with simple shell highlighting.
  posts.js                  Reads the posts in src/blog/.
public/
  .well-known/security.txt  Security contact.
```

## Editing content

Shared content lives in `src/content.json`:
- `profile` - name, location, `tagline` (the motto), `offTheClock`, `photo`/`photoAlt`, `cvSummary` (the CV's top line), `studying`, `aiming` and contact links
- `about` - the studies line on the home page
- `offClock` - longer descriptions of interests (not shown on the site at the moment); the home page uses `profile.offTheClock`
- `currently` - a short "right now" list (not shown on the site at the moment)
- `projects` - work projects on /projects, plus personal ones (`"kind": "personal"`). Optional: `repo`, `link`, `galleries`, `cover` (the preview's picture, 16:10) and `post` (the address of its blog post). In the CVs, `cv.includeInShort` adds one to the one-page and two-page CV, `cv.includeInTwoPage` to the two-page one only
- `experience` - work history on /experience and in the PDFs
- `universityProjects` - FEUP coursework on /projects, with optional `repo` link, plus `galleries` (screenshots, served from `public/media/cv/`) and `video` (YouTube walkthrough id)
- `education` - school history on /experience
- `writeups` - CTF series on /writeups, each with a `repo` and `levels` (file paths, in display order, inside both the repo and `src/writeups/<series id>/`). Also used in the PDFs, with `points` and `url`, the full address the PDFs link to
- `skills` - skill groups used by the PDFs

Entries may also carry an optional `logo` path to an image under `public/`.
The website no longer shows logos, but they are kept in the content.

No component edits needed for text changes.

## Writeups

`/writeups` lists each CTF. `/writeups/<series id>` shows all of its levels
in full on one page, with a link to the CTF's GitHub repo. The text lives in
`src/writeups/<series id>/levels/`. These are copies: editing one does not
change the GitHub repo, or the other way round.

**Never put passwords in a writeup**: no real values, no placeholders and no
"Password:" lines. Check screenshots too, as a password in an image can't be
found by searching the text.

To add a level, add its file to `levels` in `content.json`. Give it an
entry in `levelTags` with a short `vuln` name and its OWASP Top 10:2025 code
(`owasp`, e.g. `"A05"`); the names live in `OWASP` in `src/data.js`. To add a CTF, add an
entry to `writeups` and put its Markdown in `src/writeups/<series id>/`. Each
file's `# Title` becomes the level's heading.

To add a screenshot, put the image in that series' `levels/images/` folder and
reference it from the Markdown with a relative path:

```markdown
![Burp intercepting the request](images/natas04-burp.png)
```

PNG, JPG, WebP, GIF and AVIF are picked up automatically. The alt text doubles
as the caption. Clicking an image enlarges it. To make the image show on
GitHub too, commit it to `levels/images/` in the repo with the same name.

## Blog

Each post is a Markdown file in `src/blog/`. Its file name is its address:
`src/blog/homelab.md` is `/blog/homelab`. It starts with a few settings:

```markdown
---
title: Homelab
date: 2026-12-18
updated: 2026-12-20
summary: One line for the list on /blog.
sprite: server
tags: homelab, linux, docker
---
```

`description` is optional: a longer text for search engines (the summary is used
if it's left out). `scripts/deploy.sh` writes it into the post's page.

`sprite` (pixel art from `src/sprites.js`, a floppy disk if left out) shows
on the post's card on /blog. `tags` are optional topics, kept for later. A post
with a `## Log` section is marked "ongoing". Its newest log entry shows on its
card and near the top of the page.

`updated` is optional. Use it for a page that keeps growing, like the Homelab
one. The page then shows when it was last updated. The list on /blog puts it
first.

Drafts go in `src/blog/drafts/`. They show on localhost, marked as drafts, but
the live build leaves them out completely, so their text never reaches the
published files. To publish one, move it up into `src/blog/`.

Images and videos go in a folder with the post's name, next to it:
`src/blog/elsewhere/home.png`. Move the folder too when publishing. In the post,
write `![alt text](elsewhere/home.png)`. Several on one line show side by side
and open full screen. A video is written the same way,
`![what it shows](elsewhere/elsewhere.mp4)`, with a cover image of the same name
ending in `.webp`. It never plays on its own.

Keep anything that maps out a network out of posts: no IP addresses,
hostnames, open ports, passwords or keys. Check screenshots for them too.

## CV downloads

The home page links all three: `full`, `1 page` and `extended`. All three PDFs are generated from `src/content.json` using
`cv/resume.typ`, adapted from the original `@preview/clickworthy-resume:1.0.1`
template. The main CV is two pages: the concise selection plus every university
project with full bullet points. The one-page CV keeps only the concise
selection; the extended version includes all entries, full descriptions,
skills, repository links and walkthrough links.
Screenshot galleries remain on the website.

`npm run build` regenerates all three PDFs before building the site, so the existing
`npm run deploy` publishes matching website and PDF content. `npm run dev`
also generates them at startup. After editing content during a running dev
session, regenerate PDFs with:

```bash
npm run build:cv
```

Outputs are `src/generated/cv/alexandre-teixeira-cv.pdf` (two pages),
`src/generated/cv/alexandre-teixeira-one-page-cv.pdf` and
`src/generated/cv/alexandre-teixeira-extended-cv.pdf`. Vite imports them as
assets and emits them with content hashes under `dist/assets/`, so downloads
use the matching PDF rather than a stale public URL.
PDFs use PDF 1.4 for viewer compatibility.
Generated PDFs and the compiler cache are ignored by Git.

On Linux/macOS (x64/arm64), the first PDF build downloads the official Typst
0.15.1 binary, verifies its SHA-256 checksum and caches it in `.cache/typst/`.
The template package is cached there too; the first build requires internet
access and `tar` with xz support. Subsequent builds work offline. An installed
`typst` on PATH is used instead when available; on other platforms install the
Typst CLI yourself. Set `TYPST_BIN` to use a specific executable.

Each experience, project, university project, writeup series and education entry can include:

```json
"cv": {
  "includeInShort": true,
  "shortPoints": ["A concise achievement for the shorter PDF."]
}
```

New entries appear in the extended PDF automatically. Set `includeInShort`
to `true` to include them in the concise PDF too. `shortPoints` is optional:
experience and university projects fall back to `points`. Projects fall
back to `summary`. Project stacks are included automatically. Education uses
its shared degree and GPA fields. Entries retain their content-array order.
Skills appear in both PDFs. Check the PDF layout after adding content, since
the concise version may grow beyond one page.

To edit this template in the Typst web app, upload `cv/resume.typ` and
`src/content.json` with the same folder structure. Its default output is the
concise CV; locally the build script sets `--input version=extended` for the
extended version.
