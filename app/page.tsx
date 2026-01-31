import Link from 'next/link';
import { listDecks } from '@/lib/deck-files';
import CreateDeckButton from '@/app/components/CreateDeckButton';
import CreateDeckFromPrompt from '@/app/components/CreateDeckFromPrompt';

export const revalidate = 0;

export default async function HomePage() {
  const decks = await listDecks();

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Slide Studio</p>
        <h1>HTML slides, powered by files.</h1>
        <p>
          Each slide is real HTML saved on disk. The presenter view loads those files at runtime, and the
          editor view uses Codex CLI to edit the slide HTML directly.
        </p>
        <div className="inline-actions">
          <CreateDeckButton />
          {decks[0] && (
            <Link className="btn secondary" href={`/deck/${decks[0].id}`}>
              Open demo deck
            </Link>
          )}
        </div>
        <CreateDeckFromPrompt />
      </section>

      <section>
        <p className="section-title">Deck folders</p>
        <div className="deck-grid">
          {decks.map((deck) => (
            <article key={deck.id} className="deck-card">
              <span className="badge">{deck.slideCount} slides</span>
              <div>
                <h3>{deck.title ?? deck.id}</h3>
                <p>HTML + CSS stored in `decks/{deck.id}`.</p>
              </div>
              <div className="inline-actions">
                <Link className="btn" href={`/edit/${deck.id}`}>
                  Edit
                </Link>
                <Link className="btn ghost" href={`/deck/${deck.id}`}>
                  Present
                </Link>
              </div>
            </article>
          ))}
          {decks.length === 0 && (
            <article className="deck-card">
              <span className="badge">No decks yet</span>
              <div>
                <h3>Create your first deck</h3>
                <p>Generate a folder with slide HTML and CSS.</p>
              </div>
              <CreateDeckButton />
            </article>
          )}
        </div>
      </section>
    </main>
  );
}
