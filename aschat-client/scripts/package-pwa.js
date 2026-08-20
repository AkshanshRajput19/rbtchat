const path = require('path');
const fs = require('fs');
const archiver = require('archiver');

const buildDir = path.resolve(__dirname, '..', 'dist');
const outDir = path.resolve(__dirname, '..', 'pwa-packages');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const timestamp = Date.now();
const outFile = path.join(outDir, `rbtchat-pwa-${timestamp}.zip`);

if (!fs.existsSync(buildDir)) {
  console.error('Build directory not found. Run `npm run build` first.');
  process.exit(1);
}

const output = fs.createWriteStream(outFile);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log('Created package:', outFile, archive.pointer(), 'bytes');
});

archive.pipe(output);
archive.directory(buildDir, false);
archive.finalize();

// also write a 'latest' copy for easy download
output.on('close', () => {
  const latestPath = path.join(outDir, 'rbtchat-pwa-latest.zip');
  try {
    fs.copyFileSync(outFile, latestPath);
    console.log('Updated latest package at', latestPath);
  } catch (err) {
    console.warn('Could not write latest package copy:', err.message);
  }
});
