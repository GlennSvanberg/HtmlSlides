'use client';

import { useState } from 'react';

export default function CreateDeckButton() {
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    const res = await fetch('/api/decks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'new-deck' })
    });
    if (res.ok) {
      const data = await res.json();
      window.location.href = `/edit/${data.id}`;
    } else {
      setLoading(false);
    }
  }

  return (
    <button className="btn" onClick={handleCreate} disabled={loading}>
      {loading ? 'Creating...' : 'Create new deck'}
    </button>
  );
}
