import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { spawn } from 'child_process';
import { isSafeId, listDecks, createDeck } from '@/lib/deck-files';

const decksDir = path.join(process.cwd(), 'decks');

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 40) || 'deck';
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) {
    return NextResponse.json({ error: 'Prompt required' }, { status: 400 });
  }

  const baseId = slugify(prompt);
  let id = baseId;
  let counter = 1;
  const existing = new Set((await listDecks()).map((deck) => deck.id));
  while (existing.has(id)) {
    counter += 1;
    id = `${baseId}-${counter}`;
  }
  if (!isSafeId(id)) {
    return NextResponse.json({ error: 'Invalid deck id' }, { status: 400 });
  }

  await createDeck(id, `Deck: ${prompt}`);

  const deckDir = path.join(decksDir, id);
  const slideDir = path.join(deckDir, 'slides');
  const cssFile = path.join(deckDir, 'deck.css');
  const metaFile = path.join(deckDir, 'meta.json');

  const codexPrompt = [
    'You are generating a brand new HTML slide deck based on the user prompt.',
    `Deck folder: ${deckDir}`,
    `Slides folder: ${slideDir}`,
    `Deck CSS file: ${cssFile}`,
    `Deck meta file: ${metaFile}`,
    'You may create, edit, or delete slide-*.html files in the slides folder and update deck.css.',
    'Use plain HTML in each slide file. Do not create any other files outside this deck folder.',
    'Important layout rule: slides must feel like full-screen PowerPoint pages, not cards.',
    'The .slide-content element should be full-bleed within the slide, with no rounded corners or inset borders.',
    'Avoid card-style wrappers unless they are inside the slide as smaller components.',
    'Slides are designed for a fixed 1600x900 canvas (16:9). The runtime scales to fit.',
    'No scrollbars in slides. Content must fully fit within the slide area.',
    'Use the class "fit-to-slide" on the root .slide-content container for each slide.',
    'Use responsive typography and spacing (e.g. clamp) to ensure nothing is cropped.',
    'Limit content density: prefer 3-5 bullets or 3 panels per slide max.',
    'Set a compelling deck title by updating meta.json: { "title": "Your Deck Title" }.',
    '',
    `User request: ${prompt}`
  ].join('\n');

  return new Promise((resolve) => {
    const child = spawn(
      'codex',
      ['exec', '--dangerously-bypass-approvals-and-sandbox', '-C', process.cwd(), codexPrompt],
      {
        env: {
          ...process.env,
          DECK_DIR: deckDir,
          SLIDES_DIR: slideDir,
          CSS_FILE: cssFile,
          META_FILE: metaFile,
          PROMPT: prompt
        }
      }
    );

    child.on('close', (code) => {
      resolve(
        NextResponse.json({
          ok: code === 0,
          id
        })
      );
    });
  });
}
