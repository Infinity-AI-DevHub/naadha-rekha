import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Naada Rekha | Live in Concert',
  description:
    'Discover the Naada Rekha concert lineup and sign up for ticket updates.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body data-production="true">{children}</body>
    </html>
  );
}
