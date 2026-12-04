// Renders the fork's VisualCI documents with the PDFKit built from this commit (js/pdfkit.js).
import { createRequire } from 'node:module';
import { createWriteStream, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const PDFDocument = require('../js/pdfkit.js');
const out = process.argv[2] || 'visualci-out';
mkdirSync(out, { recursive: true });

function render(name, draw) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', info: { CreationDate: new Date(0) } });
    const stream = createWriteStream(join(out, `${name}.pdf`));
    stream.on('finish', resolve);
    doc.pipe(stream);
    draw(doc);
    doc.end();
  });
}

// A colour photo-style JPEG, the way most documents use one.
await render('jpeg-colour', (doc) => {
  doc.fontSize(20).fillColor('#1a56db').text('PDFKit JPEG colour check');
  doc.image('visualci/colour.jpg', 50, 100, { width: 495 });
});

// PDFKit's own test JPEGs, on one page.
await render('test-images', (doc) => {
  doc.fontSize(16).fillColor('black').text("PDFKit's own test JPEGs");
  doc.image('tests/images/sampleImage.jpg', 50, 90, { fit: [240, 200] });
  doc.image('tests/images/bee.jpg', 305, 90, { fit: [240, 200] });
  doc.image('tests/images/orientation-1.jpeg', 50, 320, { fit: [240, 200] });
  doc.image('tests/images/issue-1175.jpeg', 305, 320, { fit: [240, 200] });
});

// A control: text, colour fills and a PNG, which the JPEG parser doesn't touch.
await render('control', (doc) => {
  doc.fontSize(16).fillColor('black').text('Control: text, vector shapes and a PNG');
  doc.rect(50, 90, 150, 100).fill('#d62728');
  doc.circle(330, 140, 50).fill('#2ca02c');
  doc.polygon([430, 190], [490, 90], [545, 190]).fill('#1f77b4');
  doc.image('tests/images/bee.png', 50, 220, { fit: [240, 200] });
  doc.fillColor('#333').fontSize(11).text('The quick brown fox jumps over the lazy dog. '.repeat(8), 305, 220, { width: 240 });
});
