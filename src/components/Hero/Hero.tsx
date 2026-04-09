'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/workers';
import styles from './Hero.module.css';

export default function Hero() {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { workers } = useApp();
  const router = useRouter();

  const handleSearch = (searchQuery?: string) => {
    const q = searchQuery || query;
    if (q.trim()) {
      router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleTagClick = (tag: string) => {
    router.push(`/search?q=${encodeURIComponent(tag)}`);
  };

  const suggestions = query.length >= 1 
    ? [
        ...CATEGORIES.filter(c => c.title.toLowerCase().includes(query.toLowerCase())).map(c => ({ type: 'category', title: c.title, icon: c.icon })),
        ...workers.filter(w => w.name.toLowerCase().includes(query.toLowerCase())).map(w => ({ type: 'worker', title: w.name, icon: '👤', username: w.username }))
      ].slice(0, 6)
    : [];

  return (
    <section className={styles.hero}>
      <div className="container">
        <div className={styles.content}>
          <h1 className={styles.title}>
            Find & Hire Top <span className={styles.accent}>Services</span> Near You
          </h1>
          <p className={styles.subtitle}>
            From plumbers to video editors — connect with the best workers in Mathura instantly. No friction, just results.
          </p>

          <div className={styles.searchBox}>
            <input
              type="text"
              placeholder="Search for any service (e.g. Video Editor, Plumber)..."
              className={styles.input}
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
            />
            <button className={styles.searchBtn} onClick={() => handleSearch()}>
              Search
            </button>

            {showSuggestions && suggestions.length > 0 && (
              <div className={styles.suggestions}>
                {suggestions.map((s, i) => (
                  <button 
                    key={i} 
                    className={styles.suggestionItem}
                    onClick={() => {
                      if (s.type === 'worker' && 'username' in s) {
                        router.push(`/profile/${s.username}`);
                      } else {
                        handleSearch(s.title);
                      }
                      setShowSuggestions(false);
                    }}
                  >
                    <span className={styles.suggestIcon}>{s.icon}</span>
                    <span className={styles.suggestTitle}>{s.title}</span>
                    <span className={styles.suggestType}>{s.type}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={styles.quickTags}>
            <span>Popular:</span>
            <button className={styles.tag} onClick={() => handleTagClick('Electrician')}>Electrician</button>
            <button className={styles.tag} onClick={() => handleTagClick('Video Editor')}>Video Editor</button>
            <button className={styles.tag} onClick={() => handleTagClick('Tutor')}>Tutor</button>
            <button className={styles.tag} onClick={() => handleTagClick('Plumber')}>Plumber</button>
            <button className={styles.tag} onClick={() => handleTagClick('Web Developer')}>Web Dev</button>
          </div>
        </div>
      </div>
    </section>
  );
}
