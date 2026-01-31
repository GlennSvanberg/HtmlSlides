import { promises as fs } from 'fs';
import path from 'path';
import type { DeckContent, DeckSummary } from './deck-types';

const decksDir = path.join(process.cwd(), 'decks');

async function ensureDecksDir() {
  await fs.mkdir(decksDir, { recursive: true });
}

export async function listDecks(): Promise<DeckSummary[]> {
  await ensureDecksDir();
  const entries = await fs.readdir(decksDir, { withFileTypes: true });
  const decks: DeckSummary[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const slidesDir = path.join(decksDir, entry.name, 'slides');
    const metaFile = path.join(decksDir, entry.name, 'meta.json');
    let slideCount = 0;
    let title: string | undefined;
    try {
      const slideEntries = await fs.readdir(slidesDir);
      slideCount = slideEntries.filter((file) => file.endsWith('.html')).length;
    } catch {
      slideCount = 0;
    }
    try {
      const raw = await fs.readFile(metaFile, 'utf8');
      const meta = JSON.parse(raw) as { title?: string };
      if (meta?.title) title = meta.title;
    } catch {
      title = undefined;
    }
    decks.push({ id: entry.name, slideCount, title });
  }
  return decks.sort((a, b) => a.id.localeCompare(b.id));
}

export async function readDeck(id: string): Promise<DeckContent | null> {
  await ensureDecksDir();
  const deckPath = path.join(decksDir, id);
  try {
    const css = await fs.readFile(path.join(deckPath, 'deck.css'), 'utf8');
    const slidesDir = path.join(deckPath, 'slides');
    const slideEntries = await fs.readdir(slidesDir);
    const slideFiles = slideEntries
      .filter((file) => file.endsWith('.html'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const slides = await Promise.all(
      slideFiles.map(async (file) => {
        const html = await fs.readFile(path.join(slidesDir, file), 'utf8');
        return { id: file.replace('.html', ''), html };
      })
    );
    return { id, css, slides };
  } catch {
    return null;
  }
}

export async function createDeck(id: string, title: string) {
  await ensureDecksDir();
  const deckPath = path.join(decksDir, id);
  const slidesPath = path.join(deckPath, 'slides');
  await fs.mkdir(slidesPath, { recursive: true });
  const meta = { title };
  const css = `:root {
  --bg: #0b1124;
  --surface: rgba(13, 15, 24, 0.92);
  --accent: #2dd4bf;
  --accent-strong: #f59e0b;
  --text: #f4f6ff;
  --muted: #b7c0e1;
  font-family: 'Space Grotesk', system-ui, sans-serif;
}

.slide-content {
  display: grid;
  gap: 1.5rem;
}

.slide-title {
  font-family: 'Fraunces', serif;
  font-size: clamp(2.4rem, 4vw, 3.2rem);
  margin: 0;
}

.slide-subtitle {
  color: var(--muted);
  line-height: 1.6;
  font-size: 1.05rem;
}

.slide-bullets {
  margin: 0;
  padding-left: 1.2rem;
  line-height: 1.7;
}
`;
  const slide = `<!-- Slide HTML: edit freely -->
<div class="slide-content fit-to-slide">
  <p class="slide-eyebrow">${title}</p>
  <h2 class="slide-title">Start building in HTML</h2>
  <p class="slide-subtitle">This slide is raw HTML. The editor triggers the Codex CLI to edit this file.</p>
  <ul class="slide-bullets">
    <li>Write HTML + CSS, no JSON layer.</li>
    <li>Save directly to disk.</li>
    <li>Reloads instantly in the browser.</li>
  </ul>
</div>
`;
  await fs.writeFile(path.join(deckPath, 'deck.css'), css, 'utf8');
  await fs.writeFile(path.join(deckPath, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');
  await fs.writeFile(path.join(slidesPath, 'slide-1.html'), slide, 'utf8');
}

export function isSafeId(id: string) {
  return /^[a-z0-9-]{1,48}$/.test(id);
}
