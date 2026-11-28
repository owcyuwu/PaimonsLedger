import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function createCRC32Table() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c;
  }
  return table;
}

const crcTable = createCRC32Table();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 1);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const toCrc = Buffer.concat([typeBuf, data]);
  const crcVal = crc32(toCrc);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crcVal, 0);

  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

/**
 * Generate a ultra-sharp, high-contrast, faceted Genshin Primogem icon
 */
function generateSharpenedPrimogemPNG(size) {
  const width = size;
  const height = size;
  const rawData = Buffer.alloc(height * (width * 4 + 1));

  const cx = width / 2;
  const cy = height / 2;
  const rOuter = size * 0.46; // Rounded badge outer radius

  let offset = 0;
  for (let y = 0; y < height; y++) {
    rawData[offset++] = 0; // PNG Filter: None
    const dy = y - cy;

    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let r = 0, g = 0, b = 0, a = 0;

      if (dist <= rOuter) {
        a = 255;
        // Anti-aliased outer edge
        if (dist > rOuter - 1.5) {
          a = Math.floor(Math.max(0, Math.min(255, (rOuter - dist) / 1.5 * 255)));
        }

        // 1. Deep Midnight Celestial Background (#090e1a to #121d36)
        const bgFactor = dist / rOuter;
        r = Math.floor(9 + (1 - bgFactor) * 16);
        g = Math.floor(14 + (1 - bgFactor) * 22);
        b = Math.floor(26 + (1 - bgFactor) * 40);

        // 2. Crisp Gold Metallic Border Rim
        const rimWidth = Math.max(1.5, size * 0.035);
        if (dist >= rOuter - rimWidth) {
          const rimPos = (dist - (rOuter - rimWidth)) / rimWidth;
          // Shimmering gold gradient
          const angle = Math.atan2(dy, dx);
          const goldShine = 0.5 + 0.5 * Math.sin(angle * 2 + 1.2);
          r = Math.floor(220 + 35 * goldShine);
          g = Math.floor(165 + 40 * goldShine);
          b = Math.floor(45 + 30 * goldShine);
        }

        // 3. Paimon's Celestial Golden Halo Ring (upper crown arc)
        const haloY = cy - size * 0.26;
        const hdx = dx / 1.45;
        const hdy = (y - haloY);
        const haloDist = Math.sqrt(hdx * hdx + hdy * hdy);
        const haloR = size * 0.17;
        const haloThickness = Math.max(1.5, size * 0.026);
        if (dy < 0 && Math.abs(haloDist - haloR) < haloThickness) {
          const haloIntensity = 1 - Math.abs(haloDist - haloR) / haloThickness;
          r = Math.floor(r * (1 - haloIntensity) + 252 * haloIntensity);
          g = Math.floor(g * (1 - haloIntensity) + 211 * haloIntensity);
          b = Math.floor(b * (1 - haloIntensity) + 77 * haloIntensity);
        }

        // 4. SHARP FACETED PRIMOGEM STAR
        // Exact 4-pointed diamond star curve: (|dx|/Rx)^0.6 + (|dy|/Ry)^0.6 <= 1
        const rx = size * 0.38;
        const ry = size * 0.38;
        const nx = Math.abs(dx) / rx;
        const ny = Math.abs(dy) / ry;
        const starMetric = Math.pow(nx, 0.62) + Math.pow(ny, 0.62);

        if (starMetric <= 1.0) {
          // Inside Primogem star!
          const starIntensity = Math.max(0, 1.0 - starMetric);

          // Determine crystal facet quadrant & direction
          // Top-Left, Top-Right, Bottom-Left, Bottom-Right
          if (dy <= 0) {
            // UPPER HALF: Bright Cyan, Sky Blue, and Celestia Gold
            if (dx <= 0) {
              // Top-Left Facet: Luminous Cyan / Turquoise
              const f = Math.max(0, 1 - Math.sqrt(dx*dx + dy*dy) / (size * 0.35));
              r = Math.floor(30 + f * 100);
              g = Math.floor(180 + f * 70);
              b = Math.floor(240 + f * 15);
            } else {
              // Top-Right Facet: Radiant Sky Blue / Ice
              const f = Math.max(0, 1 - Math.sqrt(dx*dx + dy*dy) / (size * 0.35));
              r = Math.floor(70 + f * 120);
              g = Math.floor(210 + f * 45);
              b = Math.floor(255);
            }
          } else {
            // LOWER HALF: Royal Amethyst, Twilight Violet, and Rose
            if (dx <= 0) {
              // Bottom-Left Facet: Deep Indigo Violet
              const f = Math.max(0, 1 - Math.sqrt(dx*dx + dy*dy) / (size * 0.35));
              r = Math.floor(140 + f * 60);
              g = Math.floor(80 + f * 60);
              b = Math.floor(235 + f * 20);
            } else {
              // Bottom-Right Facet: Radiant Magenta / Purple
              const f = Math.max(0, 1 - Math.sqrt(dx*dx + dy*dy) / (size * 0.35));
              r = Math.floor(180 + f * 65);
              g = Math.floor(70 + f * 50);
              b = Math.floor(225 + f * 30);
            }
          }

          // Sharp facet line crease (along vertical and horizontal axes)
          const creaseX = Math.abs(dx) / (size * 0.015);
          const creaseY = Math.abs(dy) / (size * 0.015);
          if (creaseX < 1.0 || creaseY < 1.0) {
            const creaseBright = Math.min(1.0, Math.max(0, 1 - Math.min(creaseX, creaseY)));
            r = Math.floor(r * (1 - creaseBright * 0.6) + 255 * (creaseBright * 0.6));
            g = Math.floor(g * (1 - creaseBright * 0.6) + 255 * (creaseBright * 0.6));
            b = Math.floor(b * (1 - creaseBright * 0.6) + 255 * (creaseBright * 0.6));
          }

          // Brilliant Center Core Highlight
          const coreDist = Math.sqrt(dx * dx + dy * dy);
          const coreR = size * 0.085;
          if (coreDist <= coreR) {
            const coreFactor = 1.0 - (coreDist / coreR);
            r = Math.floor(r * (1 - coreFactor) + 255 * coreFactor);
            g = Math.floor(g * (1 - coreFactor) + 255 * coreFactor);
            b = Math.floor(b * (1 - coreFactor) + 255 * coreFactor);
          }

          // Sharp Outer Rim Border for the Star
          if (starMetric >= 0.88) {
            const borderGlow = (starMetric - 0.88) / 0.12;
            r = Math.floor(r * (1 - borderGlow) + 255 * borderGlow);
            g = Math.floor(g * (1 - borderGlow) + 240 * borderGlow);
            b = Math.floor(b * (1 - borderGlow) + 200 * borderGlow);
          }
        }

        // 5. Four Sparkling Star Accents around the primogem
        const sparkles = [
          { sx: cx - size * 0.28, sy: cy - size * 0.16, sz: size * 0.035 },
          { sx: cx + size * 0.28, sy: cy - size * 0.16, sz: size * 0.035 },
          { sx: cx - size * 0.25, sy: cy + size * 0.20, sz: size * 0.03 },
          { sx: cx + size * 0.25, sy: cy + size * 0.20, sz: size * 0.03 },
        ];

        for (const sp of sparkles) {
          const spDist = Math.abs(x - sp.sx) + Math.abs(y - sp.sy);
          if (spDist <= sp.sz) {
            const spBright = 1 - (spDist / sp.sz);
            r = Math.floor(r * (1 - spBright) + 255 * spBright);
            g = Math.floor(g * (1 - spBright) + 245 * spBright);
            b = Math.floor(b * (1 - spBright) + 160 * spBright);
          }
        }
      }

      rawData[offset++] = r;
      rawData[offset++] = g;
      rawData[offset++] = b;
      rawData[offset++] = a;
    }
  }

  // PNG Header
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type: RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdrChunk = createChunk('IHDR', ihdrData);

  // IDAT (Deflated raw data)
  const compressed = zlib.deflateSync(rawData, { level: 9 });
  const idatChunk = createChunk('IDAT', compressed);

  // IEND
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

