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
    poster1: '/frames/doom-poster-1.jpg',
    poster2: '/frames/doom-poster-2.jpg',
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
  film: {
    colors: ['#1a1410', '#0b0807'],
    frame: '#e8b04b',
    background(ctx) {
      // Deep warm analog film base
      const g = ctx.createLinearGradient(0, 0, STRIP_W, STRIP_H);
      g.addColorStop(0, '#1d1611');
      g.addColorStop(0.5, '#120e0b');
      g.addColorStop(1, '#090706');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, STRIP_W, STRIP_H);

      // Subtle warm vintage film grain speckles
      const r = rng(35);
      ctx.save();
      for (let i = 0; i < 420; i++) {
        const x = r() * STRIP_W;
        const y = r() * STRIP_H;
        const a = 0.04 + r() * 0.08;
        ctx.fillStyle = r() > 0.5 ? `rgba(255, 224, 170, ${a})` : `rgba(0, 0, 0, ${a + 0.05})`;
        ctx.fillRect(x, y, 2 + r() * 3, 2 + r() * 3);
      }
      ctx.restore();

      // Realistic rounded 35mm sprocket holes along left & right edges
      const holeW = 34;
      const holeH = 52;
      const holeGap = 96;
      ctx.save();
      for (let y = 36; y < STRIP_H - 36; y += holeGap) {
        [13, STRIP_W - 13 - holeW].forEach((x) => {
          ctx.fillStyle = '#050404';
          ctx.strokeStyle = 'rgba(232, 176, 75, 0.25)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(x, y, holeW, holeH, 10);
          ctx.fill();
          ctx.stroke();

          // Tiny inner light-catch highlight for tactile depth
          ctx.fillStyle = 'rgba(255, 232, 185, 0.12)';
          ctx.fillRect(x + 6, y + 6, holeW - 12, 5);
        });
      }
      ctx.restore();

      // Subtle warm edge rails between sprockets and photo column
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 176, 75, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(54, 0); ctx.lineTo(54, STRIP_H);
      ctx.moveTo(STRIP_W - 54, 0); ctx.lineTo(STRIP_W - 54, STRIP_H);
      ctx.stroke();
      ctx.restore();
    },
    header(ctx) {
      trackedText(ctx, 'KODAK  400  •  SAFETY FILM', 120, 30, '700 30px "Courier New", monospace', 6, '#e8b04b');
      trackedText(ctx, '35MM ARCHIVE', 248, 108, '900 108px "Courier New", Georgia, serif', 6, '#f7e6c4', {
        shadowColor: 'rgba(232, 176, 75, 0.35)',
        shadowBlur: 18,
      });
      trackedText(ctx, '▸ EXP 36   ISO 400   DAYLIGHT ▸', 330, 30, '700 30px "Courier New", monospace', 4, '#d9963b');
      ctx.fillStyle = 'rgba(232, 176, 75, 0.4)';
      ctx.fillRect(90, 368, STRIP_W - 180, 3);
    },
    frameSlot(ctx, x, y, w, h, i) {
      ctx.save();
      ctx.strokeStyle = '#f2dca9';
      ctx.lineWidth = 6;
      ctx.strokeRect(x, y, w, h);

      // Subtle vintage viewfinder corner marks inside film frame
      ctx.strokeStyle = 'rgba(242, 220, 169, 0.65)';
      ctx.lineWidth = 3;
      const m = 28;
      [[x + 18, y + 18, 1, 1], [x + w - 18, y + 18, -1, 1], [x + 18, y + h - 18, 1, -1], [x + w - 18, y + h - 18, -1, -1]]
        .forEach(([cx, cy, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(cx + dx * m, cy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + dy * m);
          ctx.stroke();
        });

      // Authentic film frame numbering tucked in the gap below each photo
      ctx.font = '700 24px "Courier New", monospace';
      ctx.fillStyle = '#e8b04b';
      ctx.textAlign = 'left';
      ctx.fillText(`▸ 0${i + 1}A`, x + 12, y + h + 30);
      ctx.textAlign = 'right';
      ctx.fillText(`MYPHOTO 400`, x + w - 12, y + h + 30);
      ctx.restore();
    },
    footer(ctx, caption) {
      ctx.save();
      ctx.fillStyle = 'rgba(232, 176, 75, 0.45)';
      ctx.fillRect(100, 3080, STRIP_W - 200, 2);

      // Classic orange quartz camera date-stamp look
      ctx.fillStyle = '#ff8c3a';
      ctx.shadowColor = 'rgba(255, 110, 30, 0.7)';
      ctx.shadowBlur = 14;
      ctx.textAlign = 'center';
      ctx.font = '700 44px "Courier New", monospace';
      const d = new Date();
      const stamp = `'${String(d.getFullYear()).slice(-2)}  ${String(d.getMonth() + 1).padStart(2, '0')}  ${String(d.getDate()).padStart(2, '0')}`;
      ctx.fillText(stamp, STRIP_W / 2, 3168);
      ctx.restore();

      const capText = (caption || '').trim();
      if (capText) {
        text(ctx, capText, 3290, 74, '#f7e6c4', 'Georgia, serif', 'italic 400');
      }
      trackedText(ctx, 'DEVELOPED BY MYPHOTO LAB', 3412, 28, '700 28px "Courier New", monospace', 5, '#e8b04b');
      trackedText(ctx, 'ROLL #026  •  FRAME 01—03', 3480, 24, '700 24px "Courier New", monospace', 4, 'rgba(247, 230, 196, 0.65)');
    },
    ink: '#f7e6c4',
  },
  newspaper: {
    colors: ['#f3ecdc', '#e1d5bc'],
    frame: '#1d1a16',
    background(ctx) {
      fill(ctx, ...this.colors);
      // Fine newsprint paper grain
      const r = rng(1889);
      ctx.save();
      for (let i = 0; i < 650; i++) {
        const x = r() * STRIP_W;
        const y = r() * STRIP_H;
        ctx.fillStyle = r() > 0.45 ? 'rgba(60, 48, 32, 0.06)' : 'rgba(255, 252, 242, 0.16)';
        ctx.fillRect(x, y, 2 + r() * 4, 2 + r() * 4);
      }
      // Subtle ink editorial border around whole strip
      ctx.strokeStyle = 'rgba(29, 26, 22, 0.25)';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, STRIP_W - 48, STRIP_H - 48);
      ctx.restore();
    },
    header(ctx) {
      const date = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
      ctx.fillStyle = '#1d1a16';
      ctx.fillRect(60, 74, STRIP_W - 120, 8);
      ctx.fillRect(60, 88, STRIP_W - 120, 2);
      trackedText(ctx, `VOL. 26  •  ${date}  •  SPECIAL PRINT`, 132, 26, '700 26px Georgia, serif', 3, '#3b352c');
      ctx.fillRect(60, 152, STRIP_W - 120, 3);
      text(ctx, 'THE DAILY', 284, 146, '#181512', 'Georgia, "Times New Roman", serif', 900);
      ctx.fillRect(60, 320, STRIP_W - 120, 3);
      trackedText(ctx, '★  MEMORIES WORTH PRINTING  ★', 366, 28, 'italic 700 28px Georgia, serif', 5, '#3b352c');
      ctx.fillRect(60, 386, STRIP_W - 120, 6);
    },
    frameSlot(ctx, x, y, w, h, i) {
      ctx.save();
      ctx.strokeStyle = '#1d1a16';
      ctx.lineWidth = 8;
      ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = '#f3ecdc';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
      ctx.font = 'italic 700 22px Georgia, serif';
      ctx.fillStyle = '#3b352c';
      ctx.textAlign = 'left';
      ctx.fillText(`Fig. ${i + 1}`, x + 4, y + h + 29);
      ctx.textAlign = 'right';
      ctx.fillText('ARCHIVAL EDITION', x + w - 4, y + h + 29);
      ctx.restore();
    },
    footer(ctx, caption) {
      ctx.fillStyle = '#1d1a16';
      ctx.fillRect(60, 3030, STRIP_W - 120, 6);
      ctx.fillRect(60, 3044, STRIP_W - 120, 2);
      const capText = (caption || 'Special Moments').trim();
      text(ctx, capText.toUpperCase(), 3168, 76, '#181512', 'Georgia, "Times New Roman", serif', 900);
      trackedText(ctx, 'EXTRA! EXTRA! READ ALL ABOUT TONIGHT', 3250, 26, 'italic 700 26px Georgia, serif', 3, '#4a4236');
      ctx.fillRect(140, 3308, STRIP_W - 280, 2);
      // Decorative vintage barcode lines
      const r = rng(2026);
      let bx = STRIP_W / 2 - 190;
      for (let i = 0; i < 42; i++) {
        const bw = 2 + Math.floor(r() * 7);
        ctx.fillStyle = '#1d1a16';
        ctx.fillRect(bx, 3348, bw, 74);
        bx += bw + 2 + Math.floor(r() * 5);
        if (bx > STRIP_W / 2 + 190) break;
      }
      trackedText(ctx, 'PUBLISHED BY MYPHOTO PRESS  •  NO. 0026', 3500, 24, '700 24px Georgia, serif', 4, '#2d2822');
    },
    ink: '#1d1a16',
  },
  polaroid: {
    colors: ['#eaf4ff', '#d4e8ff'],
    frame: '#ffffff',
    background(ctx) {
      // Soft Korean-style sky gingham check background
      ctx.fillStyle = '#f2f8ff';
      ctx.fillRect(0, 0, STRIP_W, STRIP_H);
      const sq = 60;
      ctx.fillStyle = 'rgba(130, 186, 255, 0.22)';
      for (let y = 0; y < STRIP_H; y += sq * 2) ctx.fillRect(0, y, STRIP_W, sq);
      for (let x = 0; x < STRIP_W; x += sq * 2) ctx.fillRect(x, 0, sq, STRIP_H);

      // Cute floating pastel cloud-stars & dots
      const r = rng(12);
      for (let i = 0; i < 48; i++) {
        const x = r() * STRIP_W;
        const y = r() * STRIP_H;
        const s = 10 + r() * 20;
        ctx.fillStyle = ['#ffffff', '#98cbff', '#ffb6d5', '#ffe182'][i % 4];
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(x, y, s * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    header(ctx) {
      // Soft pill badge
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(54, 114, 196, 0.18)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.beginPath();
      ctx.roundRect(240, 108, STRIP_W - 480, 196, 98);
      ctx.fill();
      ctx.restore();

      trackedText(ctx, '♡  SNAP DAY  ♡', 184, 30, '800 30px system-ui, sans-serif', 8, '#5394e6');
      text(ctx, 'my day', 268, 92, '#245291', 'Georgia, serif', 'italic 700');
    },
    frameSlot(ctx, x, y, w, h) {
      ctx.save();
      ctx.shadowColor = 'rgba(36, 82, 145, 0.22)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 22;
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
      ctx.strokeStyle = '#b9d8ff';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 11, y + 11, w - 22, h - 22);
    },
    footer(ctx, caption) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowColor = 'rgba(36, 82, 145, 0.14)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.roundRect(140, 3068, STRIP_W - 280, 376, 40);
      ctx.fill();
      ctx.restore();

      // Tiny pastel heart trio
      const cols = ['#7ab8ff', '#ff99c2', '#ffd666'];
      cols.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(STRIP_W / 2 + (i - 1) * 44, 3136, 12, 0, Math.PI * 2);
        ctx.fill();
      });
      const capText = (caption || 'sweet memories').trim();
      text(ctx, capText, 3260, 82, '#245291', 'Georgia, serif', 'italic 600');
      const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      trackedText(ctx, date.toUpperCase(), 3340, 30, '700 30px system-ui, sans-serif', 5, '#5b8fd4');
      trackedText(ctx, 'MYPHOTO CLOUD', 3404, 28, '800 28px system-ui, sans-serif', 8, '#87b3eb');
    },
    ink: '#245291',
  },
  sunset: {
    colors: ['#1e0836', '#e84871'],
    frame: '#3df5ff',
    background(ctx) {
      // 80s synthwave dusk gradient
      const g = ctx.createLinearGradient(0, 0, 0, STRIP_H);
      g.addColorStop(0, '#14062b');
      g.addColorStop(0.2, '#4d145c');
      g.addColorStop(0.48, '#b8286f');
      g.addColorStop(0.75, '#f26565');
      g.addColorStop(0.92, '#ffab5e');
      g.addColorStop(1, '#1d0736');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, STRIP_W, STRIP_H);

      // Starfield in the top sky
      const r = rng(80);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 85; i++) {
        const x = r() * STRIP_W;
        const y = r() * 750;
        ctx.globalAlpha = 0.25 + r() * 0.7;
        ctx.fillRect(x, y, 3, 3);
      }
      ctx.globalAlpha = 1;

      // Retro striped synthwave sun glowing behind the header
      ctx.save();
      const sunX = STRIP_W / 2, sunY = 270, sunR = 190;
      const sg = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
      sg.addColorStop(0, '#fff49c');
      sg.addColorStop(0.45, '#ff8d4d');
      sg.addColorStop(1, '#ff2d95');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Perspective neon cyan grid at bottom horizon
      ctx.save();
      ctx.fillStyle = '#180533';
      ctx.fillRect(0, 3030, STRIP_W, STRIP_H - 3030);
      ctx.strokeStyle = 'rgba(61, 245, 255, 0.45)';
      ctx.lineWidth = 3;
      const hy = 3030;
      for (let i = 0; i <= 8; i++) {
        const y = hy + Math.pow(i / 8, 1.8) * (STRIP_H - hy);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(STRIP_W, y); ctx.stroke();
      }
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(STRIP_W / 2 + i * 70, hy);
        ctx.lineTo(STRIP_W / 2 + i * 240, STRIP_H);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ff59b8';
      ctx.shadowColor = '#ff2d95';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(STRIP_W, hy); ctx.stroke();
      ctx.restore();
    },
    header(ctx) {
      trackedText(ctx, 'SUNSET TAPE', 218, 128, 'italic 900 128px Impact, sans-serif', 8, (c) => {
        const g = c.createLinearGradient(0, -108, 0, 8);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, '#72f7ff');
        g.addColorStop(0.55, '#2b245e');
        g.addColorStop(1, '#ff77cf');
        return g;
      }, {
        strokeStyle: '#1b0736',
        lineWidth: 14,
        shadowColor: 'rgba(255, 56, 160, 0.85)',
        shadowBlur: 28,
      });
      trackedText(ctx, 'NIGHT DRIVE  •  1986', 324, 38, '800 38px system-ui, sans-serif', 12, '#fff5a6', {
        shadowColor: '#ff2d95',
        shadowBlur: 18,
      });
    },
    frameSlot(ctx, x, y, w, h) {
      ctx.save();
      ctx.shadowColor = 'rgba(61, 245, 255, 0.72)';
      ctx.shadowBlur = 24;
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, '#3df5ff');
      g.addColorStop(0.5, '#ff4ec3');
      g.addColorStop(1, '#ffe873');
      ctx.strokeStyle = g;
      ctx.lineWidth = 10;
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    },
    footer(ctx, caption) {
      const capText = (caption || 'golden hour').trim();
      text(ctx, capText, 3230, 84, '#fff6b8', 'Georgia, serif', 'italic 700');
      const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      trackedText(ctx, date.toUpperCase(), 3328, 34, '700 34px system-ui, sans-serif', 6, '#7af7ff', {
        shadowColor: '#3df5ff',
        shadowBlur: 14,
      });
      trackedText(ctx, 'MYPHOTO FM', 3454, 44, 'italic 900 44px system-ui, sans-serif', 10, '#ff77cf', {
        shadowColor: '#ff2d95',
        shadowBlur: 18,
      });
    },
    ink: '#fff6b8',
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

