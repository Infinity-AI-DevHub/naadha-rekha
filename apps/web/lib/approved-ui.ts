import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import concertImages from './concert-images.json';

const imageFiles: Readonly<Record<string, string>> = concertImages;

export async function readApprovedUi() {
  const source = await readFile(
    resolve(process.cwd(), '../../index.html'),
    'utf8',
  );
  const html = source.replace(
    /data:image\/(?:jpeg|webp);base64,([A-Za-z0-9+/=]+)/g,
    (inlineImage, data: string) => {
      const digest = createHash('sha256')
        .update(Buffer.from(data, 'base64'))
        .digest('hex');
      const file = imageFiles[digest];
      return file ? `/concert-images/${file}` : inlineImage;
    },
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
    .replace(
      'id="start-checkout">Try demo checkout',
      'id="start-checkout" hidden>Continue to checkout',
    );
  return { stylesheet, markup, script };
}
