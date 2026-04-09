'use client';

import { useState } from 'react';
import styles from './HireModal.module.css';
import { useApp } from '@/context/AppContext';

interface HireModalProps {
  workerId: string;
  workerName: string;
  whatsapp: string;
  phone: string;
  onClose: () => void;
}

export default function HireModal({ workerId, workerName, whatsapp, phone, onClose }: HireModalProps) {
  const { addBooking, appUser } = useApp();
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestMsg, setRequestMsg] = useState('');
  const [sent, setSent] = useState(false);

  const whatsappUrl = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi ${workerName}, I found you on NearWork and I'd like to hire you for a service. Can we discuss?`)}`;
  const callUrl = `tel:${phone}`;

  const handleSendRequest = async () => {
    if (!requestMsg.trim()) return;
    
    await addBooking({
      workerId,
      workerName,
      clientId: appUser?.uid || 'guest',
      clientName: appUser?.name || 'Anonymous User',
      message: requestMsg.trim(),
    });

    setSent(true);
    setTimeout(() => onClose(), 2000);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>
        
        <h2 className={styles.title}>Hire {workerName}</h2>
        <p className={styles.subtitle}>Choose how you want to connect</p>

        {!showRequestForm ? (
          <div className={styles.options}>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.optionWhatsapp}>
              <span className={styles.optionIcon}>💬</span>
              <div>
                <strong>WhatsApp</strong>
                <p>Send a message directly</p>
              </div>
            </a>

            <a href={callUrl} className={styles.optionCall}>
              <span className={styles.optionIcon}>📞</span>
              <div>
                <strong>Call Now</strong>
                <p>Talk to them directly</p>
              </div>
            </a>

            <button onClick={() => setShowRequestForm(true)} className={styles.optionRequest}>
              <span className={styles.optionIcon}>📋</span>
              <div>
                <strong>Send Request</strong>
                <p>Describe what you need</p>
              </div>
            </button>
          </div>
        ) : (
          <div className={styles.requestForm}>
            {sent ? (
              <div className={styles.success}>
                <span className={styles.successIcon}>✅</span>
                <p>Request sent to {workerName}!</p>
              </div>
            ) : (
              <>
                <textarea
                  placeholder={`Describe what you need from ${workerName}...`}
                  value={requestMsg}
                  onChange={e => setRequestMsg(e.target.value)}
                  className={styles.textarea}
                  rows={4}
                />
                <div className={styles.formActions}>
                  <button onClick={() => setShowRequestForm(false)} className={styles.backBtn}>← Back</button>
                  <button onClick={handleSendRequest} className={styles.sendBtn}>Send Request</button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
