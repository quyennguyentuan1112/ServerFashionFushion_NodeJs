"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImage = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const multer_1 = __importDefault(require("multer"));
const multer_s3_1 = __importDefault(require("multer-s3"));
const path_1 = __importDefault(require("path"));
const filetypes = /jpeg|jpg|png/;
const AWS_S3_ACCOUNT_ID = process.env.AWS_S3_ACCOUNT_ID;
const AWS_S3_ACCESS_KEY_ID = process.env.AWS_S3_ACCESS_KEY_ID;
const AWS_S3_SECRET_ACCESS_KEY = process.env.AWS_S3_SECRET_ACCESS_KEY;
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET;
if (!AWS_S3_ACCOUNT_ID || !AWS_S3_ACCESS_KEY_ID || !AWS_S3_SECRET_ACCESS_KEY || !AWS_S3_BUCKET) {
    throw new Error('AWS_S3_ACCOUNT_ID or AWS_S3_ACCESS_KEY_ID or AWS_S3_SECRET_ACCESS_KEY or AWS_S3_BUCKET is not defined.');
}
const s3 = new client_s3_1.S3Client({
    credentials: {
        accessKeyId: AWS_S3_ACCESS_KEY_ID,
        secretAccessKey: AWS_S3_SECRET_ACCESS_KEY
    },
    region: 'auto'
});
const s3Storage = (folder) => (0, multer_s3_1.default)({
    s3: s3,
    bucket: AWS_S3_BUCKET,
    acl: 'public-read',
    metadata: (req, file, cb) => {
        cb(null, { fieldname: file.fieldname });
    },
    key: (req, file, cb) => {
        const dir = `${folder}/`;
        const fileName = Date.now() + '_' + file.fieldname + '_' + file.originalname;
        cb(null, dir + fileName);
    }
});
function sanitizeFile(file, cb) {
    // Define the allowed extension
    const fileExts = ['.png', '.jpg', '.jpeg', '.gif'];
    // Check allowed extensions
    const isAllowedExt = fileExts.includes(path_1.default.extname(file.originalname.toLowerCase()));
    // Mime type must be an image
    const isAllowedMimeType = file.mimetype.startsWith('image/');
    if (isAllowedExt && isAllowedMimeType) {
        return cb(null, true); // no errors
    }
    else {
        // pass error msg to callback, which can be displayed in frontend
        cb(new Error('Error: File type not allowed!'));
    }
}
const uploadImage = (folder, fileSizeMb) => (0, multer_1.default)({
    storage: s3Storage(folder),
    fileFilter: (req, file, callback) => {
        sanitizeFile(file, callback);
    },
    limits: {
        fileSize: fileSizeMb ? 1024 * 1024 * fileSizeMb : 1024 * 1024 * 1 // 1mb file size
    }
});
exports.uploadImage = uploadImage;
