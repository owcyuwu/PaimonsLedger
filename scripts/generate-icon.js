/**
 * Paimon's Ledger icon generator.
 *
 * The icon is drawn as vector SVG (see buildIconSvg) and rasterised with resvg, so every
 * size is sharp and every PNG is valid. Outputs:
 *   - icon.png, public/icon.png, build/icon.png       512 px master
 *   - public/icon.ico, public/favicon.ico, build/icon.ico   multi-size Windows icon
 *   - public/pwa-*.png, public/apple-touch-icon.png   web / PWA icons (maskable has a safe zone)
 *   - android/.../mipmap-* /ic_launcher(_round).png   legacy Android launcher icons
 *   - android/.../mipmap-* /ic_launcher_foreground.png + mipmap-anydpi-v26/*.xml  adaptive icon
 *   - docs/screenshots/icon.png                       README logo
 *   - docs/icon.svg                                   editable source of the artwork
 *
 * Run: node scripts/generate-icon.js   (also runs automatically before `npm run build`)
 */
import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';

const S = 1024; // artwork coordinate space
const C = S / 2;

/** Four-pointed primogem star made of 8 facets, centred on (C, C). */
function primogem({ simple = false } = {}) {
  const tip = 350; // distance from centre to each tip
  const waist = 150; // distance from centre to the concave "waist" on each diagonal
  const w = waist / Math.SQRT2;
  const tips = {
    top: [C, C - tip],
    right: [C + tip, C],
    bottom: [C, C + tip],
    left: [C - tip, C],
  };
  const waists = {
    tr: [C + w, C - w],
    br: [C + w, C + w],
    bl: [C - w, C + w],
    tl: [C - w, C - w],
  };
  // Slight inward bow on each edge for the classic curved primogem silhouette
  const edge = (a, b) => {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const k = 0.12;
    const cx = mx + (C - mx) * k;
    const cy = my + (C - my) * k;
    return `Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  };
  const facet = (t, wp, fill) =>
    `<path d="M ${C} ${C} L ${t[0]} ${t[1]} ${edge(t, wp)} Z" fill="${fill}"/>`;

  const outline =
    `M ${tips.top.join(' ')} ${edge(tips.top, waists.tr)} ${edge(waists.tr, tips.right)} ` +
    `${edge(tips.right, waists.br)} ${edge(waists.br, tips.bottom)} ` +
    `${edge(tips.bottom, waists.bl)} ${edge(waists.bl, tips.left)} ` +
    `${edge(tips.left, waists.tl)} ${edge(waists.tl, tips.top)} Z`;

  return `
    <g>
      ${facet(tips.top, waists.tl, 'url(#fTopL)')}
      ${facet(tips.top, waists.tr, 'url(#fTopR)')}
      ${facet(tips.right, waists.tr, 'url(#fRightT)')}
      ${facet(tips.right, waists.br, 'url(#fRightB)')}
      ${facet(tips.bottom, waists.br, 'url(#fBotR)')}
      ${facet(tips.bottom, waists.bl, 'url(#fBotL)')}
      ${facet(tips.left, waists.bl, 'url(#fLeftB)')}
      ${facet(tips.left, waists.tl, 'url(#fLeftT)')}
      ${simple ? '' : `
      <path d="M ${C} ${C - tip + 40} L ${C} ${C + tip - 40} M ${C - tip + 40} ${C} L ${C + tip - 40} ${C}"
            stroke="#ffffff" stroke-opacity="0.55" stroke-width="5" stroke-linecap="round"/>
      <path d="M ${C} ${C - 70} L ${C + 70} ${C} L ${C} ${C + 70} L ${C - 70} ${C} Z" fill="url(#core)"/>`}
      <path d="${outline}" fill="none" stroke="url(#gold)" stroke-width="${simple ? 34 : 18}" stroke-linejoin="miter" stroke-miterlimit="10"/>
    </g>`;
}

/** Small four-point sparkle */
function sparkle(x, y, r, opacity = 1) {
  const i = r * 0.22;
  return `<path d="M ${x} ${y - r} Q ${x + i} ${y - i} ${x + r} ${y} Q ${x + i} ${y + i} ${x} ${y + r} Q ${x - i} ${y + i} ${x - r} ${y} Q ${x - i} ${y - i} ${x} ${y - r} Z" fill="#ffe7a3" opacity="${opacity}"/>`;
}

/**
 * @param {object} o
 * @param {'rounded'|'circle'|'square'|'none'} o.shape  background shape ('none' = transparent, foreground only)
 * @param {number} o.scale     scale of the artwork inside the canvas (safe-zone control)
 * @param {boolean} o.simple   reduced detail for tiny sizes (16-32 px)
 * @param {boolean} o.backgroundOnly  render only the background layer
 */
function buildIconSvg({ shape = 'rounded', scale = 1, simple = false, backgroundOnly = false } = {}) {
  const defs = `
  <defs>
    <radialGradient id="bg" cx="50%" cy="34%" r="78%">
      <stop offset="0%" stop-color="#2b3a86"/>
      <stop offset="45%" stop-color="#151c45"/>
      <stop offset="100%" stop-color="#070a18"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7fdcff" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#6a7bff" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#6a7bff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff3c4"/>
      <stop offset="40%" stop-color="#f6c55a"/>
      <stop offset="100%" stop-color="#c98a1f"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.95"/>
      <stop offset="50%" stop-color="#d9a441" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#ffe9a8" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="fTopL"  x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#9eeaff"/></linearGradient>
    <linearGradient id="fTopR"  x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7fd6ff"/><stop offset="100%" stop-color="#3b8ff0"/></linearGradient>
    <linearGradient id="fRightT" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c4f2ff"/><stop offset="100%" stop-color="#78c9ff"/></linearGradient>
    <linearGradient id="fRightB" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#5a7cf2"/><stop offset="100%" stop-color="#3d4fc9"/></linearGradient>
    <linearGradient id="fBotR"  x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7b62f0"/><stop offset="100%" stop-color="#4a2fb8"/></linearGradient>
    <linearGradient id="fBotL"  x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b9a6ff"/><stop offset="100%" stop-color="#8a63f2"/></linearGradient>
    <linearGradient id="fLeftB" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="#8f9cff"/><stop offset="100%" stop-color="#6a6fe6"/></linearGradient>
    <linearGradient id="fLeftT" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="#e6faff"/><stop offset="100%" stop-color="#9fdcff"/></linearGradient>
    <radialGradient id="core" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

  let bg = '';
  if (shape === 'rounded') {
    bg = `<rect x="32" y="32" width="${S - 64}" height="${S - 64}" rx="220" fill="url(#bg)"/>
      <rect x="58" y="58" width="${S - 116}" height="${S - 116}" rx="196" fill="none" stroke="url(#rim)" stroke-width="${simple ? 26 : 12}"/>`;
  } else if (shape === 'circle') {
    bg = `<circle cx="${C}" cy="${C}" r="${C - 24}" fill="url(#bg)"/>
      <circle cx="${C}" cy="${C}" r="${C - 50}" fill="none" stroke="url(#rim)" stroke-width="12"/>`;
  } else if (shape === 'square') {
    bg = `<rect width="${S}" height="${S}" fill="url(#bg)"/>`;
  }

  // Faint constellation dust in the background
  const dust = simple
    ? ''
    : [
        [214, 238, 5], [818, 214, 4], [178, 742, 4], [852, 806, 5], [300, 880, 3],
        [742, 132, 3], [118, 470, 3], [904, 540, 3], [640, 896, 3], [380, 120, 3],
      ]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfe8ff" opacity="0.55"/>`)
        .join('');

  const art = simple
    ? primogem({ simple: true })
    : `
      <ellipse cx="${C}" cy="${C}" rx="300" ry="300" fill="url(#glow)"/>
      <ellipse cx="${C}" cy="${C + 8}" rx="410" ry="112" fill="none" stroke="url(#gold)" stroke-width="10" stroke-opacity="0.7" transform="rotate(-20 ${C} ${C})"/>
      ${primogem()}
      ${sparkle(786, 250, 58)}
      ${sparkle(262, 790, 40, 0.9)}
      ${sparkle(840, 360, 22, 0.8)}`;

  const t = `translate(${C} ${C}) scale(${scale}) translate(${-C} ${-C})`;
  const background = shape === 'none' ? '' : `${bg}${dust}`;
  const foreground = backgroundOnly ? '' : `<g transform="${t}">${art}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${defs}${background}${foreground}</svg>`;
}

function render(svg, size) {
  return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng());
}

