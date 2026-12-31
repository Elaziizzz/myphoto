export const FILTERS = [
  { id: 0, name: 'Asli' },
  { id: 1, name: 'B&W' },
  { id: 2, name: 'Sepia' },
  { id: 3, name: 'Vintage' },
  { id: 4, name: 'Cool' },
];

let wasm;
function load() {
  wasm ??= fetch('/filter.wasm')
    .then((r) => r.arrayBuffer())
    .then((b) => WebAssembly.instantiate(b))
    .then((r) => r.instance.exports);
  return wasm;
}

/** Jalankan filter Rust (WebAssembly) pada salinan canvas. */
export async function applyFilter(src, mode) {
  if (!mode) return src;
  const { memory, alloc, dealloc, apply } = await load();
  const out = document.createElement('canvas');
  out.width = src.width;
  out.height = src.height;
  const ctx = out.getContext('2d');
  ctx.drawImage(src, 0, 0);
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const len = img.data.length;
  const ptr = alloc(len);
  new Uint8Array(memory.buffer, ptr, len).set(img.data);
  apply(ptr, len, mode);
  img.data.set(new Uint8Array(memory.buffer, ptr, len));
  dealloc(ptr, len);
  ctx.putImageData(img, 0, 0);
  return out;
}
