'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { DeckContent } from '@/lib/deck-types';

type Props = {
  initialDeck: DeckContent;
  mode: 'present' | 'edit';
};

export default function DeckRuntime({ initialDeck, mode }: Props) {
  const [deck, setDeck] = useState(initialDeck);
  const slides = useMemo(() => deck.slides, [deck.slides]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [scale, setScale] = useState(1);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const baseWidth = 1600;
  const baseHeight = 900;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slideParam = Number(params.get('slide'));
    if (!Number.isNaN(slideParam) && slideParam >= 1 && slideParam <= slides.length) {
      setCurrentSlide(slideParam - 1);
    }
  }, [slides.length]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('slide', String(currentSlide + 1));
    window.history.replaceState(null, '', url.toString());
  }, [currentSlide]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return;
      if (event.code === 'ArrowRight' || event.code === 'PageDown' || event.code === 'Space') {
        event.preventDefault();
        goNext();
      }
      if (event.code === 'ArrowLeft' || event.code === 'PageUp') {
        event.preventDefault();
        goPrev();
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const resize = () => {
      const { width, height } = viewport.getBoundingClientRect();
      const nextScale = Math.min(width / baseWidth, height / baseHeight);
      setScale(Number.isFinite(nextScale) ? nextScale : 1);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  function goPrev() {
    setCurrentSlide((index) => Math.max(0, index - 1));
  }

  function goNext() {
    setCurrentSlide((index) => Math.min(slides.length - 1, index + 1));
  }

  async function sendPrompt() {
    if (!chatInput.trim() || busy) return;
    const slideId = slides[currentSlide]?.id;
    if (!slideId) return;

    setBusy(true);

    const prompt = chatInput;
    setChatInput('');

    const res = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, deckId: deck.id, slideId })
    });

    const data = await res.json().catch(() => ({ message: 'Agent error.' }));
    const response = data.message || 'Codex finished.';

    const refresh = await fetch(`/api/deck/${deck.id}`);
    if (refresh.ok) {
      const refreshed = await refresh.json();
      setDeck(refreshed.deck);
    }
    setBusy(false);
  }

  return (
    <section className={`deck-full ${mode === 'edit' ? 'deck-edit' : ''}`}>
      <style>{deck.css}</style>
      <div className={`deck-shell ${mode === 'edit' ? 'deck-shell-edit' : ''}`}>
        <div className="slides-viewport" ref={viewportRef}>
          <div
            className="slides"
            style={{
              width: `${baseWidth}px`,
              height: `${baseHeight}px`,
              transform: `scale(${scale})`
            }}
          >
            {slides.map((slide, index) => (
              <article key={slide.id} className={`slide ${index === currentSlide ? 'active' : ''}`}>
                <div dangerouslySetInnerHTML={{ __html: slide.html }} />
              </article>
            ))}
          </div>
        </div>
        <div className="slide-controls">
          <button className="control" onClick={goPrev} disabled={currentSlide === 0}>
            Prev
          </button>
          <div className="slide-progress">
            Slide {currentSlide + 1} of {slides.length}
          </div>
          <button className="control" onClick={goNext} disabled={currentSlide === slides.length - 1}>
            Next
          </button>
        </div>
        {mode === 'edit' && (
          <div className="chat-panel">
            <div className="chat-header" aria-hidden="true" />
            <div className="chat-body">
              <div className="chat-input">
                <input
                  className="input"
                  value={chatInput}
                  onChange={(event) => setChatInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      sendPrompt();
                    }
                  }}
                  placeholder="E.g. Make the headline bolder and add a 3-item list"
                />
                <button className="btn" onClick={sendPrompt} disabled={busy}>
                  {busy ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Running
                    </>
                  ) : (
                    'Send'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
