import DeckRuntime from '@/app/components/DeckRuntime';
import { readDeck } from '@/lib/deck-files';
import Link from 'next/link';

export const revalidate = 0;

export default async function DeckPage({ params }: { params: { id: string } }) {
  const deck = await readDeck(params.id);

  if (!deck) {
    return (
      <main className="page">
        <section className="hero">
          <p className="eyebrow">Deck not found</p>
          <h1>Missing deck: {params.id}</h1>
          <p>Double-check the ID or create a new deck from the home page.</p>
          <Link className="btn" href="/">
            Back home
          </Link>
        </section>
      </main>
    );
  }

  return <DeckRuntime initialDeck={deck} mode="present" />;
}
