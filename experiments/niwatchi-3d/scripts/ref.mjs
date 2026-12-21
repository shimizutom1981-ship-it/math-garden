import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import sharp from 'sharp';

export async function reference() {
  const code = await readFile('../../dist/forest-art.js', 'utf8');
  const context = { petCostume: () => ({ hat: '', bow: '', badge: '', hand: '', necklace: '' }) };
  const art = vm.runInNewContext(code + '\nForestArt', context, { timeout: 1000 });
  const now = new Date(2026, 11, 21);
  const main = { id: 'main', name: 'にわっち' };
  for (const [level, key] of [
    [4, 'baby'],
    [5, 'main'],
    [9, 'main'],
    [10, 'bloom'],
  ]) {
    assert.equal(art.petKey(main.id, level, {}, now), key);
  }
  for (const key of ['sora', 'momo', 'hoshi']) assert.equal(art.petKey(key, 5, {}, now), key);
  const svg = art.pet(main, 5, {}, {}, false, now);
  assert.match(svg, /viewBox="0 0 627 627"[^>]*><image href="\.\/art\/companions\.webp"/);
  assert.match(
    art.pet(main, 5, {}, {}, false, now, 'reach'),
    /viewBox="362 0 362 362"[^>]*><image href="\.\/art\/greeting.webp"/
  );
  const source = await readFile('../../dist/art/companions.webp');
  const meta = await sharp(source).metadata();
  assert.deepEqual([meta.width, meta.height], [1254, 1254]);
  assert.equal(
    createHash('sha256').update(source).digest('hex'),
    '3f1786903a6b8c73f33b375fc870bb714b2086f1fe9d5ed8f505b93dfd7f45ea',
    'Atlas changed. Confirm the source cell before regenerating the comparison.'
  );
  await sharp(source)
    .extract({ left: 0, top: 0, width: 627, height: 627 })
    .webp({ lossless: true })
    .toFile('images/reference.webp');
}
