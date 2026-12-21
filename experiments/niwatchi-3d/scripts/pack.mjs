// Keep core glTF, with no decoder on the viewer. Shared time samples, UVs,
// mirrored indices and repeated morph curves need only one accessor each.
import { NodeIO, VertexLayout } from '@gltf-transform/core';

// Godot 4.7 checks a sparse view's complete byteLength, even when the
// accessor only refers to a subrange. Give each sparse array its own view
// over the existing bytes and leave all padding outside that view.
class GameIO extends NodeIO {
  async writeJSON(doc, options) {
    const data = await super.writeJSON(doc, options);
    const { accessors, bufferViews } = data.json;
    const views = [...bufferViews],
      used = new Set();
    for (const a of accessors) {
      if (!a.sparse) continue;
      const { indices, values, count } = a.sparse;
      const split = (entry, bytes) => {
        const i = entry.bufferView;
        const view = views[i];
        const next = used.has(i) ? bufferViews.length : i;
        bufferViews[next] = {
          ...view,
          byteOffset: (view.byteOffset ?? 0) + (entry.byteOffset ?? 0),
          byteLength: count * bytes,
        };
        entry.bufferView = next;
        entry.byteOffset = 0;
        used.add(i);
      };
      if (a.type !== 'VEC3' || a.componentType !== 5126) throw Error('Expected float32 morph deltas');
      split(indices, { 5121: 1, 5123: 2, 5125: 4 }[indices.componentType]);
      split(values, 12);
    }
    return data;
  }
}
export async function pack(bytes) {
  const io = new GameIO().setVertexLayout(VertexLayout.SEPARATE);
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
