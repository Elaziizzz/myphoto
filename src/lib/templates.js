import { PW, PH } from './photo.js';

export const STRIP_W = 1200;
export const STRIP_H = 3600; // 2x6 inci @600dpi
const PAD = 60;
const TOP = 420;
const GAP = 44;

// angka acak yang selalu sama, supaya dekorasi tidak berubah tiap render
function rng(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function text(ctx, str, y, size, color, font = 'system-ui, sans-serif', weight = 800) {
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(str, STRIP_W / 2, y, STRIP_W - 120);
}

function trackedText(ctx, str, y, size, font, tracking, fill, options = {}) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const chars = [...str];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  let total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  const maxW = STRIP_W - 140;
  let scale = 1;
  if (total > maxW) {
    scale = maxW / total;
    total = maxW;
  }
  ctx.translate(STRIP_W / 2, y);
  ctx.scale(scale, 1);
  let x = -total / (2 * scale);
  if (options.shadowColor) {
    ctx.shadowColor = options.shadowColor;
    ctx.shadowBlur = options.shadowBlur ?? 24;
    ctx.shadowOffsetY = options.shadowOffsetY ?? 0;
  }
  if (options.strokeStyle) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = options.lineWidth ?? 10;
    ctx.strokeStyle = options.strokeStyle;
    chars.forEach((ch, i) => {
      ctx.strokeText(ch, x, 0);
      x += widths[i] + tracking;
    });
    x = -total / (2 * scale);
  }
  if (options.shadowBlur2) {
    ctx.shadowColor = options.shadowColor2 ?? options.shadowColor;
    ctx.shadowBlur = options.shadowBlur2;
    ctx.shadowOffsetY = 0;
  }
  ctx.fillStyle = typeof fill === 'function' ? fill(ctx) : fill;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, x, 0);
    x += widths[i] + tracking;
  });
  ctx.restore();
}

function fill(ctx, a, b) {
  const g = ctx.createLinearGradient(0, 0, STRIP_W, STRIP_H);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STRIP_W, STRIP_H);
}

const THEME_ASSETS = {
  doom: {
    bg: '/frames/doom-bg.jpg',
    logo: '/frames/doom-logo.png',
    emblem: '/frames/doom-emblem.png',
  },
};

const assetCache = new Map();

function loadImage(src) {
  if (!assetCache.has(src)) {
    const p = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    assetCache.set(src, p);
  }
  return assetCache.get(src);
}

export async function loadThemeAssets(themeId) {
  const spec = THEME_ASSETS[themeId];
  if (!spec) return null;
  const entries = await Promise.all(
    Object.entries(spec)
      .filter(([, src]) => Boolean(src))
      .map(async ([k, src]) => [k, await loadImage(src)])
  );
  return Object.fromEntries(entries);
}

function drawDoomDiamond(ctx, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = '#3cff8e';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.78, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.78, 0);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -size, 0, size);
  g.addColorStop(0, '#092718');
  g.addColorStop(0.5, '#195a38');
  g.addColorStop(1, '#04120b');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7dffb3';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -size * 0.45);
  ctx.lineTo(size * 0.34, 0);
  ctx.lineTo(0, size * 0.45);
  ctx.lineTo(-size * 0.34, 0);
  ctx.closePath();
  ctx.fillStyle = '#c8ffe0';
  ctx.fill();
  ctx.restore();
}

