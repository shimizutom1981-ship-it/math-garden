// Reconstruct the first sculpt without changing the working tree or main.
// Only modules authored in this experiment at the pinned commit are loaded.
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { session } from './browser.mjs';

const first = 'ee4a42c35d38bb12d1cf42612ffa502828691b2a';
const dir = '.work/baseline';
await mkdir(dir, { recursive: true });
const archived = {
  name: 'first-sculpt',
  setup(context) {
    context.onLoad({ filter: /\/src\/[a-z]+\.js$/ }, ({ path }) => {
      const source = first + ':experiments/niwatchi-3d/src/' + basename(path);
      return {
        contents: execFileSync('git', ['show', source], { encoding: 'utf8' }),
        loader: 'js',
        resolveDir: process.cwd() + '/src',
      };
    });
  },
};
const packed = await build({
  stdin: {
    contents: "export {sculpt} from './src/model.js'; export {newStage} from './src/studio.js';",
    resolveDir: process.cwd(),
  },
  format: 'esm',
  bundle: true,
  external: ['three', 'three/*'],
  plugins: [archived],
  write: false,
});
const moduleUrl =
  'data:text/javascript;base64,' + Buffer.from(packed.outputFiles[0].contents).toString('base64');
await session(async (page) => {
  for (const id of 'ABC') {
    const result = await page.evaluate(
      async ({ id, moduleUrl }) => {
        const { sculpt, newStage } = await import(moduleUrl);
        const T = await import('three');
        const stage = newStage(document.createElement('canvas'), true);
        const { root } = sculpt(id);
        stage.scene.add(root);
        const capture = () => {
          stage.draw();
          return stage.renderer.domElement.toDataURL().split(',')[1];
        };
        stage.renderer.setSize(900, 900);
        stage.frame(12, 5, 710, 50 * Math.cos((12 * Math.PI) / 180));
        stage.scene.background = new T.Color('#fff6df');
        const photo = capture();
        stage.scene.background = null;
        stage.ground.visible = false;
        stage.renderer.setSize(1350, 1350);
        stage.frame(12, 5, 710, 68 * Math.cos((12 * Math.PI) / 180), 296);
        const mask = capture();
        stage.renderer.dispose();
        stage.renderer.forceContextLoss();
        return { photo, mask };
      },
      { id, moduleUrl }
    );
    await writeFile(dir + '/' + id + '12.png', Buffer.from(result.photo, 'base64'));
    await writeFile(dir + '/' + id + '-mask.png', Buffer.from(result.mask, 'base64'));
    console.log('First sculpt', id, first);
  }
});
