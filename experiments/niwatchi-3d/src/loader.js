import { TextureLoader } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// An offline page with an opaque origin may not be allowed to decode the
// blob:null URLs normally created by GLTFLoader. Give it the embedded PNGs
// as data URLs at parse time instead. The downloadable GLB stays untouched.
async function inlineImage(parser, image) {
  if (image.bufferView === undefined) return;
  const data = await parser.getDependency('bufferView', image.bufferView);
  // FileReader on a Blob can itself go through the blocked blob: path.
  const bytes = new Uint8Array(data);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192)
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  image.uri = 'data:' + image.mimeType + ';base64,' + btoa(binary);
  delete image.bufferView;
}
export async function readCharacter(data, inline = false) {
  const loader = new GLTFLoader();
  if (inline)
    loader.register((parser) => ({
      name: 'NiwatchiInlineImages',
      beforeRoot() {
        // Decode via HTMLImageElement, avoiding ImageBitmapLoader's fetch/blob.
        parser.textureLoader = new TextureLoader(loader.manager);
        return Promise.all(parser.json.images.map((image) => inlineImage(parser, image)));
      },
    }));
  const gltf = await loader.parseAsync(data, '');
  // Three.js can resolve the scene even when individual textures failed.
  const textures = await gltf.parser.getDependencies('texture');
  if (textures.length !== 6 || textures.some((map) => !map?.image)) throw Error('Missing Niwatchi textures');
  return gltf;
}