function drawDoomPhotoFrame(ctx, x, y, w, h) {
  // Outer emerald neon aura + thin chrome bevel
  ctx.save();
  ctx.shadowColor = 'rgba(56, 255, 146, 0.72)';
  ctx.shadowBlur = 28;
  const borderGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  borderGrad.addColorStop(0, '#9dffc7');
  borderGrad.addColorStop(0.28, '#2cd875');
  borderGrad.addColorStop(0.5, '#0b4426');
  borderGrad.addColorStop(0.75, '#42f28e');
  borderGrad.addColorStop(1, '#d2ffe6');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();

  // Sharp inner silver-mint hairline
  ctx.save();
  ctx.strokeStyle = 'rgba(218, 255, 234, 0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);

  // Angular metallic corner brackets
  const arm = 48;
  const o = 10;
  ctx.lineWidth = 6;
  ctx.lineCap = 'square';
  const bracketGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  bracketGrad.addColorStop(0, '#f1f7f4');
  bracketGrad.addColorStop(0.5, '#68f2a2');
  bracketGrad.addColorStop(1, '#d6e3dd');
  ctx.strokeStyle = bracketGrad;
  ctx.shadowColor = '#2ef583';
  ctx.shadowBlur = 12;

  const corners = [
    [x - o, y - o, 1, 1],
    [x + w + o, y - o, -1, 1],
    [x - o, y + h + o, 1, -1],
    [x + w + o, y + h + o, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * arm, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * arm);
    ctx.stroke();
  });
  ctx.restore();
}

