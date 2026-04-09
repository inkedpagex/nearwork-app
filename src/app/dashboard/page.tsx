'use client';

import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar/Navbar';
import { useApp } from '@/context/AppContext';
import styles from './page.module.css';

export default function DashboardPage() {
  const router = useRouter();
  const { appUser, workers, jobs, bookings, loginWithGoogle, updateWorker } = useApp();

  if (!appUser) {
    return (
      <>
        <Navbar />
        <main className={styles.page}>
          <div className="container">
            <div className={styles.authGate}>
              <span className={styles.lockIcon}>🔐</span>
              <h1>Sign in to view your Dashboard</h1>
              <p>You need to be logged in as a worker to access the dashboard.</p>
              <button onClick={loginWithGoogle} className={styles.googleBtn}>
                Sign in with Google
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  // Find worker profiles owned by this user
  const myProfiles = workers.filter(w => 
    w.name === appUser.name || w.username.includes(appUser.name.toLowerCase().replace(/\s+/g, '-'))
  );
  
  // Find jobs relevant to this worker's categories
  const myCategories = new Set(myProfiles.map(w => w.category));
  const relevantJobs = jobs.filter(j => myCategories.has(j.category));

  // Stats
  const totalViews = myProfiles.reduce((sum, w) => sum + w.reviews * 10, 0);
  const avgRating = myProfiles.length > 0
    ? (myProfiles.reduce((sum, w) => sum + w.rating, 0) / myProfiles.length).toFixed(1)
    : '0';

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.header}>
            <div className={styles.greeting}>
              {appUser.photo ? (
                <img src={appUser.photo} alt="" className={styles.avatar} referrerPolicy="no-referrer" />
              ) : (
                <div className={styles.avatarFallback}>{appUser.name.charAt(0)}</div>
              )}
              <div>
                <h1>Welcome back, <span className={styles.accent}>{appUser.name.split(' ')[0]}</span>!</h1>
                <p className={styles.role}>
                  {appUser.role === 'vendor' ? '🛠 Worker Account' : '👤 User Account'}
                </p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>📋</span>
              <div className={styles.statValue}>{myProfiles.length}</div>
              <div className={styles.statLabel}>Active Profiles</div>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>⭐</span>
              <div className={styles.statValue}>{avgRating}</div>
              <div className={styles.statLabel}>Avg Rating</div>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>👁️</span>
              <div className={styles.statValue}>{totalViews}+</div>
              <div className={styles.statLabel}>Profile Views</div>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>💼</span>
              <div className={styles.statValue}>{relevantJobs.length}</div>
              <div className={styles.statLabel}>Matching Jobs</div>
            </div>
          </div>

          {/* My Profiles */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>My Worker Profiles</h2>
              <button onClick={() => router.push('/become-worker')} className={styles.addBtn}>+ Add Profile</button>
            </div>

            {myProfiles.length > 0 ? (
              <div className={styles.profileList}>
                {myProfiles.map(w => (
                  <div key={w.id} className={styles.profileRow}>
                    <div className={styles.profileInfo} onClick={() => router.push(`/profile/${w.username}`)}>
                      <div className={styles.profileAvatar}>{w.name.charAt(0)}</div>
                      <div>
                        <h3>{w.skill}</h3>
                        <p>📍 {w.location} · ₹{w.price} · ⭐ {w.rating}</p>
                      </div>
                    </div>
                    <button 
                      className={`${styles.statusBadge} ${w.available ? styles.statusActive : styles.statusInactive}`}
                      onClick={() => updateWorker(w.id, { available: !w.available })}
                    >
                      {w.available ? '🟢 Active' : '🔴 Inactive'}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>You haven&apos;t created a worker profile yet.</p>
                <button onClick={() => router.push('/become-worker')} className={styles.ctaBtn}>Create Your First Profile</button>
              </div>
            )}
          </section>

          {/* Recent Requests */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>🔔 Recent Inquiries</h2>
            </div>

            {bookings.filter(b => myProfiles.some(w => w.id === b.workerId)).length > 0 ? (
              <div className={styles.bookingList}>
                {bookings.filter(b => myProfiles.some(w => w.id === b.workerId)).map(b => (
                  <div key={b.id} className={styles.bookingCard}>
                    <div className={styles.bookingMeta}>
                      <span className={styles.clientName}>👤 {b.clientName}</span>
                      <span className={styles.bookingDate}>{new Date(b.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className={styles.bookingMsg}>&ldquo;{b.message}&rdquo;</p>
                    <div className={styles.bookingActions}>
                      <span className={styles.bookingStatus}>{b.status.toUpperCase()}</span>
                      <button className={styles.replyBtn} onClick={() => window.open(`https://wa.me/?text=Hi, replying to your request on NearWork: ${b.message}`)}>Reply</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>No new inquiries yet. Your requests will appear here!</p>
              </div>
            )}
          </section>

          {/* Matching Jobs */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>🔥 Jobs Matching Your Skills</h2>
              <button onClick={() => router.push('/jobs')} className={styles.viewAllBtn}>View All →</button>
            </div>

            {relevantJobs.length > 0 ? (
              <div className={styles.jobList}>
                {relevantJobs.map(j => (
                  <div key={j.id} className={styles.jobRow}>
                    <div>
                      <h3>{j.title}</h3>
                      <p>💰 {j.budget} · 📍 {j.city} · {j.postedAt}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>No matching jobs yet. Check back later!</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
