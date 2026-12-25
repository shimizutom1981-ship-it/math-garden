// Single-file offline fitting room. Derive every piece from the game sources.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (p) => readFile(p, 'utf8');
const output = process.argv.includes('--qa') ? '.work/wardrobe-qa.html' : '.work/wardrobe.html';
const sources = ['settings', 'catalog', 'art', 'headwear', 'clothes', 'suits', 'wings', 'hands', 'pendants'];
const js = await build({
  entryPoints: ['src/wardrobe/viewer.js'],
  bundle: true,
  format: 'iife',
  write: false,
  minify: true,
  define: { WARDROBE_QA: JSON.stringify(process.argv.includes('--qa')) },
});
const data = {
  game: (await Promise.all(sources.map((n) => read('../../dist/flower-' + n + '.js')))).join('\n'),
  code: js.outputFiles[0].text,
  model: (await readFile('models/niwatchi-C-life.glb')).toString('base64'),
  license: await read('node_modules/three/LICENSE'),
  style: await read('src/wardrobe/style.css'),
};
const html = (await read('src/wardrobe/viewer.html')).replace(/@@(\w+)@@/g, (_, key) => data[key]);
await mkdir('.work', { recursive: true });
await writeFile(output, html);
if (process.argv.includes('--game')) {
  await cp('../../dist', '.work/game', { recursive: true });
  await cp(output, '.work/game/wardrobe.html');
  const page = await read('../../dist/index.html');
  const tag = '<script src="./flower-shop.js';
  if (!page.includes(tag)) throw Error('Flower shop script missing');
  await writeFile(
    '.work/game/index.html',
    page.replace(tag, '<script src="./wardrobe-bridge.js"></script>\n' + tag)
  );
  await cp('src/wardrobe/bridge.js', '.work/game/wardrobe-bridge.js');
}
console.log(output);
