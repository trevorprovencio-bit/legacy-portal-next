'use client';
// The demo's time, kept up to date while a screen is open.
import { useEffect, useState } from 'react';
import { NOW } from '@/lib/co-op-dates';
import { timeNow } from '@/lib/helping';

export function useNow() {
  const [now, setNow] = useState(NOW);
  useEffect(() => { const t = setInterval(() => setNow(timeNow()), 5000); return () => clearInterval(t); }, []);
  return now;
}