export const THEMES = {
  newyear: {
    colors: ['#0b1030', '#3b1452'],
    frame: '#f6c95c',
    background(ctx) {
      fill(ctx, ...this.colors);
      const r = rng(2027);
      for (let i = 0; i < 26; i++) {
        const x = r() * STRIP_W, y = r() * STRIP_H, size = 40 + r() * 90;
        ctx.strokeStyle = ['#f6c95c', '#ff6fa5', '#6fe0ff'][i % 3];
        ctx.lineWidth = 6;
        for (let a = 0; a < 12; a++) {
          const t = (a / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(t) * size * 0.4, y + Math.sin(t) * size * 0.4);
          ctx.lineTo(x + Math.cos(t) * size, y + Math.sin(t) * size);
          ctx.stroke();
        }
      }
    },
    header(ctx) {
      text(ctx, 'HAPPY NEW YEAR', 160, 96, '#ffffff');
      text(ctx, '2027', 340, 190, '#f6c95c', 'Georgia, serif');
    },
    ink: '#ffffff',
  },
  doom: {
    colors: ['#020705', '#0a331d'],
    frame: '#49f28d',
    background(ctx, assets) {
      // Base deep emerald-obsidian gradient
      const base = ctx.createLinearGradient(0, 0, 0, STRIP_H);
      base.addColorStop(0, '#020705');
      base.addColorStop(0.18, '#082616');
      base.addColorStop(0.5, '#030d08');
      base.addColorStop(0.84, '#092e1b');
      base.addColorStop(1, '#020604');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, STRIP_W, STRIP_H);

      // Cinematic storm texture seamlessly covering top, middle edges, and bottom
      if (assets?.bg) {
        const bg = assets.bg;
        const bw = bg.naturalWidth || bg.width;
        const bh = bg.naturalHeight || bg.height;
        const drawH = Math.round(STRIP_W * (bh / bw)); // ~2133px for 756x1344

        // Top section (full richness)
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.drawImage(bg, 0, 0, STRIP_W, drawH);
        ctx.restore();

        // Bottom section blended upward via lighten so lightning veins never create a seam
        ctx.save();
        ctx.globalCompositeOperation = 'lighten';
        ctx.globalAlpha = 0.92;
        ctx.drawImage(bg, 0, STRIP_H - drawH, STRIP_W, drawH);
        ctx.restore();
      }

      // Dramatic emerald aura blooms (behind logo & behind bottom emblem)
      const blooms = [
        [STRIP_W / 2, 195, 560, 'rgba(42, 232, 122, 0.22)'],
        [120, 1650, 420, 'rgba(32, 210, 108, 0.14)'],
        [STRIP_W - 120, 1750, 440, 'rgba(32, 210, 108, 0.14)'],
        [STRIP_W / 2, 3175, 420, 'rgba(54, 245, 134, 0.3)'],
      ];
      blooms.forEach(([x, y, rad, col]) => {
        const g = ctx.createRadialGradient(x, y, 20, x, y, rad);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      });

      // Subtle glowing embers (let doom-bg.jpg's photorealistic lightning veins shine cleanly)
      const r = rng(77);
      ctx.save();
      for (let i = 0; i < 65; i++) {
        const x = r() * STRIP_W;
        const y = r() * STRIP_H;
        // Keep embers mostly around top, bottom, and outer border edges
        if (y > 410 && y < 2940 && x > 70 && x < STRIP_W - 70) continue;
        const size = 2 + r() * 5;
        ctx.fillStyle = r() > 0.35 ? 'rgba(130, 255, 184, 0.85)' : 'rgba(235, 255, 244, 0.9)';
        ctx.shadowColor = '#3cff8e';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
    header(ctx, assets) {
      if (assets?.logo) {
        const logo = assets.logo;
        const lw = logo.naturalWidth || logo.width;
        const lh = logo.naturalHeight || logo.height;
        const maxW = 920;
        const maxH = 310;
        const scale = Math.min(maxW / lw, maxH / lh);
        const w = lw * scale;
        const h = lh * scale;
        ctx.save();
        ctx.shadowColor = 'rgba(56, 255, 146, 0.45)';
        ctx.shadowBlur = 24;
        ctx.drawImage(logo, (STRIP_W - w) / 2, (368 - h) / 2 + 8, w, h);
        ctx.restore();
      } else {
        // Fallback if logo fails to load
        trackedText(ctx, 'DOOMSDAY', 260, 140, '900 140px Impact, sans-serif', 12, '#d8ffe8', {
          strokeStyle: '#031109',
          lineWidth: 14,
          shadowColor: 'rgba(42, 245, 128, 0.75)',
          shadowBlur: 24,
        });
      }

      // Sleek energy divider bar above Photo 1
      ctx.save();
      const bar = ctx.createLinearGradient(90, 0, STRIP_W - 90, 0);
      bar.addColorStop(0, 'rgba(84, 242, 154, 0)');
      bar.addColorStop(0.25, 'rgba(84, 242, 154, 0.75)');
      bar.addColorStop(0.5, '#e0ffed');
      bar.addColorStop(0.75, 'rgba(84, 242, 154, 0.75)');
      bar.addColorStop(1, 'rgba(84, 242, 154, 0)');
      ctx.fillStyle = bar;
      ctx.shadowColor = '#3cff8e';
      ctx.shadowBlur = 14;
      ctx.fillRect(90, 380, STRIP_W - 180, 4);
      ctx.restore();
      drawDoomDiamond(ctx, STRIP_W / 2, 382, 14);
    },
    frameSlot(ctx, x, y, w, h, i) {
      drawDoomPhotoFrame(ctx, x, y, w, h);
      if (i < 2) {
        drawDoomDiamond(ctx, STRIP_W / 2, y + h + GAP / 2, 18);
      }
    },
    footer(ctx, caption, assets) {
      // Soft dark bottom mist so footer text stays crisp
      const fade = ctx.createLinearGradient(0, 3360, 0, STRIP_H);
      fade.addColorStop(0, 'rgba(2, 7, 5, 0)');
      fade.addColorStop(0.45, 'rgba(2, 7, 5, 0.65)');
      fade.addColorStop(1, 'rgba(2, 6, 4, 0.94)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 3360, STRIP_W, STRIP_H - 3360);

      // Circular Doctor Doom emblem medallion right below Photo 3
      if (assets?.emblem) {
        const size = 396;
        const cx = STRIP_W / 2;
        const cy = 3172;
        const rad = size / 2;

        // Subtle emerald halo behind the circular coin
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 2, 0, Math.PI * 2);
        ctx.fillStyle = '#04120a';
        ctx.shadowColor = 'rgba(56, 255, 146, 0.72)';
        ctx.shadowBlur = 34;
        ctx.fill();
        ctx.restore();

        // Crisp circular clipped artwork
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(assets.emblem, cx - rad, cy - rad, size, size);
        ctx.restore();

        // Thin bright metallic-emerald outer ring
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 1, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(130, 255, 184, 0.85)';
        ctx.stroke();
        ctx.restore();
      }

      // Subtle glowing divider rule above caption
      ctx.save();
      const line = ctx.createLinearGradient(220, 0, STRIP_W - 220, 0);
      line.addColorStop(0, 'rgba(73, 242, 141, 0)');
      line.addColorStop(0.5, 'rgba(73, 242, 141, 0.75)');
      line.addColorStop(1, 'rgba(73, 242, 141, 0)');
      ctx.fillStyle = line;
      ctx.fillRect(220, 3398, STRIP_W - 440, 2);
      ctx.restore();

      const capText = (caption || '').trim();
      if (capText) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 16;
        text(ctx, capText, 3460, 62, '#e6fff0', 'Georgia, serif', 'italic 600');
        ctx.restore();
      }
      const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      trackedText(ctx, date.toUpperCase(), 3512, 28, '600 28px system-ui, sans-serif', 5, 'rgba(182, 238, 204, 0.85)', {
        shadowColor: 'rgba(0,0,0,0.9)',
        shadowBlur: 10,
      });
      trackedText(ctx, 'MYPHOTO', 3566, 36, '900 36px system-ui, sans-serif', 12, '#73ffa9', {
        shadowColor: 'rgba(42, 245, 128, 0.65)',
        shadowBlur: 18,
      });
    },
    ink: '#e8fff2',
  },
  classic: {
    colors: ['#ffffff', '#f1efe9'],
    frame: null,
    background(ctx) { fill(ctx, ...this.colors); },
    header(ctx) { text(ctx, 'myphoto', 270, 150, '#16141c', 'Georgia, serif', 'italic 700'); },
    ink: '#16141c',
  },
  y2k: {
    colors: ['#ffc2dd', '#c9d4ff'],
    frame: '#ffffff',
    background(ctx) {
      fill(ctx, ...this.colors);
      const r = rng(9);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 90; i++) {
        const x = r() * STRIP_W, y = r() * STRIP_H, s = 14 + r() * 34;
        ctx.beginPath();
        ctx.moveTo(x, y - s);
        ctx.quadraticCurveTo(x, y, x + s, y);
        ctx.quadraticCurveTo(x, y, x, y + s);
        ctx.quadraticCurveTo(x, y, x - s, y);
        ctx.quadraticCurveTo(x, y, x, y - s);
        ctx.fill();
      }
    },
    header(ctx) { text(ctx, '✿ besties ✿', 270, 140, '#a32a66'); },
    ink: '#a32a66',
  },
};

