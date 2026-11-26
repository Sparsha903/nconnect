const PDFDocument = require('pdfkit');
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'uploads', 'certificates');
exports.generate = ({ certificateId, name, eventTitle, eventDate }) => new Promise((resolve, reject) => {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${certificateId}.pdf`);
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
  const out = fs.createWriteStream(file); doc.pipe(out);
  const W = doc.page.width, H = doc.page.height;
  doc.rect(20, 20, W - 40, H - 40).lineWidth(4).stroke('#10104c');
  doc.rect(30, 30, W - 60, H - 60).lineWidth(1).stroke('#e9c04a');
  doc.fillColor('#b9282a').font('Helvetica-Bold').fontSize(34).text('nConnect', 0, 80, { align: 'center' });
  doc.fillColor('#10104c').fontSize(14).font('Helvetica').text('by NammaQA', { align: 'center' });
  doc.moveDown(1.5).font('Helvetica-Bold').fontSize(28).text('Certificate of Participation', { align: 'center' });
  doc.moveDown(1).font('Helvetica').fontSize(14).text('This is to certify that', { align: 'center' });
  doc.moveDown(.5).font('Helvetica-Bold').fontSize(30).fillColor('#b9282a').text(name, { align: 'center' });
  doc.moveDown(.5).font('Helvetica').fontSize(14).fillColor('#10104c')
    .text(`participated in ${eventTitle} held on ${new Date(eventDate).toDateString()}.`, { align: 'center' });
  doc.fontSize(10).fillColor('#5a6080').text(`Certificate ID: ${certificateId}`, 0, H - 80, { align: 'center' });
  doc.end();
  out.on('finish', () => resolve(file)); out.on('error', reject);
});
