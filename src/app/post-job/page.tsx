'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar/Navbar';
import { useApp } from '@/context/AppContext';
import { CATEGORIES, LOCATIONS } from '@/data/workers';
import styles from './page.module.css';

export default function PostJobPage() {
  const router = useRouter();
  const { addJob, appUser, loginWithGoogle } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    budget: '',
    city: '',
    category: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Job title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.budget.trim()) errs.budget = 'Budget is required';
    if (!form.city) errs.city = 'Select a city';
    if (!form.category) errs.category = 'Select a category';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (!appUser) {
      await loginWithGoogle();
      return;
    }

    setSubmitting(true);

    try {
      await addJob({
        title: form.title.trim(),
        description: form.description.trim(),
        budget: form.budget.trim(),
        city: form.city,
        category: form.category,
        postedBy: appUser.name,
        postedAt: 'Just now',
      });

      setSubmitted(true);
      setTimeout(() => router.push('/jobs'), 2000);
    } catch (err) {
      console.error('Post job failed:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <>
        <Navbar />
        <main className={styles.page}>
          <div className="container">
            <div className={styles.success}>
              <span className={styles.successIcon}>✅</span>
              <h1>Job Posted Successfully!</h1>
              <p>Workers will be able to see your requirement now. Redirecting...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.formContainer}>
            <div className={styles.formHeader}>
              <h1>Post Your <span className={styles.accent}>Work</span></h1>
              <p>Describe what you need and let workers reach out to you.</p>
              {!appUser && (
                <div className={styles.loginHint}>
                  <p>⚠️ Sign in to post a job requirement.</p>
                  <button onClick={loginWithGoogle} className={styles.googleBtn}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Sign in with Google
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label>Job Title *</label>
                <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Need Video Editor for YouTube Channel" />
                {errors.title && <span className={styles.error}>{errors.title}</span>}
              </div>

              <div className={styles.field}>
                <label>Category *</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  <option value="">Select a category</option>
                  {CATEGORIES.map(c => (
                    <option key={c.slug} value={c.slug}>{c.icon} {c.title}</option>
                  ))}
                </select>
                {errors.category && <span className={styles.error}>{errors.category}</span>}
              </div>

              <div className={styles.field}>
                <label>Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe what you need in detail — requirements, timeline, etc." rows={5} />
                {errors.description && <span className={styles.error}>{errors.description}</span>}
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label>Budget *</label>
                  <input name="budget" value={form.budget} onChange={handleChange} placeholder="e.g. ₹2,000/video or ₹5,000 - ₹8,000" />
                  {errors.budget && <span className={styles.error}>{errors.budget}</span>}
                </div>

                <div className={styles.field}>
                  <label>City *</label>
                  <select name="city" value={form.city} onChange={handleChange}>
                    <option value="">Select city</option>
                    {LOCATIONS.filter(l => l !== 'All Cities').map(l => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                  {errors.city && <span className={styles.error}>{errors.city}</span>}
                </div>
              </div>

              <button type="submit" className={styles.submitBtn} disabled={submitting}>
                {submitting ? '⏳ Posting...' : !appUser ? '🔐 Sign in & Post' : '📋 Post This Job'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
