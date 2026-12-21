import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const dir = resolve('.work/godot');
await mkdir(dir, { recursive: true });
await writeFile(dir + '/project.godot', 'config_version=5\n[application]\nconfig/name="Niwatchi GLB test"\n');
const run = spawnSync(
  process.env.GODOT || 'godot',
  ['--headless', '--path', dir, '--script', resolve('qa/godot.gd'), '--', process.cwd()],
  { timeout: 120000, stdio: 'inherit' }
);
if (run.error) throw run.error;
process.exitCode = run.status ?? 1;
