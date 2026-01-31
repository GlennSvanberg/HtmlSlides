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

---

## Slide Viewport System

**CRITICAL: All slides are rendered in a fixed 1600×900px viewport (16:9 aspect ratio).**

The viewport is scaled to fit the browser window while maintaining aspect ratio. All slide content MUST fit within this viewport—content that exceeds these bounds will be clipped.

### Slide HTML Structure

Every slide HTML file should follow this structure:

```html
<div class="slide-content fit-to-slide">
  <p class="slide-eyebrow">Section Label</p>
  <h2 class="slide-title">Your Title Here</h2>
  <p class="slide-subtitle">Supporting text or description.</p>
  <ul class="slide-bullets">
    <li>Point one</li>
    <li>Point two</li>
    <li>Point three</li>
  </ul>
</div>
```

### Required Classes

| Class | Purpose |
|-------|---------|
| `slide-content` | Primary container—handles padding, grid layout, and viewport constraints |
| `fit-to-slide` | Ensures content fills the viewport without overflow |

### Layout Variants

Add these classes alongside `fit-to-slide` for different layouts:

| Class | Effect |
|-------|--------|
| `centered` | Center content both horizontally and vertically |
| `spread` | Distribute content with space-between vertically |
| `spaced` | Distribute content with equal spacing |
| `hero` | Large centered title layout (deck-specific) |

### Available Content Elements

| Element | Class | Description |
|---------|-------|-------------|
| Section label | `slide-eyebrow` | Small uppercase text above title |
| Title | `slide-title` | Primary heading (auto-sized with clamp) |
| Subtitle | `slide-subtitle` | Supporting paragraph text |
| Bullet list | `slide-bullets` | Styled list with accent markers |
| Split layout | `split` | Two-column responsive grid |
| Media container | `media` or `slide-media` | Image/video wrapper with rounded corners |

### Preventing Overflow

**These rules ensure content fits the viewport:**

1. **All containers have `overflow: hidden`** — Content exceeding bounds is clipped
2. **Use `min-height: 0`** — Allows grid/flex children to shrink below content size
3. **Use relative units** — Prefer `clamp()`, `vw`, `%` over fixed `px` values
4. **Limit bullet points** — Keep to 4-5 items per slide maximum
5. **Keep text concise** — Long paragraphs will be clipped

### Utility Classes for Overflow Control

| Class | Purpose |
|-------|---------|
| `slide-scrollable` | Enables scrolling (use sparingly) |
| `slide-truncate` | Single-line text with ellipsis |
| `slide-clamp-2` | Clamp text to 2 lines |
| `slide-clamp-3` | Clamp text to 3 lines |
| `slide-clamp-4` | Clamp text to 4 lines |

### Example: Hero Slide

```html
<div class="slide-content fit-to-slide hero">
  <h2 class="slide-title">Welcome to <span class="accent-word">Innovation</span></h2>
  <p class="slide-subtitle">A brief description that supports the main message.</p>
  <ul class="slide-bullets">
    <li><span class="bullet-keyword">Key Point</span> — Supporting detail</li>
    <li><span class="bullet-keyword">Another</span> — More context</li>
  </ul>
</div>
```

### Example: Split Layout

```html
<div class="slide-content fit-to-slide">
  <p class="slide-eyebrow">Two Columns</p>
  <h2 class="slide-title">Text and Image</h2>
  <div class="split">
    <div>
      <p class="slide-subtitle">Left column with text content.</p>
      <ul class="slide-bullets">
        <li>Point one</li>
        <li>Point two</li>
      </ul>
    </div>
    <div class="media">
      <img src="image.jpg" alt="Description" />
    </div>
  </div>
</div>
```

### Deck CSS Customization

Each deck has its own `deck.css` that can override default styles. When creating deck styles:

1. **Always include viewport constraints:**
   ```css
   .slide-content {
     /* ... your styles ... */
     min-height: 0;
     min-width: 0;
     max-height: 100%;
     max-width: 100%;
     overflow: hidden;
   }
   ```

2. **Add constraints to layout containers:**
   ```css
   .grid-3, .split, .bullets {
     min-height: 0;
     overflow: hidden;
   }
   ```

3. **Use responsive typography:**
   ```css
   .slide-title {
     font-size: clamp(2.2rem, 4vw, 3.2rem);
   }
   ```

---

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
- **All content must fit within the 1600×900 viewport** — overflow is hidden, not scrollable.
