import type { Metadata } from 'next';
import './globals.css';
import './boards.css';
import FormErrors from '@/components/shell/FormErrors';
import Keys from '@/components/shell/Keys';
import Notice from '@/components/shell/Notice';
import ScrollTop from '@/components/shell/ScrollTop';
import ScreensMenu from '@/components/shell/ScreensMenu';
import Viewer from '@/components/shell/Viewer';

export const metadata: Metadata = {
  title: { default: 'Cedar Grove Co-op · Parent portal', template: '%s · Cedar Grove Co-op' },
  description: 'A working prototype of a modern parent portal for homeschool co-ops, built in Next.js.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <Keys />
        <FormErrors />
        {/* Before the page, so Admin and teacher screens never start out seeing only the new family's data. */}
        <Viewer />
        {children}
        <ScrollTop />
        <Notice />
        <ScreensMenu />
      </body>
    </html>
  );
}
