import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function readApprovedUi() {
  const html = await readFile(
    resolve(process.cwd(), '../../index.html'),
    'utf8',
  );
  const stylesheet = html.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  const body = html.match(/<body>([\s\S]*?)<\/body>/)?.[1];
  const scriptPattern = /<script>([\s\S]*?)<\/script>/g;
  if (!stylesheet || !body)
    throw new Error(
      'The approved UI source has an unexpected document structure.',
    );
  const script = [...body.matchAll(scriptPattern)]
    .map((match) => match[1])
    .join('\n;\n');
  const markup = body
    .replace(scriptPattern, '')
    .replace('Countdown to<br>showtime', 'Show date to be announced')
    .replace(
      /(<p class="intro" id="count-note">)[^<]+/,
      '$1The event date is pending confirmation.',
    )
    .replace('id="event-clock"', 'id="event-clock" hidden')
    .replace(/ data-start="[^"]+"/, '')
    .replace(
      'id="start-checkout">Try demo checkout',
      'id="start-checkout" hidden>Continue to checkout',
    );
  return { stylesheet, markup, script };
}
