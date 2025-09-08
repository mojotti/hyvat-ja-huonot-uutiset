import React, { useEffect, useState } from "react";

interface NewsItem {
  id: string;
  title: string;
  description: string;
  translatedTitle: string;
  translatedDescription: string;
  sentiment: string;
  positiveScore: number;
  createdAt: string;
}

function App() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const apiUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${apiUrl}/news`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setItems(data);
      } catch (e: any) {
        setError(e.message);
      }
    }
    if (apiUrl) load();
  }, [apiUrl]);

  return (
    <div style={{ fontFamily: "system-ui", margin: "1rem" }}>
      <h1>Hyvät ja Huonot Uutiset</h1>
      {!apiUrl && (
        <p style={{ color: "orangered" }}>
          API URL not configured. Set VITE_API_URL.
        </p>
      )}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <ul>
        {items.map((i) => (
          <li key={i.id} style={{ marginBottom: "1rem" }}>
            <strong>{i.translatedTitle || i.title}</strong>
            <br />
            <em>FI:</em> {i.title}
            <br />
            <em>EN:</em> {i.translatedDescription}
            <br />
            <span>
              Sentiment: {i.sentiment} (Positive{" "}
              {Math.round(i.positiveScore * 100)}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
