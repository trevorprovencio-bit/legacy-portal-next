'use client';
// Short message for links that have no address yet.
import { useEffect, useState } from 'react';
import { NOT_CONNECTED } from '@/components/DcLink';

export default function Notice() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const on = () => { setShow(true); clearTimeout(timer); timer = setTimeout(() => setShow(false), 3500); };
    window.addEventListener(NOT_CONNECTED, on);
    return () => { window.removeEventListener(NOT_CONNECTED, on); clearTimeout(timer); };
  }, []);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-[1001] flex justify-center">
      {show && <span className="rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-[0_8px_24px_rgba(23,26,51,0.25)]">This link goes to another site that isn’t connected in the prototype.</span>}
    </div>
  );
}