export const POSTER_W = 1920;
export const POSTER_H = 2400; // 4:5 IG feed / flyer digital

const POSTER_META = {
  newyear: { title: 'NEW YEAR 2027', sub: 'LIMITED EDITION', dark: true, accent: '#f6c95c', ink: '#ffffff', bg: ['#0b1030', '#3b1452'] },
  doom: { title: 'DOOMSDAY', sub: 'PHOTO STRIPS', dark: true, accent: '#54f29a', ink: '#e8fff2', bg: ['#020805', '#0a2d1b'] },
  film: { title: '35MM ARCHIVE', sub: 'KODAK 400 • ANALOG STRIP', dark: true, accent: '#e8b04b', ink: '#f7e6c4', bg: ['#1a1410', '#090706'] },
  newspaper: { title: 'THE DAILY', sub: 'SPECIAL PRINT EDITION', dark: false, accent: '#1d1a16', ink: '#1d1a16', bg: ['#f3ecdc', '#ded2b8'] },
  polaroid: { title: 'my day', sub: 'SNAP DAY • SWEET MEMORIES', dark: false, accent: '#4d8fe3', ink: '#245291', bg: ['#eaf4ff', '#cce4ff'] },
  sunset: { title: 'SUNSET TAPE', sub: 'NIGHT DRIVE • 1986', dark: true, accent: '#3df5ff', ink: '#fff6b8', bg: ['#1a0630', '#d9486b'] },
  classic: { title: 'myphoto', sub: 'CLASSIC EDITION', dark: false, accent: '#16141c', ink: '#16141c', bg: ['#ffffff', '#ece9e1'] },
  y2k: { title: '✿ besties ✿', sub: 'Y2K PINK EDITION', dark: false, accent: '#a32a66', ink: '#a32a66', bg: ['#ffc8e2', '#c8d6ff'] },
};

