'use client';

import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar/Navbar';
import Hero from '@/components/Hero/Hero';
import CategoryCard from '@/components/CategoryCard/CategoryCard';
import WorkerCard from '@/components/WorkerCard/WorkerCard';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/workers';
import styles from './page.module.css';

export default function Home() {
  const router = useRouter();
  const { workers, jobs } = useApp();

  // Show top 4 highest-rated workers
  const topWorkers = [...workers]
    .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    .slice(0, 4);

  // Show first 8 categories
  const displayCategories = CATEGORIES.slice(0, 8);

  return (
    <>
      <Navbar />
      <main>
        <Hero />

        {/* Categories Section */}
        <section className={styles.categories}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Explore Categories</h2>
                <p className={styles.sectionSubtitle}>Find the right professional for your needs</p>
              </div>
              <button className={styles.viewAll} onClick={() => router.push('/search?q=')}>View All →</button>
            </div>

            <div className={styles.grid}>
              {displayCategories.map((cat) => (
                <CategoryCard key={cat.slug} title={cat.title} icon={cat.icon} count={cat.count} />
              ))}
            </div>
          </div>
        </section>

        {/* Top Workers Section */}
        <section className={styles.workers}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Top Workers in Mathura</h2>
                <p className={styles.sectionSubtitle}>Handpicked professionals with the best ratings</p>
              </div>
              <button className={styles.viewAll} onClick={() => router.push('/search?q=')}>Find More →</button>
            </div>

            <div className={styles.grid}>
              {topWorkers.filter(w => w && w.id).map(w => (
                <WorkerCard key={w.id} {...w} />
              ))}
            </div>
          </div>
        </section>

        {/* Trending Jobs Section */}
        {jobs.length > 0 && (
          <section className={styles.trending}>
            <div className="container">
              <div className={styles.sectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>🔥 Trending Requirements</h2>
                  <p className={styles.sectionSubtitle}>Latest job posts from customers in your city</p>
                </div>
                <button className={styles.viewAll} onClick={() => router.push('/jobs')}>All Jobs →</button>
              </div>

              <div className={styles.jobCards}>
                {jobs.slice(0, 3).map(job => (
                  <div key={job.id} className={styles.jobCard} onClick={() => router.push('/jobs')}>
                    <h3>{job.title}</h3>
                    <p className={styles.jobBudget}>💰 {job.budget}</p>
                    <p className={styles.jobCity}>📍 {job.city} · {job.postedAt}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className={styles.cta}>
          <div className="container">
            <div className={styles.ctaCard}>
              <div className={styles.ctaContent}>
                <h2>Ready to grow your business?</h2>
                <p>Join thousands of workers in Mathura and start getting more work today.</p>
                <button className="btn-accent" onClick={() => router.push('/become-worker')}>Register as a Worker</button>
              </div>
              <div className={styles.ctaImage}>
                <div className={styles.illustration}>🚀</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerGrid}>
            <div className={styles.footerInfo}>
              <h3 className={styles.footerLogo}>Near<span>Work</span></h3>
              <p>Your local marketplace for all services in Mathura. Fast, reliable, and frictionless.</p>
            </div>
            <div className={styles.footerLinks}>
              <h4>Platform</h4>
              <a href="/search?q=">All Categories</a>
              <a href="/jobs">Browse Jobs</a>
              <a href="/become-worker">Join as Worker</a>
            </div>
            <div className={styles.footerLinks}>
              <h4>Support</h4>
              <a href="/post-job">Post a Job</a>
              <a href="#">Contact Us</a>
              <a href="#">Terms of Service</a>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <p>&copy; 2026 NearWork. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
