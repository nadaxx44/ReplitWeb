import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { requireAdmin } from "../middlewares/requireAdmin";

const UPLOADS_DIR = path.resolve("/home/runner/workspace/uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_IMAGES = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_FILES  = new Set([".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".csv"]);

function makeStorage(prefix: string) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext  = path.extname(file.originalname).toLowerCase();
      const base = path.basename(file.originalname, ext)
        .replace(/[^a-z0-9_-]/gi, "_")
        .toLowerCase()
        .slice(0, 60);
      const ts = Date.now();
      cb(null, `${prefix}-${base}-${ts}${ext}`);
    },
  });
}

const imageUpload = multer({
  storage: makeStorage("img"),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_IMAGES.has(ext)) return cb(null, true);
    cb(new Error(`Only ${[...ALLOWED_IMAGES].join(", ")} images are allowed`));
  },
}).single("file");

const fileUpload = multer({
  storage: makeStorage("file"),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_FILES.has(ext)) return cb(null, true);
    cb(new Error(`Only ${[...ALLOWED_FILES].join(", ")} files are allowed`));
  },
}).single("file");

const router = Router();

router.post("/upload/image", requireAdmin, (req, res) => {
  imageUpload(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : "Upload failed" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file received" });
    }
    res.json({ url: `/api/uploads/${req.file.filename}` });
  });
});

router.post("/upload/file", requireAdmin, (req, res) => {
  fileUpload(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : "Upload failed" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file received" });
    }
    res.json({ url: `/api/uploads/${req.file.filename}`, filename: req.file.originalname });
  });
});

export default router;
