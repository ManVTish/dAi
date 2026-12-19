'use client';
import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { calculateBMI } from '@/lib/formulaEngine';

export interface ProgressEntry {
  id: string;
  date: Date;
  weightKg: number;
  waistCm: number;
  bmi: number;
  adherenceDays: number;
  energyScore: number | null;
}

export function useProgress(userId: string | undefined, heightCm?: number) {
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    if (!userId) { setLoading(false); return; }
    setLoading(true);
    try {
      const q = query(
        collection(db, 'progressEntries'),
        where('userId', '==', userId),
        orderBy('date', 'asc')
      );
      const snap = await getDocs(q);
      setEntries(snap.docs.map(d => {
        const data = d.data();
        const weight = data.weightKg;
        const height = heightCm ?? data.heightCm ?? 170;
        return {
          id: d.id,
          date: data.date?.toDate() ?? new Date(),
          weightKg: weight,
          waistCm: data.waistCm,
          bmi: data.bmi ?? calculateBMI(weight, height),
          adherenceDays: data.adherenceDays,
          energyScore: data.energyScore ?? null,
        };
      }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, [userId]);

  return { entries, loading, reload };
}
