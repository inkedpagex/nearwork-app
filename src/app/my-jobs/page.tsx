'use client';

import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar/Navbar';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/workers';
import styles from './page.module.css';

export default function MyJobsPage() {
  const router = useRouter();
  const { appUser, jobs, loginWithGoogle } = useApp();

  if (!appUser) {
    return (
      <>
        <Navbar />
        <main className={styles.page}>
          <div className="container">
            <div className={styles.authGate}>
              <span className={styles.lockIcon}>🔐</span>
              <h1>Sign in to view your posts</h1>
              <button onClick={loginWithGoogle} className={styles.googleBtn}>Sign in with Google</button>
            </div>
          </div>
        </main>
      </>
    );
  }

  const myJobs = jobs.filter(j => j.postedBy === appUser.name);

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.header}>
            <div>
              <h1>My <span className={styles.accent}>Posts</span></h1>
              <p className={styles.subtitle}>{myJobs.length} job{myJobs.length !== 1 ? 's' : ''} posted by you</p>
            </div>
            <button onClick={() => router.push('/post-job')} className={styles.postBtn}>+ Post New Job</button>
          </div>

          {myJobs.length > 0 ? (
            <div className={styles.jobList}>
              {myJobs.map(job => {
                const cat = CATEGORIES.find(c => c.slug === job.category);
                return (
                  <div key={job.id} className={styles.jobCard}>
                    <div className={styles.jobHeader}>
                      <span className={styles.jobIcon}>{cat?.icon || '📋'}</span>
                      <div>
                        <h2 className={styles.jobTitle}>{job.title}</h2>
                        <p className={styles.jobMeta}>{job.postedAt} · 📍 {job.city}</p>
                      </div>
                    </div>
                    <p className={styles.jobDesc}>{job.description}</p>
                    <div className={styles.jobFooter}>
                      <span className={styles.budget}>💰 {job.budget}</span>
                      <span className={styles.category}>{cat?.title || job.category}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <span>📋</span>
              <h2>No posts yet</h2>
              <p>Post your first job requirement and let workers come to you!</p>
              <button onClick={() => router.push('/post-job')} className={styles.ctaBtn}>Post Your First Job</button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
