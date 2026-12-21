// Regenerate after editing Japanese UI copy. Keep the full font out of the
// initial page load and distribute the OFL with the subset.
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import subset from 'subset-font';
const root = 'node_modules/@fontsource/zen-maru-gothic/';
const source = await readFile(root + 'files/zen-maru-gothic-japanese-900-normal.woff2');
const texts = await Promise.all(
  [
    'index.html',
    'src/viewer.js',
    'src/counting.js',
    'src/icons.js',
    'styles.css',
    'life.html',
    'orchard.html',
    'src/orchard/main.js',
    'src/orchard/gestures.js',
    'src/orchard/orders.js',
    'src/orchard/phrases.js',
    'src/life/main.js',
    'src/life/reactions.js',
  ].map((file) => readFile(file, 'utf8'))
);
const characters = Array.from(
  new Set(texts.join('') + Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join(''))
)
  .sort()
  .join('');
const buffer = await subset(source, characters, { targetFormat: 'woff2' });
const font = 'art/maru.woff2';
const license = 'art/OFL.txt';
if (process.argv.includes('--check')) {
  assert(buffer.equals(await readFile(font)), 'Update the UI font with npm run font');
  assert((await readFile(license)).equals(await readFile(root + 'LICENSE')));
} else {
  await writeFile(font, buffer);
  await copyFile(root + 'LICENSE', license);
}
console.log('Zen Maru Gothic', source.length, 'to', buffer.length, 'bytes');
