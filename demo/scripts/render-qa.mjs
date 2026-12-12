// Bundles PassItOnPromo ONCE and renders key QA stills across all 9 scenes into out/qa/
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const qaDir = path.join(root, 'out', 'qa');
fs.mkdirSync(qaDir, { recursive: true });

const FRAMES = [
  { name: '01-s1-open-hold.png', frame: 55 },
  { name: '02-s2-hero-hover.png', frame: 84 + 98 },
  { name: '03-s2-hero-hold.png', frame: 84 + 155 },
  { name: '04-s3-title1.png', frame: 256 + 34 },
  { name: '05-s4-deck-orbit.png', frame: 310 + 20 },
  { name: '06-s4-deck-full.png', frame: 310 + 124 },
  { name: '07-s5-filter-typing.png', frame: 460 + 36 },
  { name: '08-s5-filter-settled.png', frame: 460 + 105 },
  { name: '09-s6-swap-flip.png', frame: 595 + 78 },
  { name: '10-s6-swap-hold.png', frame: 595 + 142 },
  { name: '11-s7-title2.png', frame: 755 + 34 },
  { name: '12-s8-room-chat.png', frame: 809 + 34 },
  { name: '13-s8-room-full.png', frame: 809 + 138 },
  { name: '14-s9-outro-fly.png', frame: 969 + 30 },
  { name: '15-s9-outro-hold.png', frame: 969 + 115 },
];

console.log('Bundling PassItOnPromo...');
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src', 'index.ts'),
  publicDir: path.join(root, 'public'),
});

const comp = await selectComposition({
  serveUrl,
  id: 'PassItOnPromo',
  inputProps: { bgm: true },
});

for (const item of FRAMES) {
  const outPath = path.join(qaDir, item.name);
  await renderStill({
    composition: comp,
    serveUrl,
    frame: item.frame,
    output: outPath,
    inputProps: { bgm: true },
  });
  console.log(`Rendered ${item.name} (f${item.frame})`);
}
console.log('All QA stills rendered to', qaDir);
