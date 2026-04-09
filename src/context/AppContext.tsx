'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, googleProvider, db } from '@/lib/firebase';
import { Worker, Job, SEED_WORKERS, SEED_JOBS } from '@/data/workers';

// ─── Types ─────────────────────────────────────────────
export type UserRole = 'user' | 'vendor' | 'admin';

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  photo: string;
  role: UserRole;
  phone?: string;
  whatsapp?: string;
  city?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  workerId: string;
  authorName: string;
  authorPhoto?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  clientId: string;
  clientName: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

interface AppContextType {
  // Auth
  firebaseUser: FirebaseUser | null;
  appUser: AppUser | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserRole: (role: UserRole) => Promise<void>;
  updateUserProfile: (data: Partial<AppUser>) => Promise<void>;
  login: (data: { name: string, email: string, photo?: string }) => void;

  // Workers
  workers: Worker[];
  addWorker: (worker: Worker) => Promise<void>;
  updateWorker: (id: string, data: Partial<Worker>) => Promise<void>;
  deleteWorker: (id: string) => Promise<void>;
  getWorkersByCategory: (category: string) => Worker[];
  getWorkerByUsername: (username: string) => Worker | undefined;
  searchWorkers: (query: string) => Worker[];

  // Jobs
  jobs: Job[];
  addJob: (job: Omit<Job, 'id'>) => Promise<void>;
  updateJob: (id: string, data: Partial<Job>) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
  
  // Bookings
  bookings: Booking[];
  addBooking: (data: Omit<Booking, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  
  // Reviews
  reviews: Review[];
  addReview: (data: Omit<Review, 'id' | 'createdAt'>) => Promise<void>;
  
  // Seeding
  seedDatabase: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// ─── Provider ──────────────────────────────────────────
export function AppProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState<Worker[]>(SEED_WORKERS);
  const [jobs, setJobs] = useState<Job[]>(SEED_JOBS);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [firestoreReady, setFirestoreReady] = useState(false);

  // ── Check if Firebase is configured ──────────────────
  const isFirebaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'YOUR_API_KEY_HERE'
  );

