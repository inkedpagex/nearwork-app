'use client';

import Navbar from '@/components/Navbar/Navbar';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/workers';
import Link from 'next/link';
import styles from './page.module.css';

export default function JobsPage() {
  const { jobs } = useApp();

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Browse <span className={styles.accent}>Jobs</span></h1>
              <p className={styles.subtitle}>{jobs.length} active requirements from customers</p>
            </div>
            <Link href="/post-job" className={styles.postBtn}>+ Post a Job</Link>
          </div>

          <div className={styles.jobList}>
            {jobs.map(job => {
              const cat = CATEGORIES.find(c => c.slug === job.category);
              return (
                <div key={job.id} className={styles.jobCard}>
                  <div className={styles.jobHeader}>
                    <span className={styles.jobIcon}>{cat?.icon || '📋'}</span>
                    <div>
                      <h2 className={styles.jobTitle}>{job.title}</h2>
                      <p className={styles.jobMeta}>
                        Posted by {job.postedBy} · {job.postedAt} · 📍 {job.city}
                      </p>
                    </div>
                  </div>
                  <p className={styles.jobDesc}>{job.description}</p>
                  <div className={styles.jobFooter}>
                    <div className={styles.jobMetaInfo}>
                      <span className={styles.budget}>💰 {job.budget}</span>
                      <span className={styles.categoryBadge}>{cat?.title || job.category}</span>
                    </div>
                    {job.whatsapp && (
                      <a 
                        href={`https://wa.me/${job.whatsapp}?text=${encodeURIComponent(`Hi, I'm interested in your requirement: "${job.title}" I found on NearWork.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.applyBtn}
                      >
                        🚀 Apply Now
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
