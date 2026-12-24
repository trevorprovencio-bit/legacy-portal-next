'use client';
// Shows a screen's new-family version while a new family is signed in, and the usual screen otherwise.
import { useLayoutEffect, type ReactNode } from 'react';
import { useShared } from '@/components/Saved';
import { loadStore } from '@/lib/store';

export default function ByFamily({ fresh, children }: { fresh: ReactNode; children: ReactNode }) {
  const { isNew } = useShared();
  useLayoutEffect(loadStore, []);
  return isNew ? fresh : children;
}
