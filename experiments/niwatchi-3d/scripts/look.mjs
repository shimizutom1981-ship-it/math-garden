import { session } from './browser.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('.work', { recursive: true });
await session(async (page) => {
  await page.evaluate(async () => {
    window.studio = (await import('/src/studio.js')).newStage(document.createElement('canvas'), true);
    studio.renderer.setSize(900, 900);
  });
  for (const id of process.argv[2] || 'ABC') {
    await page.evaluate(async (id) => {
      const { sculpt } = await import('/src/model.js');
      const rig = sculpt(id);
      const { bake } = await import('/src/occlusion.js');
      bake(rig.root, 18);
      if (window.rig) studio.scene.remove(window.rig.root);
      window.rig = rig;
      studio.scene.add(rig.root);
      studio.scene.background = new (await import('three')).Color('#fff6df');
    }, id);
    for (const yaw of (process.argv[3] || '12,0,45,90,135,180,225,270,315,370').split(',').map(Number)) {
      const data = await page.evaluate((yaw) => {
        studio.frame(yaw, yaw === 370 ? 34 : 5, 710, 68 * Math.cos((yaw * Math.PI) / 180));
        studio.draw();
        if (yaw === 12) console.log(JSON.stringify(studio.renderer.info.render));
        return studio.renderer.domElement.toDataURL().split(',')[1];
      }, yaw);
      await writeFile('.work/' + id + yaw + '.png', Buffer.from(data, 'base64'));
    }
  }
});
