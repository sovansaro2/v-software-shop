import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const PORT = 3000;
const ADMIN_EMAIL = 'sovansaro2025@gmail.com';

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const PACKAGES_DIR = path.resolve(UPLOADS_ROOT, 'packages');
const MEDIA_DIR = path.resolve(UPLOADS_ROOT, 'media');
const AVATARS_DIR = path.resolve(UPLOADS_ROOT, 'avatars');

fs.mkdirSync(PACKAGES_DIR, { recursive: true });
fs.mkdirSync(MEDIA_DIR, { recursive: true });
fs.mkdirSync(AVATARS_DIR, { recursive: true });

// Initialize Firebase Admin strictly with projectId (verifyIdToken needs no IAM)
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

const ALLOWED_PACKAGE_EXTENSIONS = new Set([
  '.exe',
  '.msi',
  '.dmg',
  '.pkg',
  '.zip',
  '.gz',
  '.tgz',
  '.7z',
  '.deb',
  '.rpm',
  '.appimage',
  '.apk',
  '.aab',
  '.ipa',
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const SAFE_FILENAME_PATTERN = /^[a-zA-Z0-9._\-]+$/;

interface AdminRequest extends Request {
  adminUser?: DecodedIdToken;
}

interface AuthenticatedRequest extends Request {
  authUser?: DecodedIdToken;
}

function getSafeUidPrefix(uid: string): string {
  return uid.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
}

function extractFirebaseToken(req: Request): string {
  const customHeader = req.headers['x-firebase-auth'];
  const rawCustom = Array.isArray(customHeader) ? customHeader[0] : customHeader;
  const authHeader = req.headers.authorization;
  return (
    (typeof rawCustom === 'string' && rawCustom.trim()) ||
    (authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '')
  );
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx += 1;
  }
  const decimals = unitIdx === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(decimals)} ${units[unitIdx]}`;
}

function getSafeExtension(originalName: string): string {
  const lower = originalName.trim().toLowerCase();
  if (lower.endsWith('.tar.gz')) return '.gz';
  return path.extname(lower);
}

function isValidImageFileHeader(filePath: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    if (bytesRead < 12) return false;

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPng =
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a;

    // JPEG: FF D8 FF
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;

    // WebP: RIFF .... WEBP
    const isWebp =
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP';

    return isPng || isJpeg || isWebp;
  } catch {
    return false;
  }
}

async function requireAuthenticatedUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const idToken = extractFirebaseToken(req);
  if (!idToken) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (!decoded.uid || !getSafeUidPrefix(decoded.uid)) {
      res.status(401).json({ error: 'Invalid authentication token.' });
      return;
    }
    req.authUser = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

async function requireAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction
) {
  const idToken = extractFirebaseToken(req);

  if (!idToken) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (
      decoded.email_verified !== true ||
      decoded.email?.toLowerCase() !== ADMIN_EMAIL
    ) {
      res.status(403).json({ error: 'Administrator access required.' });
      return;
    }
    req.adminUser = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

const packageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, PACKAGES_DIR),
    filename: (_req, file, cb) => {
      const ext = getSafeExtension(file.originalname);
      if (!ALLOWED_PACKAGE_EXTENSIONS.has(ext)) {
        cb(new Error('UNSUPPORTED_PACKAGE_TYPE'), '');
        return;
      }
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 250 * 1024 * 1024, // 250 MB max installer package
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = getSafeExtension(file.originalname);
    if (!ALLOWED_PACKAGE_EXTENSIONS.has(ext)) {
      cb(new Error('UNSUPPORTED_PACKAGE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, MEDIA_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname.trim().toLowerCase());
      if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
        cb(new Error('UNSUPPORTED_IMAGE_TYPE'), '');
        return;
      }
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max image
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname.trim().toLowerCase());
    const mime = (file.mimetype || '').toLowerCase();
    const mimeAllowed =
      ALLOWED_IMAGE_MIMES.has(mime) ||
      mime === 'image/pjpeg' ||
      mime === 'application/octet-stream' ||
      mime === '';
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext) || !mimeAllowed) {
      cb(new Error('UNSUPPORTED_IMAGE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

const avatarUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, AVATARS_DIR),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname.trim().toLowerCase());
      if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
        cb(new Error('UNSUPPORTED_IMAGE_TYPE'), '');
        return;
      }
      const authReq = req as AuthenticatedRequest;
      const uidPrefix = getSafeUidPrefix(authReq.authUser?.uid ?? '');
      if (!uidPrefix) {
        cb(new Error('AUTH_REQUIRED'), '');
        return;
      }
      cb(null, `${uidPrefix}_${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max profile photo
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname.trim().toLowerCase());
    const mime = (file.mimetype || '').toLowerCase();
    const mimeAllowed =
      ALLOWED_IMAGE_MIMES.has(mime) ||
      mime === 'image/pjpeg' ||
      mime === 'application/octet-stream' ||
      mime === '';
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext) || !mimeAllowed) {
      cb(new Error('UNSUPPORTED_IMAGE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

function resolveConfinedUploadPath(
  bucket: string,
  filename: string
): string | null {
  if (bucket !== 'packages' && bucket !== 'media' && bucket !== 'avatars') {
    return null;
  }
  if (!SAFE_FILENAME_PATTERN.test(filename) || filename.includes('..')) {
    return null;
  }
  const baseDir =
    bucket === 'packages'
      ? PACKAGES_DIR
      : bucket === 'avatars'
        ? AVATARS_DIR
        : MEDIA_DIR;
  const resolved = path.resolve(baseDir, filename);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Upload installer package (Admin only)
  app.post(
    '/api/admin/upload/package',
    requireAdmin,
    (req: Request, res: Response) => {
      packageUpload.single('file')(req, res, (err) => {
        if (err) {
          if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({ error: 'File exceeds the 250 MB size limit.' });
            return;
          }
          res.status(400).json({
            error:
              err.message === 'UNSUPPORTED_PACKAGE_TYPE'
                ? 'Unsupported installer format. Allowed: .exe, .msi, .dmg, .pkg, .zip, .7z, .deb, .rpm, .apk, .ipa.'
                : 'Package upload failed.',
          });
          return;
        }

        if (!req.file) {
          res.status(400).json({ error: 'No file provided.' });
          return;
        }

        const safeOriginalName = path
          .basename(req.file.originalname)
          .slice(0, 200);
        res.status(201).json({
          url: `/api/uploads/packages/${req.file.filename}`,
          fileName: req.file.filename,
          originalName: safeOriginalName,
          sizeBytes: req.file.size,
          sizeFormatted: formatFileSize(req.file.size),
        });
      });
    }
  );

  // Upload icon or screenshot image (Admin only)
  app.post(
    '/api/admin/upload/image',
    requireAdmin,
    (req: Request, res: Response) => {
      imageUpload.single('file')(req, res, (err) => {
        if (err) {
          if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({ error: 'Image exceeds the 10 MB size limit.' });
            return;
          }
          res.status(400).json({
            error:
              err.message === 'UNSUPPORTED_IMAGE_TYPE'
                ? 'Unsupported image format. Allowed: PNG, JPG, WebP.'
                : 'Image upload failed.',
          });
          return;
        }

        if (!req.file) {
          res.status(400).json({ error: 'No image provided.' });
          return;
        }

        if (!isValidImageFileHeader(req.file.path)) {
          fs.unlink(req.file.path, () => {});
          res.status(400).json({
            error: 'Unsupported image format. Allowed: PNG, JPG, WebP.',
          });
          return;
        }

        res.status(201).json({
          url: `/api/uploads/media/${req.file.filename}`,
          fileName: req.file.filename,
          sizeBytes: req.file.size,
        });
      });
    }
  );

  // Remove uploaded asset (Admin only)
  app.delete(
    '/api/admin/upload',
    requireAdmin,
    (req: Request, res: Response) => {
      const targetUrl =
        typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      const match = /^\/api\/uploads\/(packages|media)\/([a-zA-Z0-9._\-]+)$/.exec(
        targetUrl
      );
      if (!match) {
        res.status(400).json({ error: 'Invalid upload URL.' });
        return;
      }

      const [, bucket, filename] = match;
      const resolved = resolveConfinedUploadPath(bucket, filename);
      if (!resolved) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }

      fs.unlink(resolved, (unlinkErr) => {
        if (unlinkErr && unlinkErr.code !== 'ENOENT') {
          res.status(500).json({ error: 'Could not delete uploaded file.' });
          return;
        }
        res.json({ deleted: true });
      });
    }
  );

  // Upload profile avatar photo (Authenticated account owner)
  app.post(
    '/api/account/avatar',
    requireAuthenticatedUser,
    (req: AuthenticatedRequest, res: Response) => {
      avatarUpload.single('file')(req, res, (err) => {
        if (err) {
          if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({ error: 'Profile photo exceeds the 5 MB size limit.' });
            return;
          }
          res.status(400).json({
            error:
              err.message === 'UNSUPPORTED_IMAGE_TYPE'
                ? 'Unsupported image format. Allowed: PNG, JPG, WebP.'
                : 'Profile photo upload failed.',
          });
          return;
        }

        if (!req.file) {
          res.status(400).json({ error: 'No image provided.' });
          return;
        }

        if (!isValidImageFileHeader(req.file.path)) {
          fs.unlink(req.file.path, () => {});
          res.status(400).json({
            error: 'Unsupported image format. Allowed: PNG, JPG, WebP.',
          });
          return;
        }

        res.status(201).json({
          url: `/api/uploads/avatars/${req.file.filename}`,
          fileName: req.file.filename,
          sizeBytes: req.file.size,
        });
      });
    }
  );

  // Remove own uploaded profile avatar photo (strictly bound to authenticated UID)
  app.delete(
    '/api/account/avatar',
    requireAuthenticatedUser,
    (req: AuthenticatedRequest, res: Response) => {
      const targetUrl =
        typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      const match = /^\/api\/uploads\/avatars\/([a-zA-Z0-9._\-]+)$/.exec(
        targetUrl
      );
      if (!match) {
        res.status(400).json({ error: 'Invalid avatar URL.' });
        return;
      }

      const filename = match[1];
      const uidPrefix = getSafeUidPrefix(req.authUser?.uid ?? '');
      if (!uidPrefix || !filename.startsWith(`${uidPrefix}_`)) {
        res.status(403).json({ error: 'You can only remove your own avatar.' });
        return;
      }

      const resolved = resolveConfinedUploadPath('avatars', filename);
      if (!resolved) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }

      fs.unlink(resolved, (unlinkErr) => {
        if (unlinkErr && unlinkErr.code !== 'ENOENT') {
          res.status(500).json({ error: 'Could not delete avatar file.' });
          return;
        }
        res.json({ deleted: true });
      });
    }
  );

  // Serve uploaded packages & images with strict confinement
  app.get('/api/uploads/:bucket/:filename', (req: Request, res: Response) => {
    const bucket = String(req.params.bucket ?? '');
    const filename = String(req.params.filename ?? '');
    const resolved = resolveConfinedUploadPath(bucket, filename);

    if (!resolved || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (bucket === 'packages') {
      const downloadName =
        typeof req.query.name === 'string' && req.query.name.trim()
          ? path.basename(req.query.name.trim()).replace(/[^a-zA-Z0-9._\- ]/g, '_')
          : filename;
      res.download(resolved, downloadName);
      return;
    }

    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) return;
    res.status(400).json({ error: 'Invalid request.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`V Software server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
