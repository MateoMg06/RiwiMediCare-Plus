import multer from 'multer';
import errorhandler from '../error/errorHandler';

const storage = multer.memoryStorage();

export const uploadSeedFile = multer({
  storage,
  limits: { fileSize: 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const isJson = file.mimetype === 'application/json' || file.originalname.toLowerCase().endsWith('.json');
    if (!isJson) return callback(new errorhandler(400, 'El archivo debe tener formato JSON', 'INVALID_FILE'));
    callback(null, true);
  },
}).single('file');
