// A single-file proof for local review. The branch remains the source of truth.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, dirname } from 'node:path';
const playOnly = process.argv.includes('--play');
const life = process.argv.includes('--life');
const orchard = process.argv.includes('--orchard');
const target =
  process.argv.slice(2).find((arg) => !['--play', '--life', '--orchard'].includes(arg)) ||
  (orchard
    ? '.work/niwatchi-orchard.html'
    : life
      ? '.work/niwatchi-life.html'
      : playOnly
        ? '.work/niwatchi-play.html'
        : '.work/niwatchi-3d.html');
const types = {
  '.mp3': 'audio/mpeg',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
async function embed(path) {
  const mime = types[extname(path)];
  if (!mime) throw Error('No MIME type for ' + path);
  return 'data:' + mime + ';base64,' + (await readFile(path)).toString('base64');
}
const js = await build({
  entryPoints: [orchard ? 'src/orchard/main.js' : life ? 'src/life/main.js' : 'src/viewer.js'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  minify: true,
  write: false,
  legalComments: 'inline',
});
const source = js.outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script');
let html = await readFile(orchard ? 'orchard.html' : life ? 'life.html' : 'index.html', 'utf8');
let css = await readFile(orchard ? 'orchard.css' : life ? 'life.css' : 'styles.css', 'utf8');
for (const [token, path] of css.matchAll(/url\(["']?([^)'"]+)["']?\)/g))
  css = css.replace(token, 'url("' + (await embed(path)) + '")');
const files = {};
if (orchard)
  for (const path of ['art/orchard-voice.json', 'art/orchard-voice.mp3']) files[path] = await embed(path);
for (const name of orchard
  ? ['life-stills', 'orchard-stills']
  : life
    ? ['life-stills']
    : playOnly
      ? ['C-lite']
      : [
          'C-lite',
          'actions',
          'actions-C-lite',
          'life-poses',
          'C-orchard',
          'orchard-actions',
          'orchard-views',
          'turntable-A',
          'turntable-B',
          'turntable-C',
          'turntable-C-lite',
        ]) {
  const path = 'images/' + name + '.webp';
  files[path] = await embed(path);
}
for (const id of playOnly || orchard || life
  ? ['C-lite']
  : [...Object.keys(JSON.parse(await readFile('qa/models.json'))), 'C-life', 'C-orchard']) {
  const path = 'models/niwatchi-' + id + '.glb';
  files[path] = await embed(path);
}
// These links need a second HTML file on the HTTP server.
html = html.replace(/<a\s+[^>]*id="(?:meet|book|market)"[^>]*>[\s\S]*?<\/a\s*>/g, '');
if (playOnly) {
  html = html
    .replace('<html lang="ja">', '<html lang="ja" data-play-only>')
    .replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript>かずあそびにはJavaScriptが必要です。</noscript>');
} else if (!life && !orchard) {
  for (const [, path] of html.matchAll(/data-photo="([^"]+)"/g)) files[path] ??= await embed(path);
  html = html.replaceAll('images/comparison.webp', await embed('images/comparison.webp'));
}
const init = 'globalThis.niwatchiFiles=' + JSON.stringify(files) + ';';
const licenses = await Promise.all(
  ['three', '@fontsource/zen-maru-gothic'].map((name) =>
    readFile('node_modules/' + name + '/LICENSE', 'utf8')
  )
);
if (orchard) licenses.push(await readFile('art/voice-LICENSE.txt', 'utf8'));
html = html
  .replaceAll('./art/mark.svg', await embed('art/mark.svg'))
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="importmap">[\s\S]*?<\/script>/, '')
  .replace(/<script type="module"[^>]*><\/script>/, () => '<script>' + init + source + '</script>')
  .replace(
    '</body>',
    () => '<script type="text/plain" id="third-party-licenses">' + licenses.join('\n\n') + '</script></body>'
  );
if (!html.includes('globalThis.niwatchiFiles=') || /<script [^>]*src=/.test(html))
  throw Error('Check the HTML template');
await mkdir(dirname(target), { recursive: true });
await writeFile(target, html);
console.log(target, Buffer.byteLength(html), 'bytes');
