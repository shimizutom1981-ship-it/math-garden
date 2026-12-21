import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { referencePoses } from '../qa/poses.mjs';
const life = process.argv.includes('--life');
const orchard = process.argv.includes('--orchard');
const metrics = orchard ? 'qa/orchard-glb.json' : life ? 'qa/life-model.json' : 'qa/models.json';
const prefix = orchard ? 'orchard-godot' : life ? 'life-godot' : 'godot';
const dir = resolve('.work/' + prefix);
await mkdir(dir, { recursive: true });
await referencePoses(dir, metrics);
await writeFile(dir + '/project.godot', 'config_version=5\n[application]\nconfig/name="Niwatchi GLB test"\n');
function run(script, flags, args = []) {
  const out = spawnSync(
    process.env.GODOT || 'godot',
    [...flags, '--path', dir, '--script', resolve('qa/' + script + '.gd'), '--', process.cwd(), ...args],
    { timeout: 180000, encoding: 'utf8' }
  );
  if (out.error) throw out.error;
  process.stdout.write(out.stdout);
  process.stderr.write(out.stderr);
  // Import errors can leave an AnimationPlayer and a zero exit code.
  if (out.status !== 0 || /(^|\n)\s*(SCRIPT )?ERROR:/m.test(out.stderr + out.stdout))
    throw Error('Godot ' + script + ' failed');
}
run('godot', ['--headless'], [metrics, prefix]);
if (process.argv.includes('--render'))
  await (await import('./godot-views.mjs')).renderViews(run, life, orchard);