  // ── Listen to Firebase Auth state ────────────────────
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      // Fallback: load from localStorage
      try {
        const stored = localStorage.getItem('nearwork_user');
        if (stored) setAppUser(JSON.parse(stored));
      } catch { /* ignore */ }
      return;
    }

    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // Load or create user doc in Firestore
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const data = snap.data() as AppUser;
          // Forced Admin Check
          if (user.email === 'chirag2006chak@gmail.com' && data.role !== 'admin') {
            const updated = { ...data, role: 'admin' as UserRole };
            await setDoc(userRef, updated, { merge: true });
            setAppUser(updated);
          } else {
            setAppUser(data);
          }
        } else {
          // First login — create user doc
          const newUser: AppUser = {
            uid: user.uid,
            name: user.displayName || 'User',
            email: user.email || '',
            photo: user.photoURL || '',
            role: user.email === 'chirag2006chak@gmail.com' ? 'admin' : 'user',
            createdAt: new Date().toISOString(),
          };
          await setDoc(userRef, newUser);
          setAppUser(newUser);
        }
      } else {
        setAppUser(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [isFirebaseConfigured]);

  // ── Listen to workers collection in Firestore ────────
  useEffect(() => {
    if (!isFirebaseConfigured) {
      // Fallback: localStorage
      try {
        const stored = localStorage.getItem('nearwork_workers');
        if (stored) {
          const parsed = JSON.parse(stored);
          const seedIds = new Set(SEED_WORKERS.map(w => w.id));
          const userAdded = parsed.filter((w: Worker) => !seedIds.has(w.id));
          setWorkers([...SEED_WORKERS, ...userAdded]);
        }
      } catch { /* ignore */ }
      return;
    }

    const unsub = onSnapshot(collection(db, 'workers'), 
      (snapshot) => {
        const firestoreWorkers: Worker[] = snapshot.docs.map(d => ({
          ...d.data(),
          id: d.id,
        } as Worker));

        // Merge: seed workers + firestore workers (firestore overrides seed by id)
        const firestoreIds = new Set(firestoreWorkers.map(w => w.id));
        const seedOnly = SEED_WORKERS.filter(w => !firestoreIds.has(w.id));
        setWorkers([...firestoreWorkers, ...seedOnly]);
        setFirestoreReady(true);
      },
      (error) => {
        console.error("Firestore Workers listener failed:", error);
        setFirestoreReady(true); // Don't block UI if listener fails
      }
    );

    return () => unsub();
  }, [isFirebaseConfigured]);

  // ── Listen to jobs collection in Firestore ───────────
  useEffect(() => {
    if (!isFirebaseConfigured) {
      try {
        const stored = localStorage.getItem('nearwork_jobs');
        if (stored) {
          const parsed = JSON.parse(stored);
          const seedIds = new Set(SEED_JOBS.map(j => j.id));
          const userAdded = parsed.filter((j: Job) => !seedIds.has(j.id));
          setJobs([...SEED_JOBS, ...userAdded]);
        }
      } catch { /* ignore */ }
      return;
    }

    const unsub = onSnapshot(collection(db, 'jobs'), 
      (snapshot) => {
        const firestoreJobs: Job[] = snapshot.docs.map(d => ({
          ...d.data(),
          id: d.id,
        } as Job));

        const firestoreIds = new Set(firestoreJobs.map(j => j.id));
        const seedOnly = SEED_JOBS.filter(j => !firestoreIds.has(j.id));
        setJobs([...firestoreJobs, ...seedOnly]);
      },
      (error) => {
        console.error("Firestore Jobs listener failed:", error);
      }
    );

    return () => unsub();
  }, [isFirebaseConfigured]);

  // ── Listen to bookings collection in Firestore ───────
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = onSnapshot(collection(db, 'bookings'), 
      (snap) => {
        setBookings(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking)));
      },
      (error) => {
        console.error("Firestore Bookings listener failed:", error);
      }
    );
    return () => unsub();
  }, [isFirebaseConfigured]);

  // ── Listen to reviews collection in Firestore ────────
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = onSnapshot(collection(db, 'reviews'), 
      (snap) => {
        setReviews(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
      },
      (error) => {
        console.error("Firestore Reviews listener failed:", error);
      }
    );
    return () => unsub();
  }, [isFirebaseConfigured]);

  // ── Persist to localStorage as fallback ──────────────
  useEffect(() => {
    if (!isFirebaseConfigured) {
      localStorage.setItem('nearwork_workers', JSON.stringify(workers));
    }
  }, [workers, isFirebaseConfigured]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      localStorage.setItem('nearwork_jobs', JSON.stringify(jobs));
    }
  }, [jobs, isFirebaseConfigured]);

  // ─── Auth Actions ────────────────────────────────────
  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured) {
      // Fallback: simple prompt login
      const name = prompt('Enter your name:');
      const email = prompt('Enter your email:');
      if (name && email) {
        const fallbackUser: AppUser = {
          uid: Date.now().toString(),
          name,
          email,
          photo: '',
          role: 'user',
          createdAt: new Date().toISOString(),
        };
        setAppUser(fallbackUser);
        localStorage.setItem('nearwork_user', JSON.stringify(fallbackUser));
      }
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      console.error('Login failed:', err);
    }
  };

  const logout = async () => {
    if (!isFirebaseConfigured) {
      setAppUser(null);
      localStorage.removeItem('nearwork_user');
      return;
    }

    try {
      await signOut(auth);
      setAppUser(null);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const updateUserRole = async (role: UserRole) => {
    if (!appUser) return;
    const updated = { ...appUser, role };
    setAppUser(updated);

    if (isFirebaseConfigured) {
      await setDoc(doc(db, 'users', appUser.uid), updated, { merge: true });
    } else {
      localStorage.setItem('nearwork_user', JSON.stringify(updated));
    }
  };

  const updateUserProfile = async (data: Partial<AppUser>) => {
    if (!appUser) return;
    const updated = { ...appUser, ...data };
    setAppUser(updated);

    if (isFirebaseConfigured) {
      await setDoc(doc(db, 'users', appUser.uid), updated, { merge: true });
    } else {
      localStorage.setItem('nearwork_user', JSON.stringify(updated));
    }
  };

  const login = (data: { name: string, email: string, photo?: string }) => {
    const newUser: AppUser = {
      uid: 'man-' + Date.now(),
      name: data.name,
      email: data.email,
      photo: data.photo || '',
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    setAppUser(newUser);
    if (!isFirebaseConfigured) {
      localStorage.setItem('nearwork_user', JSON.stringify(newUser));
    }
  };

  // ─── Worker Actions ──────────────────────────────────
  const addWorker = async (worker: Worker) => {
    if (isFirebaseConfigured) {
      const workerRef = doc(db, 'workers', worker.id);
      await setDoc(workerRef, {
        ...worker,
        createdAt: serverTimestamp(),
        ownerUid: appUser?.uid || '',
      });
    } else {
      setWorkers(prev => [worker, ...prev]);
    }
  };

  const updateWorker = async (id: string, data: Partial<Worker>) => {
    if (isFirebaseConfigured) {
      await setDoc(doc(db, 'workers', id), data, { merge: true });
    } else {
      setWorkers(prev => prev.map(w => w.id === id ? { ...w, ...data } : w));
    }
  };

  const deleteWorker = async (id: string) => {
    if (isFirebaseConfigured) {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'workers', id));
    } else {
      setWorkers(prev => prev.filter(w => w.id !== id));
    }
  };

  const getWorkersByCategory = useCallback((category: string) => {
    return workers.filter(w => w.category === category && w.available !== false);
  }, [workers]);

  const getWorkerByUsername = useCallback((username: string) => {
    return workers.find(w => w.username === username);
  }, [workers]);

  const searchWorkers = useCallback((query: string) => {
    const q = query.toLowerCase().trim();
    if (!q) return workers.filter(w => w.available !== false);
    return workers.filter(w => 
      w.available !== false && (
        w.name.toLowerCase().includes(q) ||
        w.skill.toLowerCase().includes(q) ||
        w.skills.some(s => s.toLowerCase().includes(q)) ||
        w.category.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.location.toLowerCase().includes(q)
      )
    );
  }, [workers]);

  // ─── Job Actions ─────────────────────────────────────
  const addJob = async (job: Omit<Job, 'id'>) => {
    if (isFirebaseConfigured) {
      await addDoc(collection(db, 'jobs'), {
        ...job,
        postedByUid: appUser?.uid || '',
        createdAt: serverTimestamp(),
      });
    } else {
      const newJob: Job = { ...job, id: Date.now().toString() };
      setJobs(prev => [newJob, ...prev]);
    }
  };

  const updateJob = async (id: string, data: Partial<Job>) => {
    if (isFirebaseConfigured) {
      await setDoc(doc(db, 'jobs', id), data, { merge: true });
    } else {
      setJobs(prev => prev.map(j => j.id === id ? { ...j, ...data } : j));
    }
  };

  const deleteJob = async (id: string) => {
    if (isFirebaseConfigured) {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'jobs', id));
    } else {
      setJobs(prev => prev.filter(j => j.id !== id));
    }
  };

  // ─── Booking Actions ─────────────────────────────────
  const addBooking = async (data: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
    if (isFirebaseConfigured) {
      await addDoc(collection(db, 'bookings'), {
        ...data,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    } else {
      const newBooking: Booking = {
        ...data,
        id: Date.now().toString(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setBookings(prev => [newBooking, ...prev]);
    }
  };

  const addReview = async (data: Omit<Review, 'id' | 'createdAt'>) => {
    if (isFirebaseConfigured) {
      await addDoc(collection(db, 'reviews'), {
        ...data,
        createdAt: new Date().toISOString(),
      });
      
      // Update worker average rating (local update for UX)
      const workerReviews = [...reviews, data].filter(r => r.workerId === data.workerId);
      const newAvg = workerReviews.reduce((s, r) => s + r.rating, 0) / workerReviews.length;
      await updateWorker(data.workerId, { 
        rating: Number(newAvg.toFixed(1)),
        reviews: workerReviews.length 
      });

    } else {
      const newReview: Review = {
        ...data,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      setReviews(prev => [newReview, ...prev]);
    }
  };

  const seedDatabase = async () => {
    if (!isFirebaseConfigured) return;
    
    const { setDoc, writeBatch } = await import('firebase/firestore');
    const batch = writeBatch(db);
    
    // Seed Workers
    SEED_WORKERS.forEach(worker => {
      const ref = doc(db, 'workers', worker.id);
      batch.set(ref, { ...worker, createdAt: serverTimestamp(), ownerUid: 'system' });
    });
    
    // Seed Jobs
    SEED_JOBS.forEach(job => {
      const ref = doc(db, 'jobs', job.id);
      batch.set(ref, { ...job, createdAt: serverTimestamp(), postedByUid: 'system' });
    });
    
    await batch.commit();
    alert('Database successfully seeded with 20+ records!');
  };

  return (
    <AppContext.Provider value={{
      firebaseUser,
      appUser,
      loading,
      loginWithGoogle,
      logout,
      updateUserRole,
      updateUserProfile,
      workers,
      addWorker,
      updateWorker,
      deleteWorker,
      getWorkersByCategory,
      getWorkerByUsername,
      searchWorkers,
      jobs,
      addJob,
      updateJob,
      deleteJob,
      bookings,
      addBooking,
      reviews,
      addReview,
      seedDatabase,
      login,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
