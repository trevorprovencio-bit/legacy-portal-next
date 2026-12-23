'use client';
// Gives a screen the page's ?key=value settings as `query`, so links can open it at the right place.
import { Suspense, type ComponentType } from 'react';
import { useSearchParams } from 'next/navigation';

type Query = Record<string, string>;
export default function withQuery(Screen: ComponentType<{ query: Query }>) {
  function Inner() {
    const params = useSearchParams();
    return <Screen key={params.toString()} query={Object.fromEntries(params)} />;
  }
  return function ScreenWithQuery() {
    return (
      <Suspense fallback={<Screen query={{}} />}>
        <Inner />
      </Suspense>
    );
  };
}
