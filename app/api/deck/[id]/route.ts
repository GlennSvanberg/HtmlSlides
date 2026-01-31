import { NextRequest, NextResponse } from 'next/server';
import { isSafeId, readDeck } from '@/lib/deck-files';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!isSafeId(params.id)) {
    return NextResponse.json({ error: 'Invalid deck id' }, { status: 400 });
  }
  const deck = await readDeck(params.id);
  if (!deck) {
    return NextResponse.json({ error: 'Deck not found' }, { status: 404 });
  }
  return NextResponse.json({ deck });
}
