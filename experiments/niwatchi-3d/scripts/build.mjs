import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { session } from './browser.mjs';
import { reference } from './ref.mjs';
import validator from 'gltf-validator';
import { pack } from './pack.mjs';

await mkdir('models', { recursive: true });
await mkdir('.work', { recursive: true });
await reference();
const results = {};
const all = ['A', 'B', 'C', 'C-lite'];
const selected =
  process.argv.length === 2 ? all : process.argv.slice(2).flatMap((v) => (/^[ABC]+$/.test(v) ? [...v] : [v]));
assert(
  selected.every((id) => all.includes(id)),
  'Expected A, B, C or C-lite'
);
await session(async (page) => {
  for (const id of selected) {
    console.log('Generating', id);
    const model = await page.evaluate(async (id) => {
      const { prepare, exportGLB } = await import('/src/prepare.js');
      const { animate } = await import('/src/motion.js');
      const { inspect } = await import('/src/metrics.js');
      const rig = prepare(id);
      const clips = animate(rig);
      const stats = inspect(rig.root, clips);
      const file = await exportGLB(rig, clips);
      const blob = new Blob([file], { type: 'model/gltf-binary' });
      const data = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(blob);
      });
      window.source = { root: rig.root, clips };
      return { data, stats };
    }, id);
    const raw = Buffer.from(model.data, 'base64');
    const bytes = id === 'C-lite' ? await pack(raw) : raw;
    const file = 'models/niwatchi-' + id + '.glb';
    await writeFile(file, bytes);
    const validation = await validator.validateBytes(new Uint8Array(await readFile(file)), {
      uri: file,
      maxIssues: 60,
    });
    await writeFile('.work/validator-' + id + '.json', JSON.stringify(validation, null, 2));
    const { numErrors, numWarnings, numInfos, numHints, messages } = validation.issues;
    if (messages.length) console.log(messages.slice(0, 4));
    console.log(file, bytes.length, 'bytes', model.stats);
    assert.equal(numErrors + numWarnings, 0, 'Khronos validator');
    results[id] = {
      ...model.stats,
      bytes: bytes.length,
      validation: { version: validation.validatorVersion, numErrors, numWarnings, numInfos, numHints },
    };
    if (!process.env.SKIP_COMPARE) {
      results[id].reload = await page.evaluate(async (id) => {
        const { compare } = await import('/qa/roundtrip.js');
        return compare(window.source, id);
      }, id);
      console.log('Reload', results[id].reload);
    }
  }
});
if (!process.env.SKIP_COMPARE) {
  const saved =
    selected.length === all.length && new Set(selected).size === all.length
      ? {}
      : JSON.parse(await readFile('qa/models.json'));
  await writeFile('qa/models.json', JSON.stringify({ ...saved, ...results }, null, 2) + '\n');
}
