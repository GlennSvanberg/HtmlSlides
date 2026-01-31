# HTML Slide Studio (Next.js)

A full rewrite into a Next.js app where **each slide is real HTML + CSS files on disk**. Presenter mode loads those files at runtime. Editor mode is identical except for a chat box that triggers Codex CLI to edit the current slide file.

## Quick start
```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Folder structure
- `decks/{deckId}/deck.css` — deck-level CSS
- `decks/{deckId}/slides/slide-*.html` — each slide is raw HTML
- `app/deck/[id]` — full-screen presenter view
- `app/edit/[id]` — same view + chat input
- `app/api/agent` — runs Codex CLI for edits

## How decks load
- The server reads `deck.css` and `slide-*.html` on every request.
- Presenter mode is full-screen; no card wrapper.

## Codex CLI integration
The server calls Codex non-interactively on each prompt (with approvals + sandbox bypass enabled) and passes the slide + CSS files:

```bash
codex exec --dangerously-bypass-approvals-and-sandbox -C "<repo>" "<prompt>"
```

Make sure `codex` is installed and on your PATH. The server sets:
- `SLIDE_FILE` — absolute path to the current slide HTML
- `CSS_FILE` — absolute path to the deck CSS
- `DECK_DIR` — deck folder path
- `PROMPT` — the user prompt

Open `/edit/{deckId}` and submit prompts. The server runs Codex and reloads the slide files.

## Notes
- Slide files can contain any HTML; the app injects them into the slide container.
- No JSON layer; everything is direct HTML + CSS.
