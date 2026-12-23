'use client';
// Picks which student a screen shows. The choice is shared, so it carries from screen to screen.
import { SegmentedToggle } from '@/components/ui';
import { useShared } from '@/components/Saved';
import { share } from '@/lib/store';
import { kidOf, kidsOf } from '@/lib/timetable';

export default function KidSwitch() {
  const d = useShared();
  return (
    <SegmentedToggle
      label="Student"
      value={kidOf(d).name}
      onChange={(kid) => share({ kid })}
      options={kidsOf(d).map((k) => ({
        value: k.name,
        label: <><span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: k.dot }}>{k.ini}</span>{k.name}</>,
      }))}
    />
  );
}
