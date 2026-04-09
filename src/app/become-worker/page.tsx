'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar/Navbar';
import { useApp } from '@/context/AppContext';
import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { CATEGORIES, LOCATIONS } from '@/data/workers';
import styles from './page.module.css';

export default function BecomeWorkerPage() {
  const router = useRouter();
  const { addWorker, appUser, loginWithGoogle, updateUserRole, updateUserProfile } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    skill: '',
    skills: [] as string[],
    description: '',
    price: '',
    city: '',
    whatsapp: '',
    phone: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [portfolioFiles, setPortfolioFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  // Pre-fill name from logged-in user
  useState(() => {
    if (appUser?.name && !form.name) {
      setForm(prev => ({ ...prev, name: appUser.name }));
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const toggleSkillTag = (skill: string) => {
    setForm(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setPortfolioFiles(prev => [...prev, ...files]);
      
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removePreview = (index: number) => {
    setPortfolioFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.skill) errs.skill = 'Select your main category';
    if (!form.description.trim()) errs.description = 'Tell us about yourself';
    if (!form.price.trim()) errs.price = 'Enter your starting price';
    if (!form.city) errs.city = 'Select your city';
    if (!form.whatsapp.trim()) errs.whatsapp = 'WhatsApp is required';
    if (!form.phone.trim()) errs.phone = 'Phone number is required';
    
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      alert(`Please fill all required fields: ${Object.values(errs).join(', ')}`);
    }
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Require login
    if (!appUser) {
      alert('Please sign in to continue');
      return;
    }

    setSubmitting(true);
    setStatusMsg('Preparing...');

    try {
      const username = form.name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now().toString().slice(-4);
      const category = CATEGORIES.find(c => c.title === form.skill);
      const whatsappNum = '91' + form.whatsapp.replace(/\D/g, '');
      const phoneNum = '+91' + form.phone.replace(/\D/g, '');

      // 1. Upload Portfolio Images
      setStatusMsg(`Uploading photos (0/${portfolioFiles.length})...`);
      const portfolioUrls: string[] = [];
      for (let i = 0; i < portfolioFiles.length; i++) {
        const file = portfolioFiles[i];
        try {
          const fileRef = ref(storage, `portfolios/${appUser.uid}/${Date.now()}-${file.name}`);
          const snapshot = await uploadBytes(fileRef, file);
          const url = await getDownloadURL(snapshot.ref);
          portfolioUrls.push(url);
          setStatusMsg(`Uploading photos (${i + 1}/${portfolioFiles.length})...`);
        } catch (uploadErr) {
          console.error(`Failed to upload image ${file.name}:`, uploadErr);
          // Continue with other images or throw? Let's throw for now to be safe.
          throw new Error(`Failed to upload image: ${file.name}`);
        }
      }

      // 2. Save worker profile
      setStatusMsg('Saving your profile...');
      await addWorker({
        id: appUser.uid + '-' + Date.now(),
        name: form.name.trim(),
        username,
        skill: form.skill,
        skills: form.skills.length > 0 ? form.skills : [form.skill],
        category: category?.slug || form.skill.toLowerCase().replace(/\s+/g, '-'),
        description: form.description.trim(),
        price: form.price.trim(),
        rating: 5.0,
        reviews: 0,
        location: form.city,
        whatsapp: whatsappNum,
        phone: phoneNum,
        available: true,
        portfolio: portfolioUrls,
      });

      // 3. Update User Data
      setStatusMsg('Finalizing...');
      await updateUserRole('vendor');
      await updateUserProfile({
        phone: phoneNum,
        whatsapp: whatsappNum,
        city: form.city,
      });

      console.log('Registration successful!');
      setSubmitted(true);
      setTimeout(() => router.push(`/profile/${username}`), 2000);
    } catch (err: any) {
      console.error('Registration failed:', err);
      alert(`Registration failed: ${err.message || 'Unknown error'}. Please check your connection and try again.`);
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
              <span className={styles.successIcon}>🎉</span>
              <h1>You&apos;re registered as a Worker!</h1>
              <p>Your NearWork profile is live. Customers can now find and hire you. Redirecting...</p>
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
              <h1>Join as a <span className={styles.accent}>Worker</span></h1>
              <p>Register your skills and start getting hired by customers in your city.</p>
              {!appUser && (
                <div className={styles.loginHint}>
                  <p>⚠️ You need to sign in first before registering.</p>
                  <button onClick={loginWithGoogle} className={styles.googleBtn}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Sign in with Google to continue
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label>Full Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Rahul Sharma" />
                {errors.name && <span className={styles.error}>{errors.name}</span>}
              </div>

              <div className={styles.field}>
                <label>Main Category *</label>
                <select name="skill" value={form.skill} onChange={handleChange}>
                  <option value="">Select your main service</option>
                  {CATEGORIES.map(c => (
                    <option key={c.slug} value={c.title}>{c.icon} {c.title}</option>
                  ))}
                </select>
                {errors.skill && <span className={styles.error}>{errors.skill}</span>}
              </div>

              <div className={styles.field}>
                <label>Specific Skills (click to add)</label>
                <div className={styles.skillPicker}>
                  {['Wiring Repair', 'Pipe Leakage', 'Reels Editing', 'YouTube Editing', 'Logo Design',
                    'Portfolio Website', 'School Subjects', 'PPT Making', 'Coding Assignment',
                    'Food Delivery', 'Wedding Photography', 'Bridal Makeup', 'Instagram Growth',
                    'AC Repair', 'Mobile Repair', 'Home Cleaning'].map(s => (
                    <button
                      type="button"
                      key={s}
                      className={`${styles.skillTag} ${form.skills.includes(s) ? styles.skillTagActive : ''}`}
                      onClick={() => toggleSkillTag(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.field}>
                <label>About You / Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} placeholder="Tell customers about your experience, skills, and why they should hire you..." rows={4} />
                {errors.description && <span className={styles.error}>{errors.description}</span>}
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label>Starting Price (₹) *</label>
                  <input name="price" value={form.price} onChange={handleChange} placeholder="e.g. 199" type="number" />
                  {errors.price && <span className={styles.error}>{errors.price}</span>}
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

              {!appUser && (
                <div className={styles.loginCard}>
                  <p>You must be signed in to register</p>
                  <button type="button" onClick={loginWithGoogle} className={styles.googleBtn}>
                    Sign in with Google
                  </button>
                </div>
              )}

              <div className={styles.row}>
                <div className={styles.field}>
                  <label>WhatsApp Number *</label>
                  <input name="whatsapp" value={form.whatsapp} onChange={handleChange} placeholder="e.g. 9876543210" />
                  {errors.whatsapp && <span className={styles.error}>{errors.whatsapp}</span>}
                </div>

                <div className={styles.field}>
                  <label>Phone Number *</label>
                  <input name="phone" value={form.phone} onChange={handleChange} placeholder="e.g. 9876543210" />
                  {errors.phone && <span className={styles.error}>{errors.phone}</span>}
                </div>
              </div>

              <div className={styles.field}>
                <label>Showcase Your Work (Portfolio Photos)</label>
                <div className={styles.uploadArea}>
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    onChange={handleFileChange} 
                    id="portfolio-upload"
                    className={styles.fileInput}
                  />
                  <label htmlFor="portfolio-upload" className={styles.uploadLabel}>
                    <span>📷</span>
                    <p>Click to upload your work photos (Reels, Nails, Painting etc)</p>
                  </label>
                </div>
                
                {previews.length > 0 && (
                  <div className={styles.previewGrid}>
                    {previews.map((preview, i) => (
                      <div key={i} className={styles.previewItem}>
                        <img src={preview} alt="preview" />
                        <button type="button" onClick={() => removePreview(i)} className={styles.removeBtn}>✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button type="submit" className={styles.submitBtn} disabled={submitting}>
                {submitting ? `⏳ ${statusMsg}` : !appUser ? '🔐 Sign in & Register' : '🚀 Register as Worker'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
