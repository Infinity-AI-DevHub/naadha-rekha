import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { siteMetadata } from '../lib/site-seo';

export const metadata: Metadata = siteMetadata;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body data-production="true">{children}</body>
    </html>
  );
}
