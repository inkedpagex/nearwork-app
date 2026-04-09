'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar/Navbar';
import { useApp } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import { Worker, Job } from '@/data/workers';
import styles from './page.module.css';

export default function AdminPage() {
  const { appUser, workers, jobs, bookings, deleteWorker, deleteJob, updateWorker, seedDatabase } = useApp();
  const router = useRouter();
  
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [editForm, setEditForm] = useState({ name: '', price: '', skill: '' });

  useEffect(() => {
    if (appUser && appUser.role !== 'admin') {
      router.push('/');
    }
  }, [appUser, router]);

  const handleRemoveWorker = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove worker "${name}"? This action cannot be undone.`)) {
      await deleteWorker(id);
    }
  };

  const handleRemoveJob = async (id: string, title: string) => {
    if (confirm(`Delete job post "${title}"?`)) {
      await deleteJob(id);
    }
  };

  const openEdit = (worker: Worker) => {
    setEditingWorker(worker);
    setEditForm({ name: worker.name, price: worker.price, skill: worker.skill });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorker) return;
    
    await updateWorker(editingWorker.id, {
      name: editForm.name,
      price: editForm.price,
      skill: editForm.skill,
    });
    
    setEditingWorker(null);
  };

  if (!appUser || appUser.role !== 'admin') {
    return null;
  }

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.header}>
            <div>
               <h1>👑 Admin <span className={styles.accent}>Dashboard</span></h1>
               <p>Welcome, {appUser.name}. Manage all workers and job requirements here.</p>
            </div>
            <button className={styles.seedBtn} onClick={seedDatabase}>🌱 Seed Database</button>
          </div>

          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Total Workers</span>
              <span className={styles.statValue}>{workers.length}</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Total Jobs</span>
              <span className={styles.statValue}>{jobs.length}</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Live Users</span>
              <span className={styles.statValue}>🟢 Online</span>
            </div>
          </div>

          <section className={styles.section}>
            <h2>Manage Records</h2>
            <div className={styles.tableCard}>
              <div className={styles.tableHeader}>
                <span>Type</span>
                <span>Name / Title</span>
                <span>Price</span>
                <span>Actions</span>
              </div>
              <div className={styles.tableBody}>
                {workers.map(w => (
                  <div key={w.id} className={styles.tableRow}>
                    <span className={styles.badgeWorker}>Worker</span>
                    <span className={styles.mainInfo}>
                      <strong>{w.name}</strong>
                      <span className={styles.subInfo}>{w.skill}</span>
                    </span>
                    <span className={w.available ? styles.statusActive : styles.statusInactive}>
                      {w.available ? '● Active' : '○ Hidden'}
                    </span>
                    <div className={styles.actions}>
                      <button 
                        className={styles.toggleBtn} 
                        onClick={() => updateWorker(w.id, { available: !w.available })}
                      >
                        {w.available ? 'Deactivate' : 'Activate'}
                      </button>
                      <button className={styles.editBtn} onClick={() => openEdit(w)}>Edit</button>
                      <button className={styles.deleteBtn} onClick={() => handleRemoveWorker(w.id, w.name)}>Remove</button>
                    </div>
                  </div>
                ))}
                {jobs.map(j => (
                  <div key={j.id} className={styles.tableRow}>
                    <span className={styles.badgeJob}>Job</span>
                    <span className={styles.mainInfo}>
                      <strong>{j.title}</strong>
                      <span className={styles.subInfo}>{j.city}</span>
                    </span>
                    <span>{j.budget}</span>
                    <div className={styles.actions}>
                       <button className={styles.editBtn} onClick={() => router.push('/jobs')}>View</button>
                       <button className={styles.deleteBtn} onClick={() => handleRemoveJob(j.id, j.title)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Bookings Overview */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>📬 Platform Inquiries ({bookings.length})</h2>
            </div>
            <div className={styles.bookingTable}>
              <div className={styles.tableHeader}>
                <span>Client</span>
                <span>To Worker</span>
                <span>Message</span>
                <span>Date</span>
              </div>
              <div className={styles.tableBody}>
                {bookings.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(b => (
                  <div key={b.id} className={styles.tableRow}>
                    <span className={styles.clientCell}>👤 {b.clientName}</span>
                    <span className={styles.workerCell}>🛠️ {b.workerName}</span>
                    <span className={styles.msgCell}>&ldquo;{b.message}&rdquo;</span>
                    <span className={styles.dateCell}>{new Date(b.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Edit Modal */}
      {editingWorker && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2>Edit Worker Details</h2>
              <button onClick={() => setEditingWorker(null)} className={styles.closeBtn}>✕</button>
            </div>
            <form onSubmit={handleUpdate} className={styles.form}>
              <div className={styles.field}>
                <label>Full Name</label>
                <input 
                  type="text" 
                  value={editForm.name} 
                  onChange={e => setEditForm({...editForm, name: e.target.value})}
                  required 
                />
              </div>
              <div className={styles.field}>
                <label>Main Category (Skill)</label>
                <input 
                  type="text" 
                  value={editForm.skill} 
                  onChange={e => setEditForm({...editForm, skill: e.target.value})}
                  required 
                />
              </div>
              <div className={styles.field}>
                <label>Price (₹)</label>
                <input 
                  type="text" 
                  value={editForm.price} 
                  onChange={e => setEditForm({...editForm, price: e.target.value})}
                  required 
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setEditingWorker(null)} className={styles.cancelBtn}>Cancel</button>
                <button type="submit" className={styles.saveBtn}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
