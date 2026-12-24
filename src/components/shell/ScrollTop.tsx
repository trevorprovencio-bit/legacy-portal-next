'use client';
// A new page always opens at its top. Next.js keeps the old scroll position when part of the new page is already in view.
// Going back or forward is left to the browser, which returns to where the person was.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollTop() {
  const path = usePathname(), last = useRef(path), back = useRef(false);
  useEffect(() => {
    const onBack = () => { back.current = true; }, onPress = () => { back.current = false; };
    window.addEventListener('popstate', onBack);
    document.addEventListener('click', onPress, true);
    return () => { window.removeEventListener('popstate', onBack); document.removeEventListener('click', onPress, true); };
  }, []);
  useLayoutEffect(() => {
    if (last.current === path) return;
    last.current = path;
    if (!back.current) window.scrollTo(0, 0);
    back.current = false;
  }, [path]);
  return null;
}
