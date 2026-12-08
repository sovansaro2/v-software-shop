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
const SAFE_DOC_ID_PATTERN = /^[a-zA-Z0-9_\-]{1,128}$/;

interface FirestoreFieldValue {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
}

interface FirestoreRestDoc {
  fields?: Record<string, FirestoreFieldValue>;
}

const FIRESTORE_DOCUMENTS_BASE = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
  firebaseConfig.projectId
)}/databases/${encodeURIComponent(
  firebaseConfig.firestoreDatabaseId || '(default)'
)}/documents`;

async function fetchFirestoreDocAsCaller(
  segments: string[],
  idToken: string
): Promise<{ status: number; fields: Record<string, FirestoreFieldValue> | null }> {
  const safePath = segments.map((seg) => encodeURIComponent(seg)).join('/');
  const response = await fetch(`${FIRESTORE_DOCUMENTS_BASE}/${safePath}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    return { status: response.status, fields: null };
  }

  const parsed = (await response.json()) as FirestoreRestDoc;
  return { status: 200, fields: parsed.fields ?? {} };
}

const FIRESTORE_DATABASE_PATH = `projects/${firebaseConfig.projectId}/databases/${
  firebaseConfig.firestoreDatabaseId || '(default)'
}`;

async function incrementSoftwareDownloadCount(
  softwareId: string,
  idToken: string
): Promise<void> {
  try {
    const documentName = `${FIRESTORE_DATABASE_PATH}/documents/software/${softwareId}`;
    await fetch(
      `https://firestore.googleapis.com/v1/${FIRESTORE_DATABASE_PATH}/documents:commit`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          writes: [
            {
              transform: {
                document: documentName,
                fieldTransforms: [
                  {
                    fieldPath: 'downloadCount',
                    increment: { integerValue: '1' },
                  },
                ],
              },
            },
          ],
        }),
      }
    );
  } catch {
    // Non-blocking metrics update; never fail a verified installer download
  }
}

