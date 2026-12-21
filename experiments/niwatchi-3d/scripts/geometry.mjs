// Inspect the default pose in each exported asset, prior to welding UV seams.
// A boundary in this test can be a material edge, a UV split or an open sheet.
import { strict as assert } from 'node:assert';
import { writeFile, readFile } from 'node:fs/promises';
import { session } from './browser.mjs';

const info = JSON.parse(await readFile('qa/models.json'));
const report = {};
await session(async (page) => {
  for (const id of Object.keys(info)) {
    const summary = await page.evaluate(async (id) => {
      const T = await import('three');
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync('/models/niwatchi-' + id + '.glb');
      const result = {
        vertices: 0,
        triangles: 0,
        unusedVertices: 0,
        zeroArea: 0,
        boundaryEdges: 0,
        inconsistentWinding: 0,
        sharedByMoreThanTwo: 0,
        opposingNormals: {},
        detailCost: {},
      };
      gltf.scene.traverse((node) => {
        if (!node.isMesh) return;
        const { index, attributes } = node.geometry;
        const { position, normal } = attributes;
        const used = new Uint8Array(position.count),
          edges = new Map();
        const p = new T.Vector3(),
          ab = new T.Vector3(),
          ac = new T.Vector3(),
          n = new T.Vector3(),
          tmp = new T.Vector3();
        let reversed = 0;
        const edge = (i, j) => {
          const key = Math.min(i, j) * position.count + Math.max(i, j);
          const row = edges.get(key) ?? [0, 0];
          row[0]++;
          row[1] += i < j ? 1 : -1;
          edges.set(key, row);
        };
        for (let i = 0; i < index.count; i += 3) {
          const a = index.getX(i),
            b = index.getX(i + 1),
            c = index.getX(i + 2);
          used[a] = used[b] = used[c] = 1;
          edge(a, b);
          edge(b, c);
          edge(c, a);
          p.fromBufferAttribute(position, a);
          ab.fromBufferAttribute(position, b).sub(p);
          ac.fromBufferAttribute(position, c).sub(p);
          const cross = ab.cross(ac);
          n.fromBufferAttribute(normal, a)
            .add(tmp.fromBufferAttribute(normal, b))
            .add(tmp.fromBufferAttribute(normal, c));
          if (!Number.isFinite(cross.lengthSq() + n.lengthSq()))
            throw Error('Nonfinite triangle in ' + node.name);
          if (cross.lengthSq() === 0) result.zeroArea++;
          if (cross.dot(n) < 0) reversed++;
        }
        for (const [uses, direction] of edges.values()) {
          if (uses === 1) result.boundaryEdges++;
          else if (uses > 2) result.sharedByMoreThanTwo++;
          else if (direction !== 0) result.inconsistentWinding++;
        }
        const triangles = index.count / 3;
        result.triangles += triangles;
        result.vertices += position.count;
        result.unusedVertices += used.filter((v) => !v).length;
        if (reversed) result.opposingNormals[node.name] = { faces: reversed, total: triangles };
        const category =
          node.material.name === 'Silk tips'
            ? 'tufts'
            : ['SaddleStitch', 'StrapSeams'].includes(node.name)
              ? 'stitches'
              : ['EarRRibs', 'EarLRibs'].includes(node.name)
                ? 'earVeins'
                : 'other';
        const cost = (result.detailCost[category] ??= { vertices: 0, triangles: 0 });
        cost.vertices += position.count;
        cost.triangles += triangles;
      });
      return result;
    }, id);
    for (const key of ['vertices', 'triangles']) assert.equal(summary[key], info[id][key]);
    for (const key of ['unusedVertices', 'zeroArea', 'inconsistentWinding', 'sharedByMoreThanTwo'])
      assert.equal(summary[key], 0, id + ' ' + key);
    console.log(id, summary);
    report[id] = summary;
  }
});
await writeFile('qa/geometry.json', JSON.stringify(report, null, 2) + '\n');