function drawFeatheredImage(ctx, img, sx, sy, sw, sh, dx, dy, dw, dh, edges = {}) {
  const off = document.createElement('canvas');
  off.width = dw;
  off.height = dh;
  const octx = off.getContext('2d');
  octx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
  octx.globalCompositeOperation = 'destination-in';
  if (edges.left) {
    const g = octx.createLinearGradient(0, 0, dw * edges.left, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, dw, dh);
  }
  if (edges.bottom) {
    const g = octx.createLinearGradient(0, dh * (1 - edges.bottom), 0, dh);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, dw, dh);
  }
  if (edges.right) {
    const g = octx.createLinearGradient(dw * (1 - edges.right), 0, dw, 0);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, dw, dh);
  }
  if (edges.top) {
    const g = octx.createLinearGradient(0, 0, 0, dh * edges.top);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, dw, dh);
  }
  ctx.drawImage(off, dx, dy);
}

function drawTiltedStrip(ctx, strip, cx, cy, sw, sh, deg, alpha = 1, border = null) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 24;
  ctx.drawImage(strip, -sw / 2, -sh / 2, sw, sh);
  if (border) {
    ctx.shadowBlur = 20;
    ctx.shadowColor = border;
    ctx.strokeStyle = border;
    ctx.lineWidth = 4;
    ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
  }
  ctx.restore();
}

