import multer from "multer";
import path from "path";
import fs from "fs";
import { createId } from "@paralleldrive/cuid2";
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
/**
 * Allowed file extensions mapped to their valid MIME types.
 * This acts as the first line of defense — files with disallowed extensions
 * or mismatched MIME types are rejected BEFORE being written to disk.
 * Per-controller validateFileType() calls provide defense-in-depth via magic bytes.
 */
const ALLOWED_FILE_TYPES = {
    // Images
    ".jpg": ["image/jpeg"],
    ".jpeg": ["image/jpeg"],
    ".png": ["image/png"],
    ".gif": ["image/gif"],
    ".webp": ["image/webp"],
    ".svg": ["image/svg+xml"],
    // Documents (confirmed by user: PDF, images, and Office docs)
    ".pdf": ["application/pdf"],
    ".doc": ["application/msword"],
    ".docx": [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    ".xls": ["application/vnd.ms-excel"],
    ".xlsx": [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
    // Videos (used by gallery, press releases, complaints, corruption, outdoor activities, etc.)
    ".mp4": ["video/mp4"],
    ".webm": ["video/webm"],
    ".mov": ["video/quicktime"],
    ".avi": ["video/x-msvideo"],
    ".mkv": ["video/x-matroska"],
};
const ALLOWED_EXTENSIONS = new Set(Object.keys(ALLOWED_FILE_TYPES));
export const upload = (filePath) => {
    const DIR = path.join(UPLOAD_DIR, `/${filePath}`);
    if (!fs.existsSync(DIR)) {
        fs.mkdirSync(DIR, { recursive: true });
    }
    const storage = multer.diskStorage({
        destination: (_req, _file, cb) => {
            cb(null, DIR);
        },
        filename: (_req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase();
            const base = path
                .basename(file.originalname, ext)
                .replace(/\s+/g, "_")
                .slice(0, 50);
            cb(null, `${base}-${createId()}${ext}`);
        },
    });
    return multer({
        storage,
        limits: { fileSize: 100 * 1024 * 1024, fieldSize: 10 * 1024 * 1024 },
        fileFilter: (_req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase();
            // 1. Check extension is in allow-list
            if (!ALLOWED_EXTENSIONS.has(ext)) {
                return cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", file.fieldname));
            }
            // 2. Check declared MIME type matches extension
            const allowedMimes = ALLOWED_FILE_TYPES[ext];
            if (allowedMimes && !allowedMimes.includes(file.mimetype)) {
                return cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", file.fieldname));
            }
            cb(null, true);
        },
    });
};
export const uploadMemory = multer({ storage: multer.memoryStorage() });
