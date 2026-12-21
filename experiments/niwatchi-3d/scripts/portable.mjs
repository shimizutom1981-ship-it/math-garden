// A single-file proof for local review. The branch remains the source of truth.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, dirname } from 'node:path';
const playOnly = process.argv.includes('--play');
const target =
  process.argv.slice(2).find((arg) => arg !== '--play') ||
  (playOnly ? '.work/niwatchi-play.html' : '.work/niwatchi-3d.html');
const types = {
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
  entryPoints: ['src/viewer.js'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  minify: true,
  write: false,
  legalComments: 'inline',
});
const source = js.outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script');
let html = await readFile('index.html', 'utf8');
let css = await readFile('styles.css', 'utf8');
for (const [token, path] of css.matchAll(/url\(["']?([^)'"]+)["']?\)/g))
  css = css.replace(token, 'url("' + (await embed(path)) + '")');
const files = {};
for (const name of playOnly
  ? ['C-lite']
  : [
      'C-lite',
      'actions',
      'actions-C-lite',
      'turntable-A',
      'turntable-B',
      'turntable-C',
      'turntable-C-lite',
    ]) {
  const path = 'images/' + name + '.webp';
  files[path] = await embed(path);
}
for (const id of playOnly ? ['C-lite'] : Object.keys(JSON.parse(await readFile('qa/models.json')))) {
  const path = 'models/niwatchi-' + id + '.glb';
  files[path] = await embed(path);
}
if (playOnly) {
  html = html
    .replace('<html lang="ja">', '<html lang="ja" data-play-only>')
    .replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript>かずあそびにはJavaScriptが必要です。</noscript>');
} else {
  for (const [, path] of html.matchAll(/data-photo="([^"]+)"/g)) files[path] ??= await embed(path);
  html = html.replaceAll('images/comparison.webp', await embed('images/comparison.webp'));
}
const init = 'globalThis.niwatchiFiles=' + JSON.stringify(files) + ';';
const licenses = await Promise.all(
  ['three', '@fontsource/zen-maru-gothic'].map((name) =>
    readFile('node_modules/' + name + '/LICENSE', 'utf8')
  )
);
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
