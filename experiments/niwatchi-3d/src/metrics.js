import * as T from 'three';
export function inspect(scene, clips) {
  const maps = new Set(),
    mats = new Set();
  let meshes = 0,
    vertices = 0,
    triangles = 0,
    targets = 0;
  scene.updateMatrixWorld(true);
  scene.traverse((node) => {
    if (!node.isMesh) return;
    meshes++;
    const g = node.geometry;
    vertices += g.attributes.position.count;
    triangles += (g.index?.count || g.attributes.position.count) / 3;
    targets += g.morphAttributes.position?.length || 0;
    mats.add(node.material);
    if (node.material.map) maps.add(node.material.map);
  });
  const bounds = new T.Box3().setFromObject(scene, true);
  return {
    meshes,
    vertices,
    triangles,
    materials: mats.size,
    textures: maps.size,
    targets,
    sizeMetres: bounds
      .getSize(new T.Vector3())
      .toArray()
      .map((x) => +x.toFixed(5)),
    minY: +bounds.min.y.toFixed(6),
    clips: clips.map(({ name, duration }) => ({ name, seconds: +duration.toFixed(3) })),
  };
}
