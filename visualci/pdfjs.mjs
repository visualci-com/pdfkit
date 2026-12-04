// Renders each PDF with PDFKit's own test renderer (tests/visual/pdf2png.js, pdf.js) and
// reports how much colour each page has, to see what PDFKit's screenshot tests would see.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createCanvas, loadImage } from 'canvas';
import { pdf2png } from '../tests/visual/pdf2png.js';

const [src, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
for (const file of readdirSync(src).filter((f) => f.endsWith('.pdf'))) {
  const pages = await pdf2png(readFileSync(join(src, file)));
  for (const [i, png] of pages.entries()) {
    const name = `${file.replace(/\.pdf$/, '')}-p${i + 1}.png`;
    writeFileSync(join(out, name), png);
    const img = await loadImage(png);
    const ctx = createCanvas(img.width, img.height).getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, img.width, img.height).data;
    let coloured = 0;
    for (let p = 0; p < d.length; p += 4) {
      if (Math.max(d[p], d[p + 1], d[p + 2]) - Math.min(d[p], d[p + 1], d[p + 2]) > 40) coloured++;
    }
    console.log(`${name}: ${((100 * coloured) / (d.length / 4)).toFixed(2)}% coloured pixels`);
  }
}
