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
  return { stylesheet, markup: body.replace(scriptPattern, ''), script };
}
