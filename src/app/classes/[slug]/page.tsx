import type { Metadata } from 'next';
import ByFamily from '@/components/ByFamily';
import FirstClasses from '@/components/pages/FirstClasses';
import { notFound } from 'next/navigation';
import ClassPage from '@/components/boards/ClassPage';
import { CLASSES } from '@/lib/routes';

export function generateStaticParams() {
  return CLASSES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: CLASSES.find((c) => c.slug === slug)?.cls ?? 'Class' };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CLASSES.find((x) => x.slug === slug);
  if (!c) notFound();
  return <ByFamily fresh={<FirstClasses />}><ClassPage cls={c.cls} /></ByFamily>;
}
