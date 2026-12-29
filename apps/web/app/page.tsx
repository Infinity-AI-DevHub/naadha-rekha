import Script from 'next/script';
import { readApprovedUi } from '../lib/approved-ui';

export default async function Home() {
  const { stylesheet, markup } = await readApprovedUi();
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: stylesheet }} />
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/approved-ui.js" strategy="afterInteractive" />
    </>
  );
}
