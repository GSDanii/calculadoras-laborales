// Genera public/og.png (1200×630), la imagen que se muestra al compartir la web.
// Uso: npm run og
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const salida = fileURLToPath(new URL('../public/og.png', import.meta.url));
const fuente = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#22d3ee"/>
    </linearGradient>
    <linearGradient id="mark" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#22d3ee"/>
    </linearGradient>
    <radialGradient id="glow1" cx="25%" cy="20%" r="55%">
      <stop offset="0" stop-color="#7c5cff" stop-opacity="0.35"/><stop offset="1" stop-color="#7c5cff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="85%" cy="10%" r="45%">
      <stop offset="0" stop-color="#22d3ee" stop-opacity="0.22"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#090b10"/>
  <rect width="1200" height="630" fill="url(#glow1)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>

  <rect x="80" y="80" width="56" height="56" rx="16" fill="url(#mark)"/>
  <text x="156" y="122" font-family="${fuente}" font-size="40" font-weight="800" fill="#eef1f7">nomina<tspan fill="#22d3ee">lab</tspan></text>

  <text x="80" y="300" font-family="${fuente}" font-size="84" font-weight="800" fill="#eef1f7" letter-spacing="-3">Calculadora de</text>
  <text x="80" y="398" font-family="${fuente}" font-size="84" font-weight="800" fill="url(#grad)" letter-spacing="-3">sueldo neto</text>
  <text x="80" y="470" font-family="${fuente}" font-size="32" fill="#8f99ad">Gratis y sin registro · Algoritmo oficial de retenciones de la AEAT</text>

  <rect x="80" y="530" width="640" height="14" rx="7" fill="#22d3ee"/>
  <rect x="726" y="530" width="64" height="14" rx="7" fill="#7c5cff"/>
  <rect x="796" y="530" width="164" height="14" rx="7" fill="#f472b6"/>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(salida);
console.log(`Generado ${salida}`);