function buildEmvKhqrPayload(params: {
  merchantName: string;
  accountId: string;
  amountUsd: number;
  tranId: string;
}): string {
  const tlv = (tag: string, value: string) =>
    `${tag}${String(value.length).padStart(2, '0')}${value}`;
  const merchantInfo = tlv('00', params.accountId || 'vsoftware@aba');
  const body =
    tlv('00', '01') +
    tlv('01', '12') +
    tlv('29', merchantInfo) +
    tlv('52', '5734') +
    tlv('53', '840') +
    tlv('54', params.amountUsd.toFixed(2)) +
    tlv('58', 'KH') +
    tlv('59', params.merchantName.slice(0, 25)) +
    tlv('60', 'Phnom Penh') +
    tlv('62', tlv('01', params.tranId.slice(0, 20))) +
    '6304';

  // CRC16-CCITT (0xFFFF) per EMVCo KHQR spec
  let crc = 0xffff;
  for (let i = 0; i < body.length; i++) {
    crc ^= body.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return `${body}${crc.toString(16).toUpperCase().padStart(4, '0')}`;
}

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

function computeFileSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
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
      packageUpload.single('file')(req, res, async (err) => {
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

        try {
          const sha256 = await computeFileSha256(req.file.path);
          const safeOriginalName = path
            .basename(req.file.originalname)
            .slice(0, 200);
          res.status(201).json({
            url: `/api/uploads/packages/${req.file.filename}`,
            fileName: req.file.filename,
            originalName: safeOriginalName,
            sizeBytes: req.file.size,
            sizeFormatted: formatFileSize(req.file.size),
            sha256,
          });
        } catch {
          try {
            fs.unlinkSync(req.file.path);
          } catch {
            // Ignore cleanup failure
          }
          res.status(500).json({ error: 'Failed to compute package SHA-256.' });
        }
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

  // Protected software installer download (verifies Firebase ID token + entitlement)
  app.get('/api/download/:id', async (req: Request, res: Response) => {
    const softwareId = String(req.params.id ?? '').trim();
    if (!SAFE_DOC_ID_PATTERN.test(softwareId)) {
      res.status(400).json({ error: 'Invalid software identifier.' });
      return;
    }

    const idToken = extractFirebaseToken(req);
    if (!idToken) {
      res.status(401).json({ error: 'Authentication required to download.' });
      return;
    }

    let decoded: DecodedIdToken;
    try {
      decoded = await adminAuth.verifyIdToken(idToken);
      if (!decoded.uid || !SAFE_DOC_ID_PATTERN.test(decoded.uid)) {
        res.status(401).json({ error: 'Invalid authentication token.' });
        return;
      }
    } catch {
      res.status(401).json({ error: 'Invalid or expired authentication token.' });
      return;
    }

    const isCallerAdmin =
      decoded.email_verified === true &&
      decoded.email?.toLowerCase() === ADMIN_EMAIL;

    try {
      // 1. Read public catalog metadata to verify publication & pricing status
      const softwareRes = await fetchFirestoreDocAsCaller(
        ['software', softwareId],
        idToken
      );

      if (softwareRes.status === 404) {
        res.status(404).json({ error: 'Software not found.' });
        return;
      }
      if (softwareRes.status === 403 || !softwareRes.fields) {
        res.status(403).json({ error: 'Access denied.' });
        return;
      }

      const appStatus = softwareRes.fields.status?.stringValue ?? '';
      const isFree = softwareRes.fields.isFree?.booleanValue === true;

      if (!isCallerAdmin) {
        if (appStatus !== 'available') {
          res.status(403).json({ error: 'This application is not available for download.' });
          return;
        }

        // Paid software requires a verified active purchase entitlement
        if (!isFree) {
          const purchaseRes = await fetchFirestoreDocAsCaller(
            ['users', decoded.uid, 'purchases', softwareId],
            idToken
          );
          const purchaseStatus = purchaseRes.fields?.status?.stringValue ?? '';
          if (purchaseRes.status !== 200 || purchaseStatus !== 'active') {
            res.status(403).json({ error: 'Purchase required to download this application.' });
            return;
          }
        }
      }

      // 2. Read private package pointer enforced by Firestore security rules
      const pkgRes = await fetchFirestoreDocAsCaller(
        ['software', softwareId, 'private', 'package'],
        idToken
      );

      if (pkgRes.status === 403) {
        res.status(403).json({ error: 'You do not have permission to download this package.' });
        return;
      }
      if (pkgRes.status === 404 || !pkgRes.fields) {
        res.status(404).json({ error: 'Installer package not found.' });
        return;
      }

      const packageUrl = pkgRes.fields.packageUrl?.stringValue ?? '';
      const packageFileName = pkgRes.fields.packageFileName?.stringValue ?? '';

      const pkgMatch = /^\/api\/uploads\/packages\/([a-zA-Z0-9._\-]+)$/.exec(
        packageUrl
      );
      if (!pkgMatch) {
        res.status(404).json({ error: 'Installer package not attached.' });
        return;
      }

      const storedFilename = pkgMatch[1];
      const resolved = resolveConfinedUploadPath('packages', storedFilename);
      if (!resolved || !fs.existsSync(resolved)) {
        res.status(404).json({ error: 'Installer file not found on server.' });
        return;
      }

      const downloadName = packageFileName.trim()
        ? path.basename(packageFileName.trim()).replace(/[^a-zA-Z0-9._\- ]/g, '_')
        : storedFilename;

      // Record verified download in Firestore (non-blocking, enforced by firestore.rules)
      void incrementSoftwareDownloadCount(softwareId, idToken);

      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      res.download(resolved, downloadName);
    } catch {
      res.status(502).json({ error: 'Could not verify download permissions.' });
    }
  });

  // Prepare KHQR / ABA PayWay checkout payload (server-side HMAC signing; never exposes API keys)
  app.post(
    '/api/payments/aba-payway/checkout',
    requireAuthenticatedUser,
    (req: AuthenticatedRequest, res: Response) => {
      const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : '';
      const tranId = typeof req.body?.tranId === 'string' ? req.body.tranId.trim() : '';
      const softwareId =
        typeof req.body?.softwareId === 'string' ? req.body.softwareId.trim() : '';
      const amountUsd = Number(req.body?.amountUsd);
      const paymentMethod =
        req.body?.paymentMethod === 'aba_payway' ? 'aba_payway' : 'khqr';

      if (
        !SAFE_DOC_ID_PATTERN.test(orderId) ||
        !SAFE_DOC_ID_PATTERN.test(softwareId) ||
        !/^[A-Z0-9]{6,24}$/.test(tranId) ||
        !Number.isFinite(amountUsd) ||
        amountUsd < 0.01 ||
        amountUsd > 99999
      ) {
        res.status(400).json({ error: 'Invalid checkout order payload.' });
        return;
      }

      const merchantId = (process.env.ABA_PAYWAY_MERCHANT_ID || '').trim();
      const apiKey = (process.env.ABA_PAYWAY_API_KEY || '').trim();
      const checkoutUrl = (
        process.env.ABA_PAYWAY_API_URL ||
        'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase'
      ).trim();
      const merchantName = (process.env.ABA_KHQR_MERCHANT_NAME || 'V Software').trim();
      const khqrAccountId = (process.env.ABA_KHQR_ACCOUNT_ID || '').trim();

      const now = new Date();
      const reqTime =
        now.getUTCFullYear().toString() +
        String(now.getUTCMonth() + 1).padStart(2, '0') +
        String(now.getUTCDate()).padStart(2, '0') +
        String(now.getUTCHours()).padStart(2, '0') +
        String(now.getUTCMinutes()).padStart(2, '0') +
        String(now.getUTCSeconds()).padStart(2, '0');

      const amountFormatted = amountUsd.toFixed(2);
      const amountKhr = Math.round(amountUsd * 4100);
      const configured = Boolean(merchantId && apiKey);

      const hash = configured
        ? crypto
            .createHmac('sha512', apiKey)
            .update(`${reqTime}${merchantId}${tranId}${amountFormatted}`)
            .digest('base64')
        : undefined;

      const khqrPayload = buildEmvKhqrPayload({
        merchantName,
        accountId: khqrAccountId,
        amountUsd,
        tranId,
      });

      res.json({
        orderId,
        tranId,
        paymentMethod,
        amountUsd,
        amountKhr,
        merchantName,
        khqrPayload,
        configured,
        ...(configured ? { checkoutUrl, reqTime, merchantId, hash } : {}),
      });
    }
  );

  // ABA PayWay server webhook endpoint (HMAC-SHA512 verified with timing-safe comparison)
  app.post('/api/payments/aba-payway/webhook', (req: Request, res: Response) => {
    const apiKey = (process.env.ABA_PAYWAY_API_KEY || '').trim();
    if (!apiKey) {
      res.status(503).json({ error: 'ABA PayWay webhook secret is not configured.' });
      return;
    }

    const tranId = typeof req.body?.tran_id === 'string' ? req.body.tran_id.trim() : '';
    const status = String(req.body?.status ?? '').trim();
    const providedHash = typeof req.body?.hash === 'string' ? req.body.hash.trim() : '';

    if (!tranId || !providedHash) {
      res.status(400).json({ error: 'Missing transaction verification fields.' });
      return;
    }

    const expectedHash = crypto
      .createHmac('sha512', apiKey)
      .update(`${tranId}${status}`)
      .digest('base64');

    const a = Buffer.from(providedHash, 'utf8');
    const b = Buffer.from(expectedHash, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    res.json({ received: true, tranId, verified: true });
  });

  // Admin-only download for testing unsaved draft packages inside Studio
  app.get(
    '/api/admin/upload/package/:filename',
    requireAdmin,
    (req: Request, res: Response) => {
      const filename = String(req.params.filename ?? '');
      const resolved = resolveConfinedUploadPath('packages', filename);
      if (!resolved || !fs.existsSync(resolved)) {
        res.status(404).json({ error: 'Package file not found.' });
        return;
      }

      const downloadName =
        typeof req.query.name === 'string' && req.query.name.trim()
          ? path.basename(req.query.name.trim()).replace(/[^a-zA-Z0-9._\- ]/g, '_')
          : filename;

      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      res.download(resolved, downloadName);
    }
  );

  // Serve public media & avatar images ONLY — packages are NEVER served publicly
  app.get('/api/uploads/:bucket/:filename', (req: Request, res: Response) => {
    const bucket = String(req.params.bucket ?? '');
    if (bucket === 'packages') {
      res.status(403).json({
        error: 'Direct package downloads are disabled. Use /api/download/:id.',
      });
      return;
    }
    if (bucket !== 'media' && bucket !== 'avatars') {
      res.status(404).json({ error: 'File not found.' });
      return;
    }

    const filename = String(req.params.filename ?? '');
    const resolved = resolveConfinedUploadPath(bucket, filename);

    if (!resolved || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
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
