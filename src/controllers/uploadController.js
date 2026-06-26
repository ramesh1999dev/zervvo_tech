const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const sharp = require('sharp');
const config = require('../config/env');

const uploadDir = path.resolve(process.cwd(), config.upload.dir);

// Ensure the upload directory exists.
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * POST /api/upload
 * Accepts a single image (field name: "image"), resizes/compresses it
 * with sharp, and stores it on local disk.
 */
async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded. Use form field "image".' });
    }

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.webp`;
    const outputPath = path.join(uploadDir, filename);

    // Resize (max 1024px wide, keep aspect ratio) and compress to WebP.
    const processed = await sharp(req.file.buffer)
      .rotate()
      .resize({ width: 1024, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    fs.writeFileSync(outputPath, processed);

    return res.status(201).json({
      message: 'Image uploaded and processed successfully',
      file: {
        filename,
        path: path.join(config.upload.dir, filename),
        originalName: req.file.originalname,
        originalSize: req.file.size,
        processedSize: processed.length,
        mimeType: 'image/webp',
        uploadedBy: req.user.id,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { uploadImage };
