# The Aurora Protocol: the site

A reading-and-practice site for *The Aurora Protocol Compendium*, its **Companion Workbook**, and a walkable 3D simulation, **The Drill Night**. Built with **React 19**, **Tailwind CSS 4**, **shadcn/ui** and **React Three Fiber**, and designed to be hosted free on **GitHub Pages**.

**You never edit code to add content.** Put files in `content/`, commit, and the site rebuilds itself.

```
content/
  books/       .docx  .md  .txt  .pdf       chapter-by-chapter reader (the Compendium and Workbook live here)
  documents/   .pdf  .docx                  printable pages, page-by-page viewer
  stories/     .md  .docx  .txt             story reader (3 excerpts from the book are included)
  comics/      .pdf, image folders, .cbz    page-by-page reader (empty: add yours)
  videos/      .mp4 .webm, or a YouTube link in a .json   video player (empty: add yours)
  game/        drill.json                   everything the 3D game says and asks
```

A menu item for comics or videos appears automatically the first time you add one.

## Publish it (one-time setup)

1. Create a GitHub repository and push this project to the `main` branch.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. Open the **Actions** tab. "Deploy to GitHub Pages" publishes to `https://<user>.github.io/<repo>/`. No base-path setting is needed.

## Add a book, document, story, comic or video

**In the browser:** open the repo on github.com, go to the right `content/…` folder, **Add file → Upload files**, commit. The site updates a minute or two later.
**With git:** copy the file into `content/…`, then `git add . && git commit -m "Add …" && git push`.

Browser uploads are limited to ~25 MB per file (use git for larger); GitHub rejects any single file over 100 MB. The Compendium alone is ~30 MB because of its figures.

A same-named `.json` beside any file sets its title, subtitle, author, description, topics, `order` and `featured` flag (see each folder's README). Without one, the title comes from the file name.

## What the site does

- **Home, Library, search and filters** for everything in `content/`.
- **Book reader:** chapters from Word headings, code listings with indentation, callout boxes (Kopi Bot's Notebook, Key Concept, Try It …), figures, tables, print styles, and "where you left off".
- **The Nine Lenses** (`/lenses`): each lens with its question, notebook line and links into the matching Compendium movement and Workbook lab. Edit `src/lenses.ts`.
- **Scorecard** (`/scorecard`): the Appendix A scorecard, interactive, saved in the browser, copyable as Markdown.
- **The Drill Night** (`/play`): see below.
- **Readable for everyone:** light/dark/system theme, three text sizes, high contrast, keyboard navigation, reduced-motion support, no tracking.

## The game: The Drill Night

A small 3D simulation of the book's full-stack drill, built with React Three Fiber (three.js for React). It is 3 a.m. in a kopitiam at Marina Bay. You are Jia Hui, on call. One vague prompt is in the queue.

- **Walk** the room (WASD or arrows, click or tap the floor, on-screen stick on touch devices). Ten glowing stations, one per lens, unlock in order.
- **Each gate is a short challenge** drawn from the book: sort evidence from assumption, put the CADRES loop in order, append a ledger row, fence an injection, write the sneaky test case, hit STOP inside the nine-second budget, spend an attention budget in a storm, route by the 0.2 to 0.8 band, audit a guest to zero secrets, prove revocation and restore.
- **A living night:** a clock, trust, attention tokens, and a ledger that grows one row per gate. Interruptions arrive: the vague prompt, Pallimpsest answering its own 3 a.m. prompt, the auditor at the door.
- **Debrief:** a score out of 20 (the same 0/1/2 scale as the Scorecard), a blind-spot list you can copy as Markdown, and links back to the chapters to review.
- **Accessible alternative:** *Text-only mode* turns the room into a plain list of gates with the same challenges. It also switches on automatically if WebGL is unavailable. *Low graphics* lowers resolution.
- **Data-driven:** `content/game/drill.json` holds every gate, quote, question, answer explanation and event. Edit it to change the game; no code needed (see `content/game/README.md`).

Code: `src/game/` (world, store, step components) and `src/pages/Play.tsx`. The 3D scene is built from simple shapes, so there are no model files; the game chunk is ~260 KB gzipped and loads only when `/play` is opened.

## Run it locally

Needs Node 20+, plus `poppler-utils` (PDF pages) and `ffmpeg` (video posters). macOS: `brew install poppler ffmpeg`. Ubuntu: `sudo apt install poppler-utils ffmpeg`.

```bash
npm install
npm run dev        # builds the content library, then serves http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ locally
```

## How content becomes pages

`scripts/build-content.mjs` scans `content/`, converts Word files to HTML (mammoth) after tagging monospace paragraphs as code, renders PDF pages to WebP (pdftoppm + sharp), writes `src/generated/library.json`, and copies originals for download. Generated files (`public/media`, `src/generated`) are git-ignored and rebuilt on every deploy. Routing uses hash URLs so deep links work on GitHub Pages.

## Customise

`src/site.config.ts` (name, author, the two anchor book slugs) · `src/lenses.ts` · tokens at the top of `src/index.css` · shadcn/ui primitives in `src/components/ui/` (`components.json` is set up for `npx shadcn@latest add …`).