/** Layout Poster / Flyer digital (1920x2400, rasio 4:5 IG). */
export function toPoster({ strip, themeId, caption, assets }) {
  const meta = POSTER_META[themeId] ?? POSTER_META.classic;
  const c = document.createElement('canvas');
  c.width = POSTER_W;
  c.height = POSTER_H;
  const ctx = c.getContext('2d');
  const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();

  if (themeId === 'doom') {
    // Base deep emerald-obsidian gradient
    const base = ctx.createRadialGradient(1180, 760, 120, POSTER_W / 2, POSTER_H / 2, 1650);
    base.addColorStop(0, '#0f3b23');
    base.addColorStop(0.55, '#05160d');
    base.addColorStop(1, '#020604');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, POSTER_W, POSTER_H);

    // Subtle secondary cast poster blended on lower-left background
    if (assets?.poster2) {
      const p2 = assets.poster2;
      const pw = p2.naturalWidth || p2.width;
      const ph = p2.naturalHeight || p2.height;
      ctx.save();
      ctx.globalAlpha = 0.28;
      drawFeatheredImage(ctx, p2, 0, 0, pw, Math.round(ph * 0.88), -120, 620, 1180, 1550, {
        right: 0.55,
        top: 0.28,
        bottom: 0.32,
      });
      ctx.restore();
    }

    // Hero Doctor Doom full-body poster standing dramatically on the right side
    if (assets?.poster1) {
      const p1 = assets.poster1;
      const pw = p1.naturalWidth || p1.width;
      const ph = p1.naturalHeight || p1.height;
      ctx.save();
      drawFeatheredImage(ctx, p1, 0, 0, pw, Math.round(ph * 0.88), 660, 20, 1360, 1820, {
        left: 0.42,
        bottom: 0.32,
      });
      ctx.restore();
    }

    // Atmospheric emerald lightning veil across outer edges
    if (assets?.bg) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.38;
      ctx.drawImage(assets.bg, 0, 0, POSTER_W, POSTER_H);
      ctx.restore();
    }

    // Soft readability vignette left-top and bottom
    const topFade = ctx.createLinearGradient(0, 0, 0, 680);
    topFade.addColorStop(0, 'rgba(2, 7, 5, 0.82)');
    topFade.addColorStop(0.65, 'rgba(2, 7, 5, 0.35)');
    topFade.addColorStop(1, 'rgba(2, 7, 5, 0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, POSTER_W, 680);

    const botFade = ctx.createLinearGradient(0, 1860, 0, POSTER_H);
    botFade.addColorStop(0, 'rgba(2, 6, 4, 0)');
    botFade.addColorStop(0.42, 'rgba(2, 6, 4, 0.78)');
    botFade.addColorStop(1, 'rgba(1, 4, 3, 0.96)');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, 1860, POSTER_W, POSTER_H - 1860);

    // Top-left Avengers: Doomsday logo + subtitle
    if (assets?.logo) {
      const logo = assets.logo;
      const lw = logo.naturalWidth || logo.width;
      const lh = logo.naturalHeight || logo.height;
      const drawW = 880;
      const drawH = Math.round(drawW * (lh / lw));
      ctx.save();
      ctx.shadowColor = 'rgba(56, 255, 146, 0.48)';
      ctx.shadowBlur = 32;
      ctx.drawImage(logo, 90, 74, drawW, drawH);
      ctx.restore();
    }

    ctx.save();
    ctx.font = '800 42px system-ui, "Segoe UI", sans-serif';
    ctx.fillStyle = '#d6ffe6';
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 16;
    ctx.fillText('P H O T O   S T R I P', 102, 480);
    const bar = ctx.createLinearGradient(102, 0, 740, 0);
    bar.addColorStop(0, '#68ffa6');
    bar.addColorStop(1, 'rgba(104,255,166,0)');
    ctx.fillStyle = bar;
    ctx.fillRect(102, 502, 638, 4);
    ctx.restore();

    // Featured tilted photo strip on left-center (unobstructed from Dr. Doom on right!)
    drawTiltedStrip(ctx, strip, 505, 1320, 505, 1515, -3.5, 1, 'rgba(90, 255, 158, 0.75)');

    // Circular Doom medallion badge floating cleanly at bottom-right
    if (assets?.emblem) {
      const size = 270;
      const cx = 1665;
      const cy = 1975;
      const rad = size / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 2, 0, Math.PI * 2);
      ctx.fillStyle = '#04120a';
      ctx.shadowColor = 'rgba(56, 255, 146, 0.75)';
      ctx.shadowBlur = 34;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(assets.emblem, cx - rad, cy - rad, size, size);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 1, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(130, 255, 184, 0.85)';
      ctx.stroke();
      ctx.restore();
    }

    // Bottom flyer caption + date + credit
    ctx.save();
    ctx.textAlign = 'left';
    const capText = (caption || 'our moments').trim();
    ctx.font = 'italic 600 68px Georgia, serif';
    ctx.fillStyle = '#e8fff2';
    ctx.shadowColor = 'rgba(0,0,0,0.95)';
    ctx.shadowBlur = 18;
    ctx.fillText(capText, 102, 2248);
    ctx.font = '700 32px system-ui, sans-serif';
    ctx.fillStyle = '#75ffac';
    ctx.fillText(`LIMITED EDITION  •  ${date}  •  MYPHOTO`, 102, 2314);
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(202, 240, 218, 0.7)';
    ctx.fillText('12.18.26 IS DOOMSDAY', 102, 2358);
    ctx.restore();
    return c;
  }

  // Generic gorgeous 4:5 flyer layout for all other 7 themes
  const bg = ctx.createLinearGradient(0, 0, POSTER_W, POSTER_H);
  bg.addColorStop(0, meta.bg[0]);
  bg.addColorStop(1, meta.bg[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  // Subtle decorative background pattern matching theme vibe
  if (themeId === 'polaroid') {
    const sq = 72;
    ctx.fillStyle = 'rgba(130, 186, 255, 0.2)';
    for (let y = 0; y < POSTER_H; y += sq * 2) ctx.fillRect(0, y, POSTER_W, sq);
    for (let x = 0; x < POSTER_W; x += sq * 2) ctx.fillRect(x, 0, sq, POSTER_H);
  } else if (themeId === 'film') {
    const r = rng(99);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(255, 220, 160, ${0.03 + r() * 0.06})`;
      ctx.fillRect(r() * POSTER_W, r() * POSTER_H, 3, 3);
    }
    for (let y = 30; y < POSTER_H - 30; y += 98) {
      [26, POSTER_W - 72].forEach((x) => {
        ctx.fillStyle = '#050404';
        ctx.strokeStyle = 'rgba(232,176,75,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, 46, 56, 10);
        ctx.fill();
        ctx.stroke();
      });
    }
  } else if (themeId === 'newspaper') {
    ctx.strokeStyle = 'rgba(29,26,22,0.24)';
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, POSTER_W - 84, POSTER_H - 84);
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, POSTER_W - 116, POSTER_H - 116);
  } else if (themeId === 'sunset') {
    ctx.save();
    const hy = 1860;
    ctx.fillStyle = '#180533';
    ctx.fillRect(0, hy, POSTER_W, POSTER_H - hy);
    ctx.strokeStyle = 'rgba(61,245,255,0.4)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 7; i++) {
      const y = hy + Math.pow(i / 7, 1.7) * (POSTER_H - hy);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(POSTER_W, y); ctx.stroke();
    }
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(POSTER_W / 2 + i * 95, hy);
      ctx.lineTo(POSTER_W / 2 + i * 320, POSTER_H);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Top flyer header
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = meta.accent;
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillText(meta.sub, POSTER_W / 2, 132);
  ctx.fillStyle = meta.ink;
  ctx.font = themeId === 'newspaper' || themeId === 'polaroid' || themeId === 'classic'
    ? 'italic 900 124px Georgia, serif'
    : '900 116px Impact, "Arial Black", sans-serif';
  ctx.fillText(meta.title, POSTER_W / 2, 266);
  ctx.restore();

  // Dual fanned strips centerpiece (super aesthetic for IG/Gallery!)
  drawTiltedStrip(ctx, strip, 730, 1210, 505, 1515, -7, 0.92, meta.dark ? meta.accent : null);
  drawTiltedStrip(ctx, strip, 1180, 1245, 535, 1605, 4.5, 1, meta.dark ? meta.accent : null);

  // Bottom flyer caption + date
  ctx.save();
  ctx.textAlign = 'center';
  const capText = (caption || 'our moments').trim();
  ctx.fillStyle = meta.ink;
  ctx.font = 'italic 600 72px Georgia, serif';
  ctx.fillText(capText, POSTER_W / 2, 2196);
  ctx.fillStyle = meta.accent;
  ctx.font = '700 32px system-ui, sans-serif';
  ctx.fillText(`${date}  •  MYPHOTO`, POSTER_W / 2, 2274);
  ctx.restore();
  return c;
}
