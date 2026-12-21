import { readFile } from "node:fs/promises";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export async function loadCharacter(file = "character.glb") {
  const data = await readFile(new URL("../../public/models/" + file, import.meta.url));
  const gltf = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)));
  // Node has no DOM image decoder. Test the GLB buffer and skin here, and
  // exercise the actual embedded PBR images in the browser test.
  globalThis.self ??= globalThis;
  globalThis.createImageBitmap ??= async (blob) => ({ width: 256, height: 256, size: blob.size });
  const model = await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    "",
  );
  return { model, gltf };
}
