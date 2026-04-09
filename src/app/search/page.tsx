'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import Navbar from '@/components/Navbar/Navbar';
import WorkerCard from '@/components/WorkerCard/WorkerCard';
import { useApp } from '@/context/AppContext';
import { LOCATIONS } from '@/data/workers';
import styles from './page.module.css';

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const { searchWorkers } = useApp();
  const [locationFilter, setLocationFilter] = useState('All Cities');
  const [sortBy, setSortBy] = useState('rating');

  let results = searchWorkers(query);

  if (locationFilter !== 'All Cities') {
    results = results.filter(w => w.location === locationFilter);
  }

  if (sortBy === 'rating') {
    results = [...results].sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'price-low') {
    results = [...results].sort((a, b) => parseInt(a.price) - parseInt(b.price));
  } else if (sortBy === 'price-high') {
    results = [...results].sort((a, b) => parseInt(b.price) - parseInt(a.price));
  }

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            Results for &ldquo;<span className={styles.accent}>{query}</span>&rdquo;
          </h1>
          <p className={styles.count}>{results.length} worker{results.length !== 1 ? 's' : ''} found</p>
        </div>

        <div className={styles.filters}>
          <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)} className={styles.select}>
            {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
          </select>

          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className={styles.select}>
            <option value="rating">Top Rated</option>
            <option value="price-low">Price: Low → High</option>
            <option value="price-high">Price: High → Low</option>
          </select>
        </div>
      </div>

      {results.length > 0 ? (
        <div className={styles.grid}>
          {results.filter(w => w && w.id).map(w => (
            <WorkerCard key={w.id} {...w} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>🔍</span>
          <h2>No workers found</h2>
          <p>Try a different search term or change the filters.</p>
        </div>
      )}
    </>
  );
}

export default function SearchPage() {
  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <Suspense fallback={<div style={{ padding: '4rem', textAlign: 'center' }}>Loading...</div>}>
            <SearchResults />
          </Suspense>
        </div>
      </main>
    </>
  );
}
