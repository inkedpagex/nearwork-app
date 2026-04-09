'use client';

import styles from './CategoryCard.module.css';
import Link from 'next/link';

interface CategoryCardProps {
  title: string;
  icon: string;
  count?: number;
}

export default function CategoryCard({ title, icon, count }: CategoryCardProps) {
  return (
    <Link href={`/category/${title.toLowerCase().replace(/\s+/g, '-')}`} className={styles.card}>
      <div className={styles.iconContainer}>
        <span className={styles.icon}>{icon}</span>
      </div>
      <h3 className={styles.title}>{title}</h3>
      {count !== undefined && <p className={styles.count}>{count} services</p>}
    </Link>
  );
}
