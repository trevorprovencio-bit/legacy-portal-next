'use client';
// A photo a teacher added to an update, read from this browser's files.
import { useEffect, useState } from 'react';
import { getFile } from '@/lib/file-store';
import type { Photo } from '@/lib/teaching';

export default function StoredPhoto({ photo, className }: { photo: Photo; className?: string }) {
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    let made = '', gone = false;
    getFile(photo.id).then((blob) => {
      if (gone) return;
      made = blob ? URL.createObjectURL(blob) : '';
      setUrl(made || null);
    });
    return () => { gone = true; if (made) URL.revokeObjectURL(made); };
  }, [photo.id]);
  const box = 'block aspect-[4/3] w-full rounded-xl object-cover ' + (className ?? '');
  if (url) return <img src={url} alt={'Class photo: ' + photo.name} className={box} />; // eslint-disable-line @next/next/no-img-element
  return <span className={box + ' flex items-center justify-center bg-surface p-2 text-center text-xs text-ink-muted'}>{url === null ? 'Photo isn’t on this device' : ''}</span>;
}

/** The photos under an update, on the teacher and parent sides. */
export function PostPhotos({ photos }: { photos?: Photo[] }) {
  if (!photos?.length) return null;
  return <div className="mt-4 mb-5 grid max-w-[600px] grid-cols-3 gap-3">{photos.map((p) => <StoredPhoto key={p.id} photo={p} />)}</div>;
}
