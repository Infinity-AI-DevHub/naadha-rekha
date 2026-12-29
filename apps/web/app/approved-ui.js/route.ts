import { readApprovedUi } from '../../lib/approved-ui';

export const dynamic = 'force-static';

export async function GET() {
  const { script } = await readApprovedUi();
  return new Response(script, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
