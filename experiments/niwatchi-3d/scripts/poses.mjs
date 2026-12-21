import { session } from './browser.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const tests = {
  Idle: [0, 0.75, 1.66, 2.2, 3.4],
  Blink: [0.39, 0.42, 0.48, 0.56, 0.62],
  Wave: [0.31, 0.42, 0.61, 0.75, 0.96],
  Jump: [0.19, 0.33, 0.6, 0.84, 0.98],
  Tilt: [0.02, 0.49, 0.87, 1.65, 2.02],
  Think: [0.24, 0.66, 1.12, 1.75, 3.08],
  Walk: [0.01, 0.15, 0.3, 0.75, 0.9],
  Look: [0.31, 0.54, 0.9, 1.82, 2.46],
  Sad: [0.08, 0.49, 1.13, 1.66, 2.71],
};
const id = process.argv[2] || 'C';
const yaw = Number(process.argv[3] || 12);
const folder = '.work/motion' + id + yaw;
await mkdir(folder, { recursive: true });
const file = process.argv[4] === 'glb';
await session(async (page) => {
  await page.evaluate(
    async ({ id, file }) => {
      const T = await import('three');
      window.stage = (await import('/src/studio.js')).newStage(document.createElement('canvas'), true);
      stage.renderer.setSize(560, 560);
      stage.scene.background = new T.Color('#fff8ed');
      if (file) {
        const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
        const gltf = await new GLTFLoader().loadAsync('/models/niwatchi-' + id + '.glb');
        window.root = gltf.scene;
        window.clips = gltf.animations;
      } else {
        const { prepare } = await import('/src/prepare.js');
        const rig = prepare(id, 10);
        window.root = rig.root;
        window.clips = (await import('/src/motion.js')).animate(rig);
      }
      stage.scene.add(root);
      window.mixer = new T.AnimationMixer(root);
    },
    { id, file }
  );
  let output = [];
  for (const [name, samples] of Object.entries(tests)) {
    let i = 0;
    for (const t of samples) {
      const data = await page.evaluate(
        ({ name, t, yaw }) => {
          mixer.stopAllAction();
          const action = mixer.clipAction(clips.find((clip) => clip.name === name));
          action.play();
          mixer.setTime(t);
          stage.frame(
            yaw,
            5,
            name === 'Jump' ? 830 : 720,
            (name === 'Wave' ? 23 : 57) * Math.cos((yaw * Math.PI) / 180),
            name === 'Jump' ? 350 : 298
          );
          stage.draw();
          return stage.renderer.domElement.toDataURL().split(',')[1];
        },
        { name, t, yaw }
      );
      const path = folder + '/' + name + i++ + '.png';
      const png = Buffer.from(data, 'base64');
      await writeFile(path, png);
      const mini = await sharp(png).resize(280).png().toBuffer();
      output.push({
        input: mini,
        left: (output.length % 5) * 280,
        top: Math.floor(output.length / 5) * 280,
      });
    }
    if (name === 'Jump' || name === 'Sad') {
      await sharp({ create: { width: 1400, height: output.length * 56, channels: 3, background: 'white' } })
        .composite(output)
        .png()
        .toFile(folder + '/' + (name === 'Jump' ? 'required' : 'extra') + '.png');
      output = [];
    }
  }
});
