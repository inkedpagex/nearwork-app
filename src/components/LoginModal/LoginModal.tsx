'use client';

import { useState } from 'react';
import styles from './LoginModal.module.css';
import { useApp } from '@/context/AppContext';

interface LoginModalProps {
  onClose: () => void;
}

export default function LoginModal({ onClose }: LoginModalProps) {
  const { login } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (!name.trim() || !email.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    login({ name: name.trim(), email: email.trim() });
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>

        <div className={styles.header}>
          <h2>Welcome to <span className={styles.accent}>NearWork</span></h2>
          <p>Sign in to access all features</p>
        </div>

        <div className={styles.form}>
          <div className={styles.field}>
            <label>Your Name</label>
            <input
              type="text"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
            />
          </div>

          <div className={styles.field}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="e.g. rahul@gmail.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button onClick={handleLogin} className={styles.loginBtn}>
            Continue →
          </button>

          <p className={styles.hint}>
            🔒 No password needed. Just sign in and go!
          </p>
        </div>
      </div>
    </div>
  );
}
