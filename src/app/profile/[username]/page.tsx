'use client';

import { use, useState } from 'react';
import Navbar from '@/components/Navbar/Navbar';
import HireModal from '@/components/HireModal/HireModal';
import { useApp } from '@/context/AppContext';
import styles from './page.module.css';

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const { getWorkerByUsername, reviews, addReview, appUser, loginWithGoogle } = useApp();
  const [showHire, setShowHire] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const worker = getWorkerByUsername(decodeURIComponent(username));
  const workerReviews = reviews.filter(r => r.workerId === worker?.id);

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appUser) return loginWithGoogle();
    if (!comment.trim() || !worker) return;
    
    setSubmitting(true);
    await addReview({
      workerId: worker.id,
      authorName: appUser.name,
      authorPhoto: appUser.photo,
      rating,
      comment: comment.trim(),
    });
    setComment('');
    setRating(5);
    setSubmitting(false);
  };

  if (!worker) {
    return (
      <>
        <Navbar />
        <main className={styles.page}>
          <div className="container">
            <div className={styles.notFound}>
              <span>😕</span>
              <h1>Worker not found</h1>
              <p>This profile doesn&apos;t exist or may have been removed.</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  const whatsappUrl = `https://wa.me/${worker.whatsapp}?text=${encodeURIComponent(`Hi ${worker.name}, I found you on NearWork!`)}`;

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.profileGrid}>
            <div className={styles.profileCard}>
              <div className={styles.avatar}>{worker.name.charAt(0)}</div>
              <h1 className={styles.name}>{worker.name}</h1>
              <p className={styles.skill}>{worker.skill}</p>

              <div className={styles.stats}>
                <div className={styles.stat}>
                  <span className={styles.statValue}>⭐ {worker.rating}</span>
                  <span className={styles.statLabel}>Rating</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statValue}>{worker.reviews}</span>
                  <span className={styles.statLabel}>Reviews</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statValue}>₹{worker.price}</span>
                  <span className={styles.statLabel}>Starting</span>
                </div>
              </div>

              <div className={styles.meta}>
                <p>📍 {worker.location}</p>
                <p>{worker.available ? '🟢 Available Now' : '🔴 Busy'}</p>
              </div>

              <div className={styles.profileActions}>
                <button className={styles.hireBtn} onClick={() => setShowHire(true)}>🔥 Hire Now</button>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.chatBtn}>💬 WhatsApp</a>
                <a href={`tel:${worker.phone}`} className={styles.callBtn}>📞 Call</a>
              </div>
            </div>

            <div className={styles.profileDetails}>
              <section className={styles.section}>
                <h2>About</h2>
                <p>{worker.description}</p>
              </section>

              <section className={styles.section}>
                <h2>Skills</h2>
                <div className={styles.tags}>
                  {worker.skills.map(s => (
                    <span key={s} className={styles.tag}>{s}</span>
                  ))}
                </div>
              </section>

              <section className={styles.section}>
                <h2>Portfolio</h2>
                <div className={styles.portfolioGrid}>
                  {worker.portfolio && worker.portfolio.length > 0 ? (
                    worker.portfolio.map((img, i) => (
                      <div key={i} className={styles.portfolioItem}>
                        <img src={img} alt={`Work ${i + 1}`} />
                      </div>
                    ))
                  ) : (
                    <div className={styles.emptyPortfolio}>
                      <p>Worker hasn&apos;t uploaded any work samples yet.</p>
                    </div>
                  )}
                </div>
              </section>

              <section className={styles.section}>
                <h2>Reviews ({workerReviews.length})</h2>
                
                {/* Review Form */}
                <div className={styles.reviewFormCard}>
                  <h3>Write a Review</h3>
                  {appUser ? (
                    <form onSubmit={handleReview}>
                      <div className={styles.ratingSelect}>
                        {[1, 2, 3, 4, 5].map(num => (
                          <button
                            key={num}
                            type="button"
                            className={num <= rating ? styles.starActive : styles.starInactive}
                            onClick={() => setRating(num)}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                      <textarea
                        placeholder="Share your experience with this worker..."
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        className={styles.textarea}
                        rows={3}
                        required
                      />
                      <button type="submit" className={styles.submitBtn} disabled={submitting}>
                        {submitting ? 'Posting...' : 'Post Review'}
                      </button>
                    </form>
                  ) : (
                    <div className={styles.loginToReview}>
                      <p>Sign in to share your experience</p>
                      <button onClick={loginWithGoogle} className={styles.miniGoogleBtn}>Sign in with Google</button>
                    </div>
                  )}
                </div>

                <div className={styles.reviewsList}>
                  {workerReviews.length > 0 ? (
                    workerReviews.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(rev => (
                      <div key={rev.id} className={styles.review}>
                        <div className={styles.reviewHeader}>
                          <div className={styles.reviewerInfo}>
                            {rev.authorPhoto ? (
                              <img src={rev.authorPhoto} alt="" className={styles.reviewerPhoto} />
                            ) : (
                              <div className={styles.reviewerFallback}>{rev.authorName.charAt(0)}</div>
                            )}
                            <strong>{rev.authorName}</strong>
                          </div>
                          <span className={styles.reviewStars}>
                            {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                          </span>
                        </div>
                        <p>{rev.comment}</p>
                        <span className={styles.reviewDate}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))
                  ) : (
                    <p className={styles.noReviews}>No reviews yet. Be the first to review!</p>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      {showHire && (
        <HireModal
          workerId={worker.id}
          workerName={worker.name}
          whatsapp={worker.whatsapp}
          phone={worker.phone}
          onClose={() => setShowHire(false)}
        />
      )}
    </>
  );
}