/**
 * Creates a compliant multi-resolution Windows ICO file containing
 * 256x256, 128x128, 64x64, 48x48, 32x32, and 16x16 PNG images
 */
function createMultiResolutionICO(sizes) {
  const pngs = sizes.map((sz) => ({
    size: sz,
    buffer: generateSharpenedPrimogemPNG(sz),
  }));

  const numImages = pngs.length;

  // 6-byte ICO header
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved (must be 0)
  header.writeUInt16LE(1, 2); // 1 = ICO format
  header.writeUInt16LE(numImages, 4); // Number of images

  // 16 bytes per image directory entry
  let currentOffset = 6 + 16 * numImages;
  const entries = [];

  for (const item of pngs) {
    const entry = Buffer.alloc(16);
    const szByte = item.size >= 256 ? 0 : item.size;
    entry.writeUInt8(szByte, 0); // Width
    entry.writeUInt8(szByte, 1); // Height
    entry.writeUInt8(0, 2); // Colors (0 = >=8bpp)
    entry.writeUInt8(0, 3); // Reserved
    entry.writeUInt16LE(1, 4); // Color planes
    entry.writeUInt16LE(32, 6); // Bits per pixel (32 = RGBA)
    entry.writeUInt32LE(item.buffer.length, 8); // Size of image data
    entry.writeUInt32LE(currentOffset, 12); // Offset to image data

    entries.push(entry);
    currentOffset += item.buffer.length;
  }

  const allBuffers = [
    header,
    ...entries,
    ...pngs.map((item) => item.buffer),
  ];

  return {
    icoBuffer: Buffer.concat(allBuffers),
    png256: pngs[0].buffer,
  };
}

