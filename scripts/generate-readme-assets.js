import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';

const docsDir = path.resolve('docs/screenshots');
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}

function saveSvgAndPng(filenameBase, svgContent, width, height) {
  const svgPath = path.join(docsDir, `${filenameBase}.svg`);
  const pngPath = path.join(docsDir, `${filenameBase}.png`);

  fs.writeFileSync(svgPath, svgContent, 'utf8');

  try {
    const resvg = new Resvg(svgContent, {
      fitTo: {
        mode: 'width',
        value: width,
      },
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();
    fs.writeFileSync(pngPath, pngBuffer);
    console.log(`✓ Generated ${filenameBase}.svg & ${filenameBase}.png (${pngBuffer.length} bytes)`);
  } catch (err) {
    console.error(`Error rendering PNG for ${filenameBase}:`, err);
  }
}

// -----------------------------------------------------------------------------
// 1. HERO SHOWCASE BANNER (1200x520)
// -----------------------------------------------------------------------------
const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520" fill="none">
  <defs>
    <linearGradient id="heroBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0e17"/>
      <stop offset="50%" stop-color="#12182b"/>
      <stop offset="100%" stop-color="#090d18"/>
    </linearGradient>
    <linearGradient id="goldText" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="50%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
    <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="badgeGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#b45309" stop-opacity="0.15"/>
    </linearGradient>
    <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="12" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="520" fill="url(#heroBg)"/>
  
  <!-- Subtle Constellation Star Background -->
  <circle cx="150" cy="80" r="1.5" fill="#fef08a" opacity="0.6"/>
  <circle cx="280" cy="140" r="2" fill="#38bdf8" opacity="0.8"/>
  <circle cx="420" cy="60" r="1" fill="#ffffff" opacity="0.5"/>
  <circle cx="750" cy="90" r="2" fill="#fbbf24" opacity="0.7"/>
  <circle cx="920" cy="70" r="1.5" fill="#38bdf8" opacity="0.6"/>
  <circle cx="1080" cy="130" r="2.5" fill="#fef08a" opacity="0.8"/>
  <circle cx="1140" cy="240" r="1" fill="#ffffff" opacity="0.4"/>
  <line x1="150" y1="80" x2="280" y2="140" stroke="#38bdf8" stroke-width="0.75" stroke-opacity="0.2" stroke-dasharray="3,3"/>
  <line x1="280" y1="140" x2="420" y2="60" stroke="#38bdf8" stroke-width="0.75" stroke-opacity="0.2" stroke-dasharray="3,3"/>
  <line x1="920" y1="70" x2="1080" y2="130" stroke="#fbbf24" stroke-width="0.75" stroke-opacity="0.2" stroke-dasharray="3,3"/>

  <!-- Glowing Gold Core Ambient Backlight -->
  <circle cx="600" cy="180" r="240" fill="#f59e0b" opacity="0.07" filter="url(#glowGold)"/>
  <circle cx="200" cy="380" r="180" fill="#0284c7" opacity="0.06" filter="url(#glowGold)"/>

  <!-- Primogem Emblem Icon in Top Center -->
  <g transform="translate(600, 75)">
    <!-- Halo Ring -->
    <ellipse cx="0" cy="-12" rx="34" ry="10" fill="none" stroke="#fbbf24" stroke-width="2.5" opacity="0.8"/>
    <!-- Star Diamond -->
    <path d="M 0,-32 Q 4,-4 32,0 Q 4,4 0,32 Q -4,4 -32,0 Q -4,-4 0,-32 Z" fill="#38bdf8" stroke="#fef08a" stroke-width="2"/>
    <path d="M 0,-32 Q 4,-4 32,0 L 0,0 Z" fill="#7dd3fc"/>
    <path d="M 0,32 Q -4,4 -32,0 L 0,0 Z" fill="#c084fc"/>
    <path d="M 0,32 Q 4,4 32,0 L 0,0 Z" fill="#e879f9"/>
    <!-- Core White Sparkle -->
    <circle cx="0" cy="0" r="5" fill="#ffffff"/>
  </g>

  <!-- Title & Subtitle -->
  <text x="600" y="150" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="38" font-weight="900" fill="url(#goldText)" letter-spacing="2">PAIMON'S LEDGER</text>
  <text x="600" y="180" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="16" font-weight="600" fill="#94a3b8" letter-spacing="1">Universal Wish Tracker, Pity Mathematical Engine &amp; Primogem Calculator</text>

  <!-- Badges Row -->
  <g transform="translate(600, 215)">
    <!-- Badge 1: Windows & Android -->
    <rect x="-350" y="-14" width="165" height="28" rx="14" fill="#1e293b" stroke="#3b82f6" stroke-width="1.2"/>
    <text x="-267" y="5" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="700" fill="#60a5fa">🪟 Windows &amp; 📱 Android</text>

    <!-- Badge 2: v1.2.1 Stable -->
    <rect x="-170" y="-14" width="105" height="28" rx="14" fill="#1e293b" stroke="#f59e0b" stroke-width="1.2"/>
    <text x="-117" y="5" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="700" fill="#fbbf24">✦ v1.2.1 Ready</text>

    <!-- Badge 3: 100% Offline-First -->
    <rect x="-50" y="-14" width="130" height="28" rx="14" fill="#1e293b" stroke="#10b981" stroke-width="1.2"/>
    <text x="15" y="5" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="700" fill="#34d399">🛡️ 100% Offline-First</text>

    <!-- Badge 4: Zero Telemetry -->
    <rect x="95" y="-14" width="120" height="28" rx="14" fill="#1e293b" stroke="#8b5cf6" stroke-width="1.2"/>
    <text x="155" y="5" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="700" fill="#c084fc">🔒 Zero Telemetry</text>

    <!-- Badge 5: Multi-Source Primo Sync -->
    <rect x="230" y="-14" width="150" height="28" rx="14" fill="#1e293b" stroke="#f97316" stroke-width="1.2"/>
    <text x="305" y="5" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="700" fill="#fb923c">💎 Multi-Source Ledger</text>
  </g>

  <!-- Mini Dashboard UI Mockup Preview Cards at Bottom -->
  <g transform="translate(100, 260)">
    <!-- Main Card Shell -->
    <rect width="1000" height="230" rx="20" fill="url(#cardBg)" stroke="#334155" stroke-width="1.5"/>

    <!-- Mini Top Navigation Bar -->
    <rect width="1000" height="42" rx="20" fill="#0f172a" opacity="0.95"/>
    <line x1="0" y1="42" x2="1000" y2="42" stroke="#1e293b" stroke-width="1.2"/>
    <circle cx="30" cy="21" r="5" fill="#f59e0b"/>
    <text x="44" y="25" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="800" fill="#ffffff">Paimon's Ledger</text>
    
    <!-- Mini Tabs -->
    <rect x="180" y="10" width="85" height="22" rx="6" fill="#f59e0b" fill-opacity="0.2"/>
    <text x="222" y="25" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#fbbf24">Banners</text>
    <text x="300" y="25" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">5★ History</text>
    <text x="375" y="25" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">Primogems</text>
    <text x="450" y="25" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">Wish Import</text>

    <!-- Mini Fate Stash on Right of Top Bar -->
    <g transform="translate(730, 11)">
      <!-- Primos -->
      <rect x="0" y="0" width="95" height="22" rx="6" fill="#1e293b"/>
      <text x="8" y="15" font-family="Liberation Sans, sans-serif" font-size="11" fill="#38bdf8">✦</text>
      <text x="24" y="15" font-family="Liberation Mono, monospace" font-size="11" font-weight="700" fill="#ffffff">8,420</text>

      <!-- Fates -->
      <rect x="105" y="0" width="75" height="22" rx="6" fill="#1e293b"/>
      <text x="113" y="15" font-family="Liberation Sans, sans-serif" font-size="11" fill="#f43f5e">💫</text>
      <text x="130" y="15" font-family="Liberation Mono, monospace" font-size="11" font-weight="700" fill="#ffffff">14 Fates</text>

      <!-- Welkin -->
      <rect x="190" y="0" width="70" height="22" rx="6" fill="#1e293b"/>
      <text x="198" y="15" font-family="Liberation Sans, sans-serif" font-size="11" fill="#60a5fa">🌙</text>
      <text x="215" y="15" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#93c5fd">Welkin</text>
    </g>

    <!-- Left Subcard: Banner Pity HUD -->
    <g transform="translate(25, 58)">
      <rect width="465" height="150" rx="14" fill="#0b0f19" stroke="#1e293b"/>
      <!-- Soft Pity Badge -->
      <text x="20" y="32" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#fbbf24" letter-spacing="1">CHARACTER EVENT WISH</text>
      <text x="20" y="60" font-family="Liberation Mono, monospace" font-size="28" font-weight="900" fill="#ffffff">62 <tspan font-size="16" fill="#64748b">/ 90 Pity</tspan></text>
      
      <!-- Guarantee Pill -->
      <rect x="150" y="44" width="105" height="20" rx="10" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="0.8"/>
      <text x="202" y="58" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#34d399">✓ GUARANTEED</text>

      <text x="20" y="86" font-family="Liberation Sans, sans-serif" font-size="12" fill="#94a3b8">Soft pity starts in <strong fill="#fbbf24">12 pulls</strong> (74+ threshold)</text>

      <!-- Mini Probability Curve Line -->
      <path d="M 20,135 Q 200,133 300,128 Q 360,115 400,95 L 440,92" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
      <circle cx="330" cy="122" r="4" fill="#fbbf24" stroke="#ffffff" stroke-width="1.5"/>
      <text x="330" y="112" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="9" font-weight="700" fill="#fbbf24">62p</text>
    </g>

    <!-- Right Subcard: Direct Primogem Diff Logger & Multi-Source Selector -->
    <g transform="translate(510, 58)">
      <rect width="465" height="150" rx="14" fill="#0b0f19" stroke="#1e293b"/>
      <text x="20" y="32" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#38bdf8" letter-spacing="1">DIRECT BALANCE ADJUSTMENT &amp; LEDGER</text>
      
      <!-- Diff detected badge -->
      <rect x="20" y="45" width="220" height="26" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b" stroke-opacity="0.4"/>
      <text x="30" y="62" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="600" fill="#ffffff">Difference: <tspan font-family="Liberation Mono, monospace" font-weight="800" fill="#fbbf24">+840 Primogems</tspan></text>

      <!-- Multi Sources Chips -->
      <g transform="translate(20, 84)">
        <!-- Commissions -->
        <rect x="0" y="0" width="85" height="24" rx="6" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1"/>
        <text x="42" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#fef08a">☀️ Comm (+140)</text>

        <!-- Events -->
        <rect x="92" y="0" width="75" height="24" rx="6" fill="#10b981" fill-opacity="0.25" stroke="#10b981" stroke-width="1"/>
        <text x="129" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#6ee7b7">✨ Events</text>

        <!-- Quests -->
        <rect x="174" y="0" width="75" height="24" rx="6" fill="#0284c7" fill-opacity="0.25" stroke="#0284c7" stroke-width="1"/>
        <text x="211" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#7dd3fc">📜 Quests</text>

        <!-- Abyss -->
        <rect x="256" y="0" width="75" height="24" rx="6" fill="#6366f1" fill-opacity="0.25" stroke="#6366f1" stroke-width="1"/>
        <text x="293" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#a5b4fc">🛡️ Abyss</text>

        <!-- Welkin -->
        <rect x="338" y="0" width="85" height="24" rx="6" fill="#3b82f6" fill-opacity="0.25" stroke="#3b82f6" stroke-width="1"/>
        <text x="380" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#93c5fd">🌙 Welkin</text>
      </g>

      <!-- Distribution split note -->
      <text x="20" y="130" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Even Split enabled • Auto-balanced to ledger without manual math</text>
    </g>
  </g>
</svg>`;

saveSvgAndPng('hero-banner', heroSvg, 1200, 520);

// -----------------------------------------------------------------------------
// 2. MAIN DASHBOARD SCREENSHOT (1200x700)
// -----------------------------------------------------------------------------
const dashboardSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700" viewBox="0 0 1200 700" fill="none">
  <defs>
    <linearGradient id="dbBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0b0e17"/>
      <stop offset="100%" stop-color="#0e1322"/>
    </linearGradient>
    <linearGradient id="charFade" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#141c30"/>
      <stop offset="65%" stop-color="#141c30" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#141c30" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#fbbf24"/>
    </linearGradient>
    <linearGradient id="curveFill" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.0"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="700" fill="url(#dbBg)"/>

  <!-- Top Navigation Header -->
  <rect width="1200" height="68" fill="#0d1220" stroke="#1e293b" stroke-width="1.2"/>
  
  <!-- Logo & Title -->
  <g transform="translate(40, 20)">
    <circle cx="14" cy="14" r="14" fill="#f59e0b" fill-opacity="0.2"/>
    <text x="14" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="14" fill="#fbbf24">✦</text>
    <text x="36" y="18" font-family="Liberation Sans, sans-serif" font-size="18" font-weight="900" fill="#ffffff">Paimon's Ledger</text>
    <text x="36" y="30" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#f59e0b" letter-spacing="1">GENSHIN WISH &amp; PITY TRACKER</text>
  </g>

  <!-- Navigation Tabs -->
  <g transform="translate(340, 18)">
    <!-- Banners Active Tab -->
    <rect x="0" y="0" width="115" height="34" rx="10" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b" stroke-width="1.2"/>
    <text x="57" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#fbbf24">✦ Banners</text>

    <!-- History Tab -->
    <rect x="125" y="0" width="110" height="34" rx="10" fill="#13192e" stroke="#1e293b"/>
    <text x="180" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">5★ History</text>

    <!-- Primogems Tab -->
    <rect x="245" y="0" width="115" height="34" rx="10" fill="#13192e" stroke="#1e293b"/>
    <text x="302" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">💎 Primogems</text>

    <!-- Wish Import Tab -->
    <rect x="370" y="0" width="110" height="34" rx="10" fill="#13192e" stroke="#1e293b"/>
    <text x="425" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">📥 Import</text>

    <!-- AI Companion Tab -->
    <rect x="490" y="0" width="115" height="34" rx="10" fill="#13192e" stroke="#1e293b"/>
    <text x="547" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">🤖 AI Paimon</text>
  </g>

  <!-- Right Side Fate & Wallet HUD -->
  <g transform="translate(980, 18)">
    <rect x="0" y="0" width="180" height="34" rx="10" fill="#13192e" stroke="#334155"/>
    <text x="12" y="22" font-family="Liberation Sans, sans-serif" font-size="13" fill="#38bdf8">✦</text>
    <text x="28" y="22" font-family="Liberation Mono, monospace" font-size="13" font-weight="800" fill="#ffffff">8,420</text>

    <text x="82" y="22" font-family="Liberation Sans, sans-serif" font-size="13" fill="#f43f5e">💫</text>
    <text x="100" y="22" font-family="Liberation Mono, monospace" font-size="13" font-weight="800" fill="#ffffff">14</text>

    <text x="128" y="22" font-family="Liberation Sans, sans-serif" font-size="13" fill="#3b82f6">🌙</text>
    <text x="146" y="21" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="800" fill="#60a5fa">ON</text>
  </g>

  <!-- Main Banner Card -->
  <g transform="translate(40, 95)">
    <!-- Container -->
    <rect width="1120" height="440" rx="24" fill="#141c30" stroke="#334155" stroke-width="1.5"/>

    <!-- Banner Sub-Selector Tabs -->
    <g transform="translate(30, 24)">
      <!-- Character Banner (Selected) -->
      <rect x="0" y="0" width="165" height="30" rx="8" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
      <text x="82" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#fbbf24">Character Event Wish</text>

      <!-- Weapon Banner -->
      <rect x="175" y="0" width="150" height="30" rx="8" fill="#0f172a" stroke="#1e293b"/>
      <text x="250" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="600" fill="#94a3b8">Weapon Event Wish</text>

      <!-- Standard Banner -->
      <rect x="335" y="0" width="130" height="30" rx="8" fill="#0f172a" stroke="#1e293b"/>
      <text x="400" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="600" fill="#94a3b8">Standard Wish</text>

      <!-- Chronicled Banner -->
      <rect x="475" y="0" width="140" height="30" rx="8" fill="#0f172a" stroke="#1e293b"/>
      <text x="545" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="600" fill="#94a3b8">Chronicled Wish</text>
    </g>

    <!-- RIGHT SIDE: Character Art Cutout with Horizontal Fade -->
    <g transform="translate(720, 0)">
      <!-- Silhouette Illustration representing Ayaka & Shenhe cutout -->
      <path d="M 120,440 L 160,240 Q 180,140 240,90 Q 280,60 330,70 Q 370,110 380,200 L 400,440 Z" fill="#38bdf8" opacity="0.35"/>
      <path d="M 220,440 L 250,220 Q 270,120 310,80 Q 340,90 350,150 L 370,440 Z" fill="#93c5fd" opacity="0.45"/>
      <circle cx="280" cy="80" r="45" fill="#fef08a" opacity="0.25"/>
      <!-- Soft Horizontal Fade overlay gradient across character area -->
      <rect width="400" height="440" fill="url(#charFade)"/>
    </g>

    <!-- Banner Info & Pity Math -->
    <g transform="translate(30, 75)">
      <text x="0" y="24" font-family="Liberation Sans, sans-serif" font-size="24" font-weight="900" fill="#ffffff">Incandescent Ode of Resurrection</text>
      <text x="0" y="46" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="600" fill="#94a3b8">Featured 5★: <tspan fill="#f59e0b" font-weight="800">Mavuika (Pyro)</tspan> • Target Guarantee Locked</text>

      <!-- Big Pity Counter Box -->
      <g transform="translate(0, 65)">
        <rect width="360" height="85" rx="14" fill="#0b0f19" stroke="#1e293b" stroke-width="1.2"/>
        <text x="20" y="32" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#94a3b8" letter-spacing="1">CURRENT PITY COUNT</text>
        <text x="20" y="66" font-family="Liberation Mono, monospace" font-size="34" font-weight="900" fill="#ffffff">62 <tspan font-size="18" fill="#64748b">/ 90</tspan></text>

        <!-- Status Badges inside box -->
        <g transform="translate(180, 20)">
          <!-- Guarantee pill -->
          <rect x="0" y="0" width="150" height="24" rx="12" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1"/>
          <text x="75" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="800" fill="#34d399">✓ 50/50 GUARANTEED</text>

          <!-- Soft pity countdown -->
          <text x="75" y="40" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#fbbf24">12 pulls to Soft Pity</text>
        </g>
      </g>

      <!-- Probability Pull Curve -->
      <g transform="translate(0, 165)">
        <text x="0" y="20" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="700" fill="#e2e8f0">Statistical Probability Curve</text>
        <text x="500" y="20" text-anchor="end" font-family="Liberation Mono, monospace" font-size="11" fill="#38bdf8">Cumulative Odds: 68.4%</text>

        <!-- Chart Grid & Curve -->
        <g transform="translate(0, 30)">
          <rect width="500" height="90" rx="8" fill="#0b0f19" stroke="#1e293b"/>
          <!-- Grid lines -->
          <line x1="0" y1="30" x2="500" y2="30" stroke="#1e293b" stroke-dasharray="2,2"/>
          <line x1="0" y1="60" x2="500" y2="60" stroke="#1e293b" stroke-dasharray="2,2"/>
          
          <!-- Soft Pity vertical indicator line at pull 74 (x ~ 410) -->
          <line x1="410" y1="0" x2="410" y2="90" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3,3"/>
          <text x="410" y="12" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="8" font-weight="700" fill="#fbbf24">SOFT PITY (74)</text>

          <!-- Area under curve -->
          <path d="M 0,85 Q 200,83 330,68 Q 410,40 480,10 L 500,5 L 500,90 L 0,90 Z" fill="url(#curveFill)"/>
          
          <!-- Main curve line -->
          <path d="M 0,85 Q 200,83 330,68 Q 410,40 480,10 L 500,5" fill="none" stroke="#38bdf8" stroke-width="2.5"/>

          <!-- Current Pity Point at 62 (x ~ 344) -->
          <circle cx="344" cy="65" r="5" fill="#fbbf24" stroke="#ffffff" stroke-width="2"/>
          <text x="344" y="52" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="9" font-weight="900" fill="#fbbf24">62p (You)</text>
        </g>
      </g>

      <!-- Action Buttons Row -->
      <g transform="translate(0, 305)">
        <rect x="0" y="0" width="120" height="36" rx="10" fill="url(#goldGrad)"/>
        <text x="60" y="23" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#0b0e17">+1 Wish</text>

        <rect x="130" y="0" width="130" height="36" rx="10" fill="#1e293b" stroke="#334155"/>
        <text x="195" y="23" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="700" fill="#ffffff">+10 Wishes</text>

        <rect x="270" y="0" width="115" height="36" rx="10" fill="#10b981" fill-opacity="0.2" stroke="#10b981"/>
        <text x="327" y="23" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#34d399">Win 50/50</text>

        <rect x="395" y="0" width="115" height="36" rx="10" fill="#f43f5e" fill-opacity="0.2" stroke="#f43f5e"/>
        <text x="452" y="23" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#fb7185">Lose 50/50</text>
      </g>
    </g>
  </g>

  <!-- Bottom Recent 5-Star History Pills -->
  <g transform="translate(40, 560)">
    <text x="0" y="16" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="800" fill="#e2e8f0">Recent 5★ Characters Pulled:</text>

    <!-- Pill 1: Raiden Shogun -->
    <g transform="translate(230, 0)">
      <rect width="190" height="34" rx="10" fill="#1e1b4b" stroke="#6366f1" stroke-width="1"/>
      <circle cx="18" cy="17" r="10" fill="#6366f1"/>
      <text x="18" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" fill="#ffffff">⚡</text>
      <text x="35" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#e0e7ff">Raiden Shogun</text>
      <rect x="135" y="7" width="45" height="20" rx="6" fill="#312e81"/>
      <text x="157" y="21" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="10" font-weight="800" fill="#fbbf24">76p</text>
    </g>

    <!-- Pill 2: Furina -->
    <g transform="translate(435, 0)">
      <rect width="170" height="34" rx="10" fill="#082f49" stroke="#0284c7" stroke-width="1"/>
      <circle cx="18" cy="17" r="10" fill="#0284c7"/>
      <text x="18" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" fill="#ffffff">💧</text>
      <text x="35" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#e0f2fe">Furina</text>
      <rect x="115" y="7" width="45" height="20" rx="6" fill="#0c4a6e"/>
      <text x="137" y="21" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="10" font-weight="800" fill="#fbbf24">75p</text>
    </g>

    <!-- Pill 3: Xilonen (Lucky early) -->
    <g transform="translate(620, 0)">
      <rect width="180" height="34" rx="10" fill="#422006" stroke="#d97706" stroke-width="1"/>
      <circle cx="18" cy="17" r="10" fill="#d97706"/>
      <text x="18" y="21" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" fill="#ffffff">🪙</text>
      <text x="35" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#fef3c7">Xilonen (Early!)</text>
      <rect x="125" y="7" width="45" height="20" rx="6" fill="#78350f"/>
      <text x="147" y="21" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="10" font-weight="800" fill="#34d399">24p</text>
    </g>
  </g>
</svg>`;

saveSvgAndPng('dashboard', dashboardSvg, 1200, 700);

// -----------------------------------------------------------------------------
// 3. PRIMOGEM TRACKER & MULTI-SOURCE LEDGER (1200x740)
// -----------------------------------------------------------------------------
const primoTrackerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="740" viewBox="0 0 1200 740" fill="none">
  <defs>
    <linearGradient id="ptBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0b0e17"/>
      <stop offset="100%" stop-color="#0d1222"/>
    </linearGradient>
    <linearGradient id="barGrad" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="60%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#fbbf24"/>
    </linearGradient>
    <linearGradient id="plannerBg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="740" fill="url(#ptBg)"/>

  <!-- 4 KPI Cards at Top -->
  <g transform="translate(40, 30)">
    <!-- KPI 1: Earned Today -->
    <rect x="0" y="0" width="265" height="85" rx="16" fill="#12182b" stroke="#1e293b"/>
    <text x="20" y="28" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">Earned Today</text>
    <circle cx="235" cy="25" r="10" fill="#f59e0b" fill-opacity="0.2"/>
    <text x="235" y="29" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" fill="#fbbf24">✦</text>
    <text x="20" y="60" font-family="Liberation Mono, monospace" font-size="26" font-weight="900" fill="#ffffff">150</text>
    <text x="20" y="74" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#fbbf24">≈ 0.9 Wishes</text>

    <!-- KPI 2: This Week -->
    <rect x="285" y="0" width="265" height="85" rx="16" fill="#12182b" stroke="#1e293b"/>
    <text x="305" y="28" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">This Week (7 Days)</text>
    <circle cx="520" cy="25" r="10" fill="#0284c7" fill-opacity="0.2"/>
    <text x="520" y="29" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" fill="#38bdf8">📅</text>
    <text x="305" y="60" font-family="Liberation Mono, monospace" font-size="26" font-weight="900" fill="#e0f2fe">1,840</text>
    <text x="305" y="74" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#38bdf8">≈ 11.5 Wishes</text>

    <!-- KPI 3: This Month -->
    <rect x="570" y="0" width="265" height="85" rx="16" fill="#12182b" stroke="#1e293b"/>
    <text x="590" y="28" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">This Month</text>
    <circle cx="805" cy="25" r="10" fill="#10b981" fill-opacity="0.2"/>
    <text x="805" y="29" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" fill="#34d399">📈</text>
    <text x="590" y="60" font-family="Liberation Mono, monospace" font-size="26" font-weight="900" fill="#d1fae5">7,920</text>
    <text x="590" y="74" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#34d399">≈ 49.5 Wishes</text>

    <!-- KPI 4: All Time Recorded -->
    <rect x="855" y="0" width="265" height="85" rx="16" fill="#12182b" stroke="#1e293b"/>
    <text x="875" y="28" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="600" fill="#94a3b8">All Time Recorded</text>
    <circle cx="1090" cy="25" r="10" fill="#8b5cf6" fill-opacity="0.2"/>
    <text x="1090" y="29" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" fill="#c084fc">🪙</text>
    <text x="875" y="60" font-family="Liberation Mono, monospace" font-size="26" font-weight="900" fill="#ede9fe">38,450</text>
    <text x="875" y="74" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#c084fc">≈ 240 Total Wishes</text>
  </g>

  <!-- Target 5★ Goal Planner Banner -->
  <g transform="translate(40, 130)">
    <rect width="1120" height="95" rx="20" fill="url(#plannerBg)" stroke="#f59e0b" stroke-opacity="0.4" stroke-width="1.2"/>
    <text x="25" y="32" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1">🎯 TARGET 5★ GOAL PLANNER</text>
    <text x="25" y="58" font-family="Liberation Sans, sans-serif" font-size="18" font-weight="900" fill="#ffffff">Target: <tspan fill="#fbbf24">Mavuika</tspan> — Guaranteed in ~12 Days!</text>
    <text x="25" y="78" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">You have <strong fill="#ffffff">66 wishes</strong> ready. Need <strong fill="#fbbf24">24 more</strong> (3,840 Primos) for worst-case guarantee.</text>

    <!-- Progress Bar -->
    <g transform="translate(560, 28)">
      <text x="0" y="14" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="600" fill="#cbd5e1">Guarantee Progress</text>
      <text x="520" y="14" text-anchor="end" font-family="Liberation Mono, monospace" font-size="12" font-weight="800" fill="#fbbf24">88%</text>
      <rect x="0" y="24" width="520" height="12" rx="6" fill="#0f172a" stroke="#334155"/>
      <rect x="0" y="24" width="457" height="12" rx="6" fill="#f59e0b"/>
    </g>
  </g>

  <!-- 14-Day Visual Income Bar Chart (Left) -->
  <g transform="translate(40, 245)">
    <rect width="540" height="465" rx="20" fill="#12182b" stroke="#1e293b"/>
    <text x="25" y="35" font-family="Liberation Sans, sans-serif" font-size="14" font-weight="800" fill="#ffffff">Daily Primogems Earned (Last 14 Days)</text>
    <text x="515" y="35" text-anchor="end" font-family="Liberation Mono, monospace" font-size="11" fill="#94a3b8">Avg: ~340 / day</text>

    <!-- 14 Bars -->
    <g transform="translate(25, 60)">
      <!-- Chart Baseline -->
      <line x1="0" y1="200" x2="490" y2="200" stroke="#1e293b" stroke-width="1.2"/>

      <!-- Bar items (Day 1 to 14) -->
      <!-- Heights: 60, 150, 60, 90, 800 (abyss), 60, 150, 420 (event), 60, 90, 150, 60, 600 (maint), 150 -->
      <rect x="10" y="160" width="22" height="40" rx="4" fill="url(#barGrad)"/>
      <rect x="45" y="140" width="22" height="60" rx="4" fill="url(#barGrad)"/>
      <rect x="80" y="160" width="22" height="40" rx="4" fill="url(#barGrad)"/>
      <rect x="115" y="150" width="22" height="50" rx="4" fill="url(#barGrad)"/>
      
      <!-- Abyss Spike -->
      <rect x="150" y="25" width="22" height="175" rx="4" fill="url(#barGrad)"/>
      <text x="161" y="18" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="8" font-weight="700" fill="#fbbf24">800</text>

      <rect x="185" y="160" width="22" height="40" rx="4" fill="url(#barGrad)"/>
      <rect x="220" y="140" width="22" height="60" rx="4" fill="url(#barGrad)"/>
      
      <!-- Event Spike -->
      <rect x="255" y="80" width="22" height="120" rx="4" fill="url(#barGrad)"/>
      <text x="266" y="73" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="8" font-weight="700" fill="#fbbf24">420</text>

      <rect x="290" y="160" width="22" height="40" rx="4" fill="url(#barGrad)"/>
      <rect x="325" y="150" width="22" height="50" rx="4" fill="url(#barGrad)"/>
      <rect x="360" y="140" width="22" height="60" rx="4" fill="url(#barGrad)"/>
      <rect x="395" y="160" width="22" height="40" rx="4" fill="url(#barGrad)"/>
      
      <!-- Maint Spike -->
      <rect x="430" y="55" width="22" height="145" rx="4" fill="url(#barGrad)"/>
      <text x="441" y="48" text-anchor="middle" font-family="Liberation Mono, monospace" font-size="8" font-weight="700" fill="#fbbf24">600</text>

      <rect x="465" y="140" width="22" height="60" rx="4" fill="url(#barGrad)"/>
    </g>

    <!-- Source Breakdown Section below Chart -->
    <g transform="translate(25, 290)">
      <text x="0" y="20" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#e2e8f0">Income by Source Breakdown</text>

      <!-- Source 1: Commissions -->
      <text x="0" y="45" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Daily Commissions</text>
      <text x="490" y="45" text-anchor="end" font-family="Liberation Mono, monospace" font-size="11" fill="#ffffff">1,800 (34%)</text>
      <rect x="0" y="52" width="490" height="6" rx="3" fill="#0f172a"/>
      <rect x="0" y="52" width="166" height="6" rx="3" fill="#f59e0b"/>

      <!-- Source 2: Events -->
      <text x="0" y="80" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">In-Game Events</text>
      <text x="490" y="80" text-anchor="end" font-family="Liberation Mono, monospace" font-size="11" fill="#ffffff">1,420 (27%)</text>
      <rect x="0" y="87" width="490" height="6" rx="3" fill="#0f172a"/>
      <rect x="0" y="87" width="132" height="6" rx="3" fill="#10b981"/>

      <!-- Source 3: Abyss & Theater -->
      <text x="0" y="115" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Spiral Abyss &amp; Theater</text>
      <text x="490" y="115" text-anchor="end" font-family="Liberation Mono, monospace" font-size="11" fill="#ffffff">1,420 (27%)</text>
      <rect x="0" y="122" width="490" height="6" rx="3" fill="#0f172a"/>
      <rect x="0" y="122" width="132" height="6" rx="3" fill="#6366f1"/>

      <!-- Source 4: Quests & Exploration -->
      <text x="0" y="150" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Quests &amp; Exploration</text>
      <text x="490" y="150" text-anchor="end" font-family="Liberation Mono, monospace" font-size="11" fill="#ffffff">640 (12%)</text>
      <rect x="0" y="157" width="490" height="6" rx="3" fill="#0f172a"/>
      <rect x="0" y="157" width="58" height="6" rx="3" fill="#0284c7"/>
    </g>
  </g>

  <!-- Interactive Modal Showcase: Direct Count Difference Adjustment (Right) -->
  <g transform="translate(605, 245)">
    <rect width="555" height="465" rx="20" fill="#13192e" stroke="#f59e0b" stroke-opacity="0.6" stroke-width="1.5"/>

    <!-- Modal Header -->
    <rect width="555" height="52" rx="20" fill="#0f172a"/>
    <line x1="0" y1="52" x2="555" y2="52" stroke="#1e293b"/>
    <circle cx="30" cy="26" r="12" fill="#f59e0b" fill-opacity="0.2"/>
    <text x="30" y="30" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" fill="#fbbf24">🪙</text>
    <text x="52" y="30" font-family="Liberation Sans, sans-serif" font-size="14" font-weight="800" fill="#ffffff">Adjust Primogem Count Directly</text>
    <text x="525" y="31" text-anchor="end" font-family="Liberation Sans, sans-serif" font-size="14" fill="#94a3b8">✕</text>

    <!-- Modal Form Content -->
    <g transform="translate(25, 70)">
      <!-- Input Balance Field -->
      <text x="0" y="14" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#cbd5e1">New In-Game Primogem Balance</text>
      <text x="505" y="14" text-anchor="end" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Current: <tspan fill="#ffffff" font-weight="700">8,420</tspan></text>
      
      <rect x="0" y="24" width="505" height="38" rx="10" fill="#0b0f19" stroke="#f59e0b" stroke-width="1.2"/>
      <text x="16" y="48" font-family="Liberation Mono, monospace" font-size="16" font-weight="800" fill="#ffffff">9,260</text>
      <text x="490" y="48" text-anchor="end" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#38bdf8">✦ Primos</text>

      <!-- Difference Alert Box -->
      <g transform="translate(0, 78)">
        <rect width="505" height="42" rx="12" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b" stroke-opacity="0.5"/>
        <text x="15" y="26" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#ffffff">Difference to Log:</text>
        <text x="490" y="26" text-anchor="end" font-family="Liberation Mono, monospace" font-size="15" font-weight="900" fill="#fbbf24">+840 Primogems</text>
      </g>

      <!-- Multi-Source Selector Badges -->
      <g transform="translate(0, 134)">
        <text x="0" y="12" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#cbd5e1">Select Activities that contributed (Multi-Select):</text>

        <!-- Row 1 of badges -->
        <g transform="translate(0, 22)">
          <!-- Commissions (Active) -->
          <rect x="0" y="0" width="160" height="34" rx="8" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.2"/>
          <text x="12" y="21" font-family="Liberation Sans, sans-serif" font-size="12">☀️</text>
          <text x="32" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#fef08a">Commissions</text>
          <text x="145" y="21" text-anchor="end" font-family="Liberation Sans, sans-serif" font-size="11" fill="#fbbf24">✓</text>

          <!-- Events (Active) -->
          <rect x="172" y="0" width="160" height="34" rx="8" fill="#10b981" fill-opacity="0.25" stroke="#10b981" stroke-width="1.2"/>
          <text x="184" y="21" font-family="Liberation Sans, sans-serif" font-size="12">✨</text>
          <text x="204" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#6ee7b7">In-Game Events</text>
          <text x="317" y="21" text-anchor="end" font-family="Liberation Sans, sans-serif" font-size="11" fill="#34d399">✓</text>

          <!-- Quests (Active) -->
          <rect x="345" y="0" width="160" height="34" rx="8" fill="#0284c7" fill-opacity="0.25" stroke="#0284c7" stroke-width="1.2"/>
          <text x="357" y="21" font-family="Liberation Sans, sans-serif" font-size="12">📜</text>
          <text x="377" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#7dd3fc">Quests</text>
          <text x="490" y="21" text-anchor="end" font-family="Liberation Sans, sans-serif" font-size="11" fill="#38bdf8">✓</text>
        </g>

        <!-- Row 2 of badges -->
        <g transform="translate(0, 64)">
          <!-- Abyss -->
          <rect x="0" y="0" width="160" height="34" rx="8" fill="#0b0f19" stroke="#1e293b"/>
          <text x="12" y="21" font-family="Liberation Sans, sans-serif" font-size="12">🛡️</text>
          <text x="32" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">Spiral Abyss</text>

          <!-- Welkin -->
          <rect x="172" y="0" width="160" height="34" rx="8" fill="#0b0f19" stroke="#1e293b"/>
          <text x="184" y="21" font-family="Liberation Sans, sans-serif" font-size="12">🌙</text>
          <text x="204" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">Welkin Moon</text>

          <!-- Exploration -->
          <rect x="345" y="0" width="160" height="34" rx="8" fill="#0b0f19" stroke="#1e293b"/>
          <text x="357" y="21" font-family="Liberation Sans, sans-serif" font-size="12">🧭</text>
          <text x="377" y="21" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">Exploration</text>
        </g>
      </g>

      <!-- Distribution Split Selector -->
      <g transform="translate(0, 246)">
        <rect width="505" height="54" rx="10" fill="#0b0f19" stroke="#1e293b"/>
        <text x="14" y="24" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#cbd5e1">Split Distribution Mode:</text>
        
        <!-- Toggle buttons -->
        <rect x="340" y="10" width="75" height="24" rx="6" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b"/>
        <text x="377" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="800" fill="#fbbf24">Even Split</text>

        <rect x="420" y="10" width="75" height="24" rx="6" fill="#1e293b"/>
        <text x="457" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="500" fill="#94a3b8">Custom</text>

        <text x="14" y="44" font-family="Liberation Mono, monospace" font-size="10" fill="#34d399">✓ 3 Selected • Automatically divided: +280 each across 3 sources</text>
      </g>

      <!-- Save & Log Button -->
      <g transform="translate(0, 315)">
        <rect width="505" height="42" rx="12" fill="#f59e0b"/>
        <text x="252" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="900" fill="#0b0e17">Update Balance &amp; Log +840 Primos to Ledger</text>
      </g>
    </g>
  </g>
</svg>`;

saveSvgAndPng('primogem-tracker', primoTrackerSvg, 1200, 740);

// -----------------------------------------------------------------------------
// 4. WISH IMPORT INTERFACE (1200x620)
// -----------------------------------------------------------------------------
const wishImportSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="620" viewBox="0 0 1200 620" fill="none">
  <defs>
    <linearGradient id="wiBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0b0e17"/>
      <stop offset="100%" stop-color="#0e1424"/>
    </linearGradient>
    <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#141c30"/>
      <stop offset="100%" stop-color="#0e1322"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="620" fill="url(#wiBg)"/>

  <!-- Top Title -->
  <g transform="translate(40, 35)">
    <circle cx="20" cy="20" r="18" fill="#f59e0b" fill-opacity="0.2"/>
    <text x="20" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="16" fill="#fbbf24">📥</text>
    <text x="50" y="22" font-family="Liberation Sans, sans-serif" font-size="22" font-weight="900" fill="#ffffff">Wish History Synchronization &amp; Migration</text>
    <text x="50" y="38" font-family="Liberation Sans, sans-serif" font-size="12" fill="#94a3b8">Sync your in-game wishes directly via PowerShell log script or import Paimon.moe backups with zero loss.</text>
  </g>

  <!-- Left Card: Method 1 - Automated Windows PowerShell Log Script -->
  <g transform="translate(40, 95)">
    <rect width="545" height="480" rx="20" fill="url(#boxGrad)" stroke="#38bdf8" stroke-opacity="0.5" stroke-width="1.5"/>
    
    <text x="30" y="38" font-family="Liberation Sans, sans-serif" font-size="16" font-weight="800" fill="#ffffff">Method 1: Windows Client Auto-Import</text>
    <rect x="420" y="20" width="95" height="24" rx="8" fill="#0284c7" fill-opacity="0.25" stroke="#0284c7"/>
    <text x="467" y="36" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="800" fill="#38bdf8">RECOMMENDED</text>

    <!-- Instructions steps -->
    <g transform="translate(30, 65)">
      <circle cx="12" cy="12" r="12" fill="#1e293b"/>
      <text x="12" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#fbbf24">1</text>
      <text x="34" y="16" font-family="Liberation Sans, sans-serif" font-size="12" fill="#e2e8f0">Open Genshin Impact and view your in-game Wish History once.</text>

      <circle cx="12" cy="50" r="12" fill="#1e293b"/>
      <text x="12" y="54" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#fbbf24">2</text>
      <text x="34" y="54" font-family="Liberation Sans, sans-serif" font-size="12" fill="#e2e8f0">Copy and run this safe one-line command in Windows PowerShell:</text>
    </g>

    <!-- Code Block with Copy Button -->
    <g transform="translate(30, 150)">
      <rect width="485" height="85" rx="12" fill="#0b0f19" stroke="#1e293b"/>
      <text x="18" y="32" font-family="Liberation Mono, monospace" font-size="11" fill="#34d399">Set-ExecutionPolicy Bypass -Scope Process -Force;</text>
      <text x="18" y="52" font-family="Liberation Mono, monospace" font-size="11" fill="#38bdf8">[System.Net.ServicePointManager]::SecurityProtocol = 3072;</text>
      <text x="18" y="72" font-family="Liberation Mono, monospace" font-size="11" fill="#fbbf24">iex ((New-Object System.Net.WebClient).DownloadString('...'))</text>

      <!-- Copy Script Button -->
      <rect x="370" y="12" width="105" height="28" rx="8" fill="#0284c7"/>
      <text x="422" y="29" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#ffffff">📋 Copy Script</text>
    </g>

    <!-- Step 3 & Server Selector -->
    <g transform="translate(30, 255)">
      <circle cx="12" cy="12" r="12" fill="#1e293b"/>
      <text x="12" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#fbbf24">3</text>
      <text x="34" y="16" font-family="Liberation Sans, sans-serif" font-size="12" fill="#e2e8f0">Paste the generated URL into the box below and click Fetch:</text>

      <rect x="0" y="35" width="485" height="42" rx="10" fill="#0b0f19" stroke="#334155"/>
      <text x="16" y="60" font-family="Liberation Mono, monospace" font-size="11" fill="#64748b">https://public-operation-hk4e.hoyoverse.com/gacha_info/api/...</text>

      <rect x="0" y="92" width="485" height="42" rx="12" fill="#f59e0b"/>
      <text x="242" y="118" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="900" fill="#0b0e17">🚀 Fetch and Sync All Wish History</text>
    </g>

    <!-- Privacy Note at bottom of card -->
    <g transform="translate(30, 415)">
      <rect width="485" height="42" rx="10" fill="#10b981" fill-opacity="0.1" stroke="#10b981" stroke-opacity="0.3"/>
      <text x="15" y="26" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="600" fill="#34d399">🔒 Security Guarantee: Uses temporary read-only auth key. Cannot edit your account.</text>
    </g>
  </g>

  <!-- Right Card: Method 2 - Paimon.moe Backup Migration & Reset -->
  <g transform="translate(615, 95)">
    <rect width="545" height="480" rx="20" fill="url(#boxGrad)" stroke="#334155" stroke-width="1.5"/>

    <text x="30" y="38" font-family="Liberation Sans, sans-serif" font-size="16" font-weight="800" fill="#ffffff">Method 2: Paimon.moe JSON Migration</text>
    <text x="30" y="58" font-family="Liberation Sans, sans-serif" font-size="12" fill="#94a3b8">Import existing JSON export files from Paimon.moe with full pity chains.</text>

    <!-- Drop Zone -->
    <g transform="translate(30, 80)">
      <rect width="485" height="150" rx="14" fill="#0b0f19" stroke="#3b82f6" stroke-width="1.5" stroke-dasharray="6,6"/>
      <circle cx="242" cy="55" r="24" fill="#1e293b"/>
      <text x="242" y="62" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="20">📁</text>
      <text x="242" y="95" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="700" fill="#e2e8f0">Drag and Drop paimon-moe-export.json</text>
      <text x="242" y="115" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">or click to browse local files on your device</text>
    </g>

    <!-- Global Servers Badges -->
    <g transform="translate(30, 255)">
      <text x="0" y="14" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#e2e8f0">Supported Game Server Regions:</text>
      
      <g transform="translate(0, 26)">
        <rect x="0" y="0" width="112" height="30" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="1"/>
        <text x="56" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#93c5fd">🌎 America (NA)</text>

        <rect x="124" y="0" width="112" height="30" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1"/>
        <text x="180" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#6ee7b7">🌍 Europe (EU)</text>

        <rect x="248" y="0" width="112" height="30" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="1"/>
        <text x="304" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#fde68a">🌏 Asia Server</text>

        <rect x="372" y="0" width="113" height="30" rx="8" fill="#1e293b" stroke="#8b5cf6" stroke-width="1"/>
        <text x="428" y="19" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#c084fc">🏮 TW / HK / MO</text>
      </g>
    </g>

    <!-- Fresh Ledger Reset Option -->
    <g transform="translate(30, 350)">
      <rect width="485" height="105" rx="14" fill="#0b0f19" stroke="#1e293b"/>
      <text x="20" y="28" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#f87171">Fresh Ledger &amp; Data Control</text>
      <text x="20" y="48" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Need a clean slate? Resetting purges all demo wishes and locks your data to zero.</text>
      
      <!-- Reset Button -->
      <rect x="20" y="60" width="170" height="30" rx="8" fill="#e11d48" fill-opacity="0.2" stroke="#e11d48"/>
      <text x="105" y="80" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#fb7185">🗑️ Reset Everything to 0</text>
    </g>
  </g>
</svg>`;

saveSvgAndPng('wish-import', wishImportSvg, 1200, 620);

// -----------------------------------------------------------------------------
// 5. MOBILE APP EDITION SHOWCASE (1200x640)
// -----------------------------------------------------------------------------
const mobileSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="640" viewBox="0 0 1200 640" fill="none">
  <defs>
    <linearGradient id="mobBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0b0e17"/>
      <stop offset="100%" stop-color="#0e1322"/>
    </linearGradient>
    <linearGradient id="phoneFrame" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="640" fill="url(#mobBg)"/>

  <!-- Left Side: Feature Highlights Text -->
  <g transform="translate(60, 100)">
    <!-- Badge -->
    <rect x="0" y="0" width="180" height="28" rx="14" fill="#0284c7" fill-opacity="0.2" stroke="#0284c7"/>
    <text x="90" y="18" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="800" fill="#38bdf8">📱 ANDROID NATIVE EDITION</text>

    <text x="0" y="65" font-family="Liberation Sans, sans-serif" font-size="34" font-weight="900" fill="#ffffff">Designed for Pocket &amp; Tablet</text>
    <text x="0" y="95" font-family="Liberation Sans, sans-serif" font-size="14" fill="#94a3b8" max-width="480">
      Experience full desktop wish tracking fidelity optimized for compact screens.
    </text>

    <!-- Features List -->
    <g transform="translate(0, 140)">
      <!-- Bullet 1 -->
      <circle cx="12" cy="12" r="12" fill="#f59e0b" fill-opacity="0.2"/>
      <text x="12" y="16" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" fill="#fbbf24">✓</text>
      <text x="36" y="16" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="700" fill="#ffffff">Dynamic Screen Adaptation (360px to 4K)</text>
      <text x="36" y="32" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Fluid responsiveness tailored for small phones and large foldables.</text>

      <!-- Bullet 2 -->
      <circle cx="12" cy="62" r="12" fill="#10b981" fill-opacity="0.2"/>
      <text x="12" y="66" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" fill="#34d399">✓</text>
      <text x="36" y="66" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="700" fill="#ffffff">Ergonomic Thumb Bottom Navigation</text>
      <text x="36" y="82" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Switch between Banners, History, and Primos with one hand.</text>

      <!-- Bullet 3 -->
      <circle cx="12" cy="112" r="12" fill="#38bdf8" fill-opacity="0.2"/>
      <text x="12" y="116" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" fill="#38bdf8">✓</text>
      <text x="36" y="116" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="700" fill="#ffffff">Touch-Friendly Curve Scrubbing</text>
      <text x="36" y="132" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Tap and drag across the probability curve for instant odds inspection.</text>

      <!-- Bullet 4 -->
      <circle cx="12" cy="162" r="12" fill="#8b5cf6" fill-opacity="0.2"/>
      <text x="12" y="166" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" fill="#c084fc">✓</text>
      <text x="36" y="166" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="700" fill="#ffffff">Zero Network Dependency</text>
      <text x="36" y="182" font-family="Liberation Sans, sans-serif" font-size="11" fill="#94a3b8">Runs 100% locally via AndroidX WebViewAssetLoader.</text>
    </g>

    <!-- Download APK Action -->
    <g transform="translate(0, 390)">
      <rect width="210" height="42" rx="12" fill="#3b82f6"/>
      <text x="105" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="900" fill="#ffffff">📱 Download Android APK</text>
    </g>
  </g>

  <!-- Right Side: Realistic Phone Mockup -->
  <g transform="translate(750, 45)">
    <!-- Outer Phone Bezel -->
    <rect width="290" height="550" rx="36" fill="url(#phoneFrame)" stroke="#475569" stroke-width="3"/>
    
    <!-- Phone Screen Interior -->
    <g transform="translate(10, 10)">
      <rect width="270" height="530" rx="28" fill="#0b0e17"/>

      <!-- Camera Notch Pill -->
      <rect x="95" y="6" width="80" height="14" rx="7" fill="#000000"/>

      <!-- Phone App Header -->
      <g transform="translate(15, 30)">
        <text x="0" y="14" font-family="Liberation Sans, sans-serif" font-size="13" font-weight="900" fill="#ffffff">Paimon's Ledger</text>
        <rect x="180" y="0" width="60" height="18" rx="6" fill="#1e293b"/>
        <text x="186" y="13" font-family="Liberation Mono, monospace" font-size="10" font-weight="800" fill="#38bdf8">✦ 8,420</text>
      </g>

      <!-- Mobile Banner Card -->
      <g transform="translate(12, 58)">
        <rect width="246" height="230" rx="16" fill="#13192e" stroke="#334155"/>
        <text x="12" y="22" font-family="Liberation Sans, sans-serif" font-size="9" font-weight="800" fill="#fbbf24">CHARACTER EVENT WISH</text>
        <text x="12" y="38" font-family="Liberation Sans, sans-serif" font-size="12" font-weight="800" fill="#ffffff">Ode of Resurrection</text>

        <!-- Big Pity Badge -->
        <rect x="12" y="48" width="120" height="48" rx="10" fill="#0b0f19"/>
        <text x="20" y="78" font-family="Liberation Mono, monospace" font-size="22" font-weight="900" fill="#ffffff">62 <tspan font-size="12" fill="#64748b">/ 90</tspan></text>
        <rect x="140" y="52" width="94" height="18" rx="6" fill="#10b981" fill-opacity="0.2"/>
        <text x="187" y="65" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="8" font-weight="800" fill="#34d399">✓ GUARANTEED</text>
        <text x="140" y="84" font-family="Liberation Sans, sans-serif" font-size="9" font-weight="700" fill="#fbbf24">12 to Soft Pity</text>

        <!-- Mini Curve -->
        <path d="M 12,145 Q 80,140 140,120 Q 180,95 230,70 L 230,150 L 12,150 Z" fill="#38bdf8" fill-opacity="0.15"/>
        <path d="M 12,145 Q 80,140 140,120 Q 180,95 230,70" fill="none" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="150" cy="115" r="4" fill="#fbbf24"/>

        <!-- Quick Wish Buttons -->
        <rect x="12" y="180" width="105" height="32" rx="8" fill="#f59e0b"/>
        <text x="64" y="200" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="800" fill="#0b0e17">+1 Wish</text>

        <rect x="129" y="180" width="105" height="32" rx="8" fill="#1e293b" stroke="#334155"/>
        <text x="181" y="200" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#ffffff">+10 Pulls</text>
      </g>

      <!-- Target Goal Mini Card -->
      <g transform="translate(12, 300)">
        <rect width="246" height="75" rx="14" fill="#141c30" stroke="#f59e0b" stroke-opacity="0.4"/>
        <text x="12" y="20" font-family="Liberation Sans, sans-serif" font-size="9" font-weight="800" fill="#fbbf24">TARGET: MAVUIKA (PYRO)</text>
        <text x="12" y="36" font-family="Liberation Sans, sans-serif" font-size="11" font-weight="700" fill="#ffffff">Guarantee Ready in 12 Days</text>
        
        <rect x="12" y="46" width="222" height="8" rx="4" fill="#0b0f19"/>
        <rect x="12" y="46" width="195" height="8" rx="4" fill="#f59e0b"/>
      </g>

      <!-- Recent 5-Star History Pill on Mobile -->
      <g transform="translate(12, 385)">
        <rect width="246" height="40" rx="10" fill="#1e1b4b" stroke="#6366f1"/>
        <text x="12" y="24" font-family="Liberation Sans, sans-serif" font-size="10" font-weight="700" fill="#e0e7ff">⚡ Raiden Shogun</text>
        <text x="230" y="24" text-anchor="end" font-family="Liberation Mono, monospace" font-size="11" font-weight="800" fill="#fbbf24">76p</text>
      </g>

      <!-- Bottom Ergonomic Navigation Bar -->
      <g transform="translate(0, 480)">
        <rect width="270" height="50" rx="0" fill="#0d1220" stroke="#1e293b"/>
        
        <!-- Tab 1: Banners (Active) -->
        <g transform="translate(25, 10)">
          <circle cx="10" cy="10" r="10" fill="#f59e0b" fill-opacity="0.2"/>
          <text x="10" y="14" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="9" fill="#fbbf24">🧭</text>
          <text x="10" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="7" font-weight="700" fill="#fbbf24">Banners</text>
        </g>

        <!-- Tab 2: History -->
        <g transform="translate(75, 10)">
          <text x="10" y="14" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="9">📜</text>
          <text x="10" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="7" fill="#94a3b8">History</text>
        </g>

        <!-- Tab 3: Primos -->
        <g transform="translate(125, 10)">
          <text x="10" y="14" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="9">💎</text>
          <text x="10" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="7" fill="#94a3b8">Primos</text>
        </g>

        <!-- Tab 4: Import -->
        <g transform="translate(175, 10)">
          <text x="10" y="14" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="9">📥</text>
          <text x="10" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="7" fill="#94a3b8">Import</text>
        </g>

        <!-- Tab 5: AI Paimon -->
        <g transform="translate(225, 10)">
          <text x="10" y="14" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="9">🤖</text>
          <text x="10" y="26" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="7" fill="#94a3b8">Paimon</text>
        </g>
      </g>
    </g>
  </g>
</svg>`;

saveSvgAndPng('mobile-preview', mobileSvg, 1200, 640);

// Also copy icon.png into docs/screenshots/icon.png if needed
if (fs.existsSync(path.resolve('icon.png'))) {
  fs.copyFileSync(path.resolve('icon.png'), path.join(docsDir, 'icon.png'));
  console.log('✓ Copied icon.png to docs/screenshots/icon.png');
}

console.log('All README showcase assets successfully generated!');
