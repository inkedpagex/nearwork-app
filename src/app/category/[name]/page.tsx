'use client';

import { use, useState } from 'react';
import Navbar from '@/components/Navbar/Navbar';
import WorkerCard from '@/components/WorkerCard/WorkerCard';
import { useApp } from '@/context/AppContext';
import { CATEGORIES, LOCATIONS } from '@/data/workers';
import styles from './page.module.css';

export default function CategoryPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = use(params);
  const slug = decodeURIComponent(name);
  const { getWorkersByCategory } = useApp();
  const [locationFilter, setLocationFilter] = useState('All Cities');
  const [sortBy, setSortBy] = useState('rating');

  const category = CATEGORIES.find(c => c.slug === slug);
  const categoryTitle = category?.title || slug.replace(/-/g, ' ');
  const categoryIcon = category?.icon || '📂';

  let workers = getWorkersByCategory(slug);

  if (locationFilter !== 'All Cities') {
    workers = workers.filter(w => w.location === locationFilter);
  }

  if (sortBy === 'rating') {
    workers = [...workers].sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'price-low') {
    workers = [...workers].sort((a, b) => parseInt(a.price) - parseInt(b.price));
  } else if (sortBy === 'price-high') {
    workers = [...workers].sort((a, b) => parseInt(b.price) - parseInt(a.price));
  }

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.header}>
            <div>
              <div className={styles.titleRow}>
                <span className={styles.icon}>{categoryIcon}</span>
                <h1 className={styles.title}>{categoryTitle}</h1>
              </div>
              <p className={styles.count}>{workers.length} worker{workers.length !== 1 ? 's' : ''} available</p>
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

          {workers.length > 0 ? (
            <div className={styles.grid}>
              {workers.filter(w => w && w.id).map(w => (
                <WorkerCard key={w.id} {...w} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>{categoryIcon}</span>
              <h2>No {categoryTitle} workers yet</h2>
              <p>Be the first to register as a {categoryTitle} on NearWork!</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
