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

function fill(ctx, a, b) {
  const g = ctx.createLinearGradient(0, 0, STRIP_W, STRIP_H);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STRIP_W, STRIP_H);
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
    colors: ['#020806', '#0d3b24'],
    frame: '#54f29a',
    background(ctx) {
      fill(ctx, ...this.colors);
      const r = rng(77);
      ctx.strokeStyle = 'rgba(84,242,154,.35)';
      ctx.fillStyle = '#54f29a';
      ctx.lineWidth = 4;
      for (let i = 0; i < 70; i++) {
        let x = r() * STRIP_W;
        const y = r() * STRIP_H;
        ctx.beginPath();
        ctx.moveTo(x, y);
        x += r() * 200 - 100;
        ctx.lineTo(x, y);
        ctx.lineTo(x + 50, y + 50);
        ctx.stroke();
        ctx.fillRect(x + 44, y + 44, 12, 12);
      }
    },
    header(ctx) {
      text(ctx, 'HERO NIGHT', 210, 160, '#e8fff2', 'Impact, "Arial Narrow", sans-serif');
      text(ctx, '— DOOM EDITION —', 330, 66, '#54f29a');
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
export function drawStrip({ photos, themeId, caption, overlay }) {
  const theme = THEMES[themeId] ?? THEMES.classic;
  const c = document.createElement('canvas');
  c.width = STRIP_W;
  c.height = STRIP_H;
  const ctx = c.getContext('2d');
  theme.background(ctx);
  theme.header(ctx);
  photos.forEach((photo, i) => {
    const y = TOP + i * (PH + GAP);
    ctx.drawImage(photo, PAD, y);
    if (theme.frame) {
      ctx.strokeStyle = theme.frame;
      ctx.lineWidth = 12;
      ctx.strokeRect(PAD, y, PW, PH);
    }
  });
  text(ctx, caption, 3250, 90, theme.ink, 'Georgia, serif', 'italic 400');
  const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  text(ctx, date, 3360, 48, theme.ink, undefined, 400);
  text(ctx, 'myphoto', 3500, 64, theme.ink);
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
