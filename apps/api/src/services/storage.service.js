const path = require('path');
const fs = require('fs');
const multer = require('multer');
const env = require('../config/env.config');
const logger = require('../config/logger.config');

const uploadDir = path.resolve(env.UPLOAD_DIR);

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
    cb(null, `foto-${uniqueSuffix}${safeExt}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Gunakan JPEG, PNG, atau WebP.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.MAX_FILE_SIZE },
});

const deleteFile = (filePath) => {
  if (!filePath) return;
  const fullPath = path.resolve(filePath);
  // Security: ensure the resolved path is within the upload directory
  if (!fullPath.startsWith(uploadDir + path.sep) && fullPath !== uploadDir) {
    logger.warn(`Blocked attempt to delete file outside upload dir: ${fullPath}`);
    return;
  }
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    logger.info(`File deleted: ${fullPath}`);
  }
};

const getFileUrl = (filename) => {
  if (!filename) return null;
  return `${env.APP_URL}/uploads/${filename}`;
};

module.exports = { upload, deleteFile, getFileUrl };
