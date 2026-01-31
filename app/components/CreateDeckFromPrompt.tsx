'use client';

import { useState } from 'react';

export default function CreateDeckFromPrompt() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!prompt.trim()) return;
    setLoading(true);
    const res = await fetch('/api/decks/from-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    if (res.ok) {
      const data = await res.json();
      window.location.href = `/edit/${data.id}`;
    } else {
      setLoading(false);
    }
  }

  return (
    <div className="prompt-create">
      <input
        className="input"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleCreate();
          }
        }}
        placeholder="Describe the deck you want to generate"
      />
      <button className="btn" onClick={handleCreate} disabled={loading}>
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Building
          </>
        ) : (
          'Generate deck'
        )}
      </button>
    </div>
  );
}
