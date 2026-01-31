import { NextRequest, NextResponse } from 'next/server';
import { createDeck, isSafeId, listDecks } from '@/lib/deck-files';

export async function GET() {
  const decks = await listDecks();
  return NextResponse.json({ decks });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const title = typeof body?.title === 'string' ? body.title : 'new-deck';
  const baseId = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 40) || 'deck';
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
  await createDeck(id, title || 'New Deck');
  return NextResponse.json({ id }, { status: 201 });
}
