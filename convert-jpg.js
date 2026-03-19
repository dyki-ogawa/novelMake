import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

async function convertToJpgUnder5MB(inputPath) {
  const ext = path.extname(inputPath).toLowerCase();
  const baseName = path.basename(inputPath, ext);
  const dir = path.dirname(inputPath);
  const outputPath = path.join(dir, `${baseName}_converted.jpg`);

  let quality = 90;
  let buffer;

  // Binary search for the right quality
  let low = 10, high = 95;
  while (low <= high) {
    quality = Math.floor((low + high) / 2);
    buffer = await sharp(inputPath)
      .jpeg({ quality, mozjpeg: false })
      .toBuffer();

    if (buffer.length <= MAX_SIZE) {
      low = quality + 1;
    } else {
      high = quality - 1;
    }
  }

  // Use the highest quality that fits under 5MB
  if (buffer.length > MAX_SIZE) {
    // Try progressively lower quality
    for (quality = 60; quality >= 10; quality -= 5) {
      buffer = await sharp(inputPath)
        .jpeg({ quality })
        .toBuffer();
      if (buffer.length <= MAX_SIZE) break;
    }
  }

  await fs.writeFile(outputPath, buffer);
  const sizeMB = (buffer.length / 1024 / 1024).toFixed(2);
  console.log(`${path.basename(inputPath)} -> ${path.basename(outputPath)} (quality=${quality}, ${sizeMB}MB)`);
  return outputPath;
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node convert-jpg.js <image1> [image2] ...');
  process.exit(1);
}

for (const file of args) {
  try {
    await convertToJpgUnder5MB(file);
  } catch (err) {
    console.error(`Error processing ${file}: ${err.message}`);
  }
}
