const sharp = require('sharp');
const fs = require('fs');

async function compressImage() {
  try {
    await sharp('public/og-image.jpg')
      .jpeg({ quality: 60 }) // compress it
      .toFile('public/og-image-compressed.jpg');
    
    // replace original
    fs.renameSync('public/og-image-compressed.jpg', 'public/og-image.jpg');
    console.log('Compressed OG image successfully.');
  } catch (err) {
    console.error('Error compressing image:', err);
  }
}

compressImage();
