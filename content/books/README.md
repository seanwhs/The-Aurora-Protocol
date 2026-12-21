# Books

Drop a **.docx** (or .md / .txt / .pdf) here. Each Heading 1 becomes a chapter. Code listings (monospace paragraphs), callout boxes (single-cell tables) and images are kept.

Optional, same file name with `.json`:

    My_Book.json
    { "title": "…", "subtitle": "…", "author": "…", "description": "…", "topics": ["Basics"], "featured": true, "order": 1 }

A `.jpg` / `.png` with the same name becomes the cover.

The two anchor books of the home page are found by file name: set `bookSlug` and `workbookSlug` in `src/site.config.ts`.
