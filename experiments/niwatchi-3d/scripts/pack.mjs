// Keep core glTF, with no decoder on the viewer. Shared time samples, UVs,
// mirrored indices and repeated morph curves need only one accessor each.
import { NodeIO, VertexLayout } from '@gltf-transform/core';

export async function pack(bytes) {
  const io = new NodeIO().setVertexLayout(VertexLayout.SEPARATE);
  const doc = await io.readBinary(bytes);
  const root = doc.getRoot(),
    seen = new Map();
  for (const a of root.listAccessors()) {
    const parents = a.listParents().filter((p) => p !== root);
    const array = a.getArray();
    const type = parents[0].propertyType;
    const key = [
      type,
      a.getType(),
      a.getComponentType(),
      a.getNormalized(),
      Buffer.from(array.buffer, array.byteOffset, array.byteLength).toString('base64'),
    ].join('/');
    const original = seen.get(key);
    if (original) {
      for (const parent of parents) parent.swap(a, original);
      a.dispose();
      continue;
    }
    seen.set(key, a);
    // Facial expressions only displace the region around the lips. Encode
    // non-zero VEC3 deltas at their original indices and full float precision.
    if (type === 'PrimitiveTarget' && a.getType() === 'VEC3') {
      let active = 0;
      for (let i = 0; i < array.length; i += 3) if (array[i] || array[i + 1] || array[i + 2]) active++;
      if (active && active < 0.6 * a.getCount()) a.setSparse(true);
    }
  }
  return io.writeBinary(doc);
}
