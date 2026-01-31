import { NextRequest, NextResponse } from 'next/server';
import { isSafeId } from '@/lib/deck-files';
import { spawn } from 'child_process';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';

const decksDir = path.join(process.cwd(), 'decks');

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const deckId = typeof body?.deckId === 'string' ? body.deckId : '';
  const slideId = typeof body?.slideId === 'string' ? body.slideId : '';
  const prompt = typeof body?.prompt === 'string' ? body.prompt : '';

  if (!isSafeId(deckId) || !slideId || !prompt.trim()) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const slideFile = path.join(decksDir, deckId, 'slides', `${slideId}.html`);
  const cssFile = path.join(decksDir, deckId, 'deck.css');

  const deckDir = path.join(decksDir, deckId);
  const codexPrompt = [
    'You are editing a single slide for an HTML deck.',
    `Slide HTML file: ${slideFile}`,
    `Deck CSS file: ${cssFile}`,
    'Apply the requested changes directly to those files only.',
    'Do not modify any other files.',
    '',
    `User request: ${prompt}`
  ].join('\n');

  const outputFile = path.join(os.tmpdir(), `codex-last-${randomUUID()}.txt`);

  return new Promise((resolve) => {
    const child = spawn(
      'codex',
      [
        'exec',
        '--dangerously-bypass-approvals-and-sandbox',
        '-C',
        process.cwd(),
        '--output-last-message',
        outputFile,
        '--color',
        'never',
        codexPrompt
      ],
      {
        env: {
          ...process.env,
          SLIDE_FILE: slideFile,
          CSS_FILE: cssFile,
          DECK_DIR: deckDir,
          PROMPT: prompt
        }
      }
    );

    child.on('error', (error) => {
      resolve(
        NextResponse.json({
          ok: false,
          message: `Codex CLI failed to start: ${error.message}`
        })
      );
    });

    child.on('close', async (code) => {
      let message =
        code === 0
          ? 'Codex CLI finished.'
          : 'Codex CLI failed. Check server logs for details.';
      try {
        const raw = await fs.readFile(outputFile, 'utf8');
        const trimmed = raw.trim();
        if (trimmed) message = trimmed;
        await fs.unlink(outputFile);
      } catch {
        // Ignore missing output file.
      }

      resolve(
        NextResponse.json({
          ok: code === 0,
          message
        })
      );
    });
  });
}