/** overlay = PNG transparan milik sendiri (1200x3600), digambar paling atas. */
export function drawStrip({ photos, themeId, caption, overlay, assets }) {
  const theme = THEMES[themeId] ?? THEMES.classic;
  const c = document.createElement('canvas');
  c.width = STRIP_W;
  c.height = STRIP_H;
  const ctx = c.getContext('2d');
  theme.background(ctx, assets);
  theme.header(ctx, assets);
  if (theme.footer) {
    // Gambar karakter / footer dulu agar foto tetap di atas dengan frame tajam
    theme.footer(ctx, caption, assets);
  }
  photos.forEach((photo, i) => {
    const y = TOP + i * (PH + GAP);
    ctx.drawImage(photo, PAD, y);
    if (theme.frameSlot) {
      theme.frameSlot(ctx, PAD, y, PW, PH, i);
    } else if (theme.frame) {
      ctx.strokeStyle = theme.frame;
      ctx.lineWidth = 12;
      ctx.strokeRect(PAD, y, PW, PH);
    }
  });
  if (!theme.footer) {
    text(ctx, caption, 3250, 90, theme.ink, 'Georgia, serif', 'italic 400');
    const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    text(ctx, date, 3360, 48, theme.ink, undefined, 400);
    text(ctx, 'myphoto', 3500, 64, theme.ink);
  }
  if (overlay) ctx.drawImage(overlay, 0, 0, STRIP_W, STRIP_H);
  return c;
}

/** Layout 4R: dua strip kembar berdampingan, tinggal dipotong tengah. */
export function toDouble(strip) {
  const c = document.createElement('canvas');
  c.width = STRIP_W * 2;
  c.height = STRIP_H;
  const ctx = c.getContext('2d');
  ctx.drawImage(strip, 0, 0);
  ctx.drawImage(strip, STRIP_W, 0);
  return c;
}