// Generate files
const publicDir = path.resolve('public');
const buildDir = path.resolve('build');

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir, { recursive: true });

// Standard Windows icon resolutions
const standardSizes = [256, 128, 64, 48, 32, 16];
const { icoBuffer, png256 } = createMultiResolutionICO(standardSizes);

fs.writeFileSync(path.join(publicDir, 'icon.png'), png256);
fs.writeFileSync(path.resolve('icon.png'), png256);
fs.writeFileSync(path.join(publicDir, 'icon.ico'), icoBuffer);
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
fs.writeFileSync(path.join(buildDir, 'icon.ico'), icoBuffer);
fs.writeFileSync(path.join(buildDir, 'icon.png'), png256);

// PWA & Mobile Web Icons
const png192 = generateSharpenedPrimogemPNG(192);
const png512 = generateSharpenedPrimogemPNG(512);
const png180 = generateSharpenedPrimogemPNG(180);

fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), png192);
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), png512);
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), png512);
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), png180);

// Android Native App Mipmap Icons
const androidResDir = path.resolve('android/app/src/main/res');
const androidMipmaps = [
  { folder: 'mipmap-mdpi', size: 48 },
  { folder: 'mipmap-hdpi', size: 72 },
  { folder: 'mipmap-xhdpi', size: 96 },
  { folder: 'mipmap-xxhdpi', size: 144 },
  { folder: 'mipmap-xxxhdpi', size: 192 },
];

for (const { folder, size } of androidMipmaps) {
  const targetDir = path.join(androidResDir, folder);
  if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
  const iconBuf = size === 192 ? png192 : generateSharpenedPrimogemPNG(size);
  fs.writeFileSync(path.join(targetDir, 'ic_launcher.png'), iconBuf);
  fs.writeFileSync(path.join(targetDir, 'ic_launcher_round.png'), iconBuf);
}

console.log('Successfully generated Windows, PWA, and Android native icons!');

