import Script from 'next/script';
import { readApprovedUi } from '../lib/approved-ui';
import { websiteStructuredData } from '../lib/site-seo';

export default async function Home() {
  const { stylesheet, markup } = await readApprovedUi();
  const structuredData = websiteStructuredData();
  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <style dangerouslySetInnerHTML={{ __html: stylesheet }} />
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/approved-ui.js" strategy="afterInteractive" />
    </>
  );
}
