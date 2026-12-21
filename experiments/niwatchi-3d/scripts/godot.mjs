import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const dir = resolve('.work/godot');
await mkdir(dir, { recursive: true });
await writeFile(dir + '/project.godot', 'config_version=5\n[application]\nconfig/name="Niwatchi GLB test"\n');
const run = spawnSync(
  process.env.GODOT || 'godot',
  ['--headless', '--path', dir, '--script', resolve('qa/godot.gd'), '--', process.cwd()],
  { timeout: 120000, encoding: 'utf8' }
);
if (run.error) throw run.error;
process.stdout.write(run.stdout);
process.stderr.write(run.stderr);
// Import errors can leave an AnimationPlayer and a zero exit code.
process.exitCode = /(^|\n)\s*(SCRIPT )?ERROR:/m.test(run.stderr + run.stdout) ? 1 : (run.status ?? 1);
