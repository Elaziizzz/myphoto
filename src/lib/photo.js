export const PW = 1080;
export const PH = 810;

/** Potong tengah jadi 4:3, sama seperti yang terlihat di layar kamera. */
export function toPhoto(source, w, h, mirror = false) {
  const c = document.createElement('canvas');
  c.width = PW;
  c.height = PH;
  const ctx = c.getContext('2d');
  const scale = Math.max(PW / w, PH / h);
  const sw = PW / scale;
  const sh = PH / scale;
  if (mirror) {
    ctx.translate(PW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, PW, PH);
  return { id: crypto.randomUUID(), canvas: c, url: c.toDataURL('image/jpeg', 0.75) };
}

export async function fileToImage(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
