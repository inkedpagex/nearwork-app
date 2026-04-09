'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import HireModal from '@/components/HireModal/HireModal';
import styles from './WorkerCard.module.css';

interface WorkerCardProps {
  id: string;
  name: string;
  username: string;
  skill: string;
  rating: number;
  location: string;
  price: string;
  available: boolean;
  whatsapp: string;
  phone: string;
}

export default function WorkerCard({ id, name, username, skill, rating, location, price, available, whatsapp, phone }: WorkerCardProps) {
  const [showHire, setShowHire] = useState(false);
  const router = useRouter();

  const whatsappUrl = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi ${name}, I found you on NearWork and I need your help.`)}`;

  return (
    <>
      <div className={styles.card}>
        <div className={styles.header} onClick={() => router.push(`/profile/${username}`)} style={{ cursor: 'pointer' }}>
          <div className={styles.avatar}>
            {name ? name.charAt(0) : '?'}
          </div>
          {available && <span className={styles.badgeAvailable}>🟢 Available</span>}
        </div>

        <div className={styles.content} onClick={() => router.push(`/profile/${username}`)} style={{ cursor: 'pointer' }}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.skill}>{skill}</p>

          <div className={styles.stats}>
            <span className={styles.rating}>⭐ {rating}</span>
            <span className={styles.location}>📍 {location}</span>
          </div>

          <div className={styles.price}>
            Starting from <span>₹{price}</span>
          </div>
        </div>

        <div className={styles.actions}>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.chatBtn}>
            💬 Chat
          </a>
          <button className={styles.hireBtn} onClick={() => setShowHire(true)}>
            🔥 Hire Now
          </button>
        </div>
      </div>

      {showHire && (
        <HireModal
          workerId={id}
          workerName={name}
          whatsapp={whatsapp}
          phone={phone}
          onClose={() => setShowHire(false)}
        />
      )}
    </>
  );
}