/** Multi-image ICO with PNG-compressed entries (supported since Windows Vista) */
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  let offset = 6 + 16 * entries.length;
  const dir = entries.map(({ size, png }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  return Buffer.concat([header, ...dir, ...entries.map((e) => e.png)]);
}

function write(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

const iconSvg = (size) => buildIconSvg({ shape: 'rounded', simple: size <= 32 });

// Master PNG + README logo + editable SVG source
const master = render(iconSvg(512), 512);
write(path.resolve('icon.png'), master);
write(path.resolve('public/icon.png'), master);
write(path.resolve('build/icon.png'), master);
write(path.resolve('docs/screenshots/icon.png'), render(iconSvg(256), 256));
write(path.resolve('docs/icon.svg'), buildIconSvg({ shape: 'rounded' }));

// Windows ICO (installer, exe, window, favicon)
const ico = buildIco([256, 128, 64, 48, 32, 24, 16].map((size) => ({ size, png: render(iconSvg(size), size) })));
write(path.resolve('public/icon.ico'), ico);
write(path.resolve('public/favicon.ico'), ico);
write(path.resolve('build/icon.ico'), ico);

// Web / PWA. The maskable icon is full-bleed with the artwork inside the 80% safe zone.
write(path.resolve('public/pwa-192x192.png'), render(iconSvg(192), 192));
write(path.resolve('public/pwa-512x512.png'), render(iconSvg(512), 512));
write(path.resolve('public/pwa-maskable-512x512.png'), render(buildIconSvg({ shape: 'square', scale: 0.78 }), 512));
write(path.resolve('public/apple-touch-icon.png'), render(buildIconSvg({ shape: 'square', scale: 0.9 }), 180));

// Android: legacy launcher icons (Android 7.x) + adaptive icon layers (Android 8+)
const res = path.resolve('android/app/src/main/res');
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, k] of Object.entries(densities)) {
  const dir = path.join(res, `mipmap-${name}`);
  write(path.join(dir, 'ic_launcher.png'), render(iconSvg(48 * k), 48 * k));
  write(path.join(dir, 'ic_launcher_round.png'), render(buildIconSvg({ shape: 'circle', scale: 0.92 }), 48 * k));
  // Adaptive layers are 108dp; the launcher mask shows roughly the centre 72dp.
  write(path.join(dir, 'ic_launcher_foreground.png'), render(buildIconSvg({ shape: 'none', scale: 0.62 }), 108 * k));
  write(path.join(dir, 'ic_launcher_background.png'), render(buildIconSvg({ shape: 'square', backgroundOnly: true }), 108 * k));
}
const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
write(path.join(res, 'mipmap-anydpi-v26/ic_launcher.xml'), adaptiveXml);
write(path.join(res, 'mipmap-anydpi-v26/ic_launcher_round.xml'), adaptiveXml);

console.log('Generated Windows, web/PWA and Android icons.');
