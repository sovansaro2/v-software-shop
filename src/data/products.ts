import type { CategoryInfo, Product } from '../types/product';
import type { AppLanguage } from '../store/languageStore';

export interface StageIdleTheme {
  id: string;
  name: string;
  tagline: string;
  taglineEn: string;
  icon: string;
  colors: [string, string];
}

export const IDLE_STAGE_THEME: StageIdleTheme = {
  id: 'softly-idle',
  name: 'V Software',
  tagline: 'កម្មវិធីកុំព្យូទ័រ · ជ្រើសកម្មវិធីខាងក្រោម',
  taglineEn: 'Desktop Software · Pick an app below',
  icon: 'softly-core',
  colors: ['#2C243D', '#12101C'],
};

export const IDLE_MOBILE_STAGE_THEME: StageIdleTheme = {
  id: 'softly-mobile-idle',
  name: 'V Software Mobile',
  tagline: 'កម្មវិធីទូរស័ព្ទ iOS & Android · ជ្រើសកម្មវិធីខាងក្រោម',
  taglineEn: 'iOS & Android Mobile Apps · Pick an app below',
  icon: 'softly-mobile-core',
  colors: ['#312642', '#13101E'],
};

export const CATEGORIES: CategoryInfo[] = [
  { id: 'software', label: 'Software' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'tools', label: 'Tools' },
  { id: 'games', label: 'Games' },
];

/**
 * Editable demonstration catalog for Softly desktop & mobile software store.
 * Structured as clean JSON-serializable entities ready to be replaced or hydrated
 * by a future REST / GraphQL backend (e.g. GET /api/products?device=desktop|mobile).
 */
export const DESKTOP_PRODUCTS: Product[] = [
  {
    id: 'photopro',
    slug: 'photopro',
    name: 'PhotoPro',
    tagline: 'កែរូបភាពឆាប់រហ័ស',
    taglineEn: 'Fast Pro Photo Studio',
    description:
      'កម្មវិធីកែរូបភាពកម្រិតអាជីព រួមបញ្ចូលមុខងារកែពន្លឺស្វ័យប្រវត្តិ ឯកសារ RAW និងការរៀបចំ Layers បានយ៉ាងរហ័ស។',
    descriptionEn:
      'Professional desktop photo editor featuring instant smart lighting adjustments, native RAW decoding, and non-destructive layers.',
    category: 'software',
    deviceType: 'desktop',
    price: 29,
    currency: 'USD',
    version: '4.2',
    platforms: ['macOS', 'Windows'],
    icon: 'photopro',
    colors: ['#3C273A', '#17121C'],
    features: ['Smart', 'RAW', 'Layers'],
    screenshots: ['kh-office-export', 'kh-office-main'],
    requirements: [
      'macOS 13 Ventura+ or Windows 10/11 (64-bit)',
      '8 GB RAM recommended',
      '320 MB available disk space',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '320 MB',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '4.2',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Instant masking and smart tone balance.',
          'Faster RAW preview decoding on Apple Silicon and Windows.',
        ],
      },
      {
        version: '4.2-beta.2',
        date: 'Oct 2026',
        channel: 'beta',
        changes: [
          'Preview GPU-accelerated film grain engine.',
        ],
      },
    ],
  },
  {
    id: 'videocut',
    slug: 'videocut',
    name: 'VideoCut',
    tagline: 'កាត់វីដេអូស្រួល',
    taglineEn: 'Effortless 4K Video Editing',
    description:
      'កម្មវិធីកាត់តវីដេអូ 4K ដ៏ងាយស្រួល មាន Effects ស្រាប់ៗ និងបម្លែងឯកសារវីដេអូលឿន។',
    descriptionEn:
      'Smooth 4K timeline video editor with hardware-accelerated effects, one-click color LUTs, and ultra-fast export.',
    category: 'software',
    deviceType: 'desktop',
    price: 39,
    currency: 'USD',
    version: '3.8',
    platforms: ['macOS', 'Windows'],
    icon: 'videocut',
    colors: ['#32274A', '#141122'],
    features: ['4K', 'Effects', 'Export'],
    screenshots: ['rv-downloader-queue', 'rv-view-tabs'],
    requirements: [
      'macOS 12+ or Windows 10/11 (64-bit)',
      '8 GB RAM minimum',
      '540 MB available disk space',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '540 MB',
    sha256: '4f8d2c1b9e7a6053d1c2b4a8f9e0d3c2b1a0987654321fedcba0987654321abc',
    releaseDate: 'Oct 2026',
    changelog: [
      {
        version: '3.8',
        date: 'Oct 2026',
        channel: 'stable',
        changes: [
          '60fps 4K timeline scrubbing and magnetic snapping.',
          'One-click LUT color grading presets.',
        ],
      },
      {
        version: '3.8-beta.1',
        date: 'Sep 2026',
        channel: 'beta',
        changes: [
          'Hardware HEVC export pipeline.',
        ],
      },
    ],
  },
  {
    id: 'kh-office-editor',
    slug: 'kh-office-editor',
    name: 'OfficeX',
    tagline: 'ឯកសារ តារាង ស្លាយ',
    taglineEn: 'Docs, Sheets & Slides Suite',
    description:
      'កម្មវិធីការិយាល័យពេញលេញ (KH Office Editor) សម្រាប់សរសេរឯកសារ តារាង និងស្លាយ ជាមួយអក្សរខ្មែរ Unicode ច្បាស់ស្អាត។',
    descriptionEn:
      'Complete office suite for documents, spreadsheets, and slides with first-class Khmer Unicode shaping and instant PDF export.',
    category: 'software',
    deviceType: 'desktop',
    price: 19,
    currency: 'USD',
    version: '7.0',
    platforms: ['Windows', 'macOS'],
    icon: 'kh-office-editor',
    colors: ['#27324A', '#121623'],
    features: ['Docs', 'Sheets', 'Slides'],
    screenshots: ['kh-office-main', 'kh-office-export'],
    requirements: [
      'Windows 10 / 11 (64-bit) or macOS 12 Monterey and later',
      '4 GB RAM minimum (8 GB recommended)',
      '410 MB available disk space',
      'Khmer Unicode & OpenType font rendering support included',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '410 MB',
    sha256: '8c7a5f3e2d1b0a9c8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '7.0',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Unified Docs, Sheets, and Slides in one workspace.',
          'Improved Khmer word-breaking and instant PDF export.',
        ],
      },
      {
        version: '7.0-beta.3',
        date: 'Oct 2026',
        channel: 'beta',
        changes: [
          'Updated OpenType Khmer font shaper.',
        ],
      },
    ],
  },
  {
    id: 'shield',
    slug: 'shield',
    name: 'Shield',
    tagline: 'ការពារកុំព្យូទ័រអ្នក',
    taglineEn: 'Real-Time Privacy & Security',
    description:
      'កម្មវិធីការពារសុវត្ថិភាពកុំព្យូទ័រ ទប់ស្កាត់មេរោគ និងការពារឯកជនភាពតាមអ៊ីនធឺណិតគ្រប់ពេលវេលា។',
    descriptionEn:
      'Lightweight real-time endpoint protection, malware blocker, encrypted DNS, and outbound network monitor.',
    category: 'utilities',
    deviceType: 'desktop',
    price: 15,
    currency: 'USD',
    version: '12.1',
    platforms: ['Windows', 'macOS'],
    icon: 'shield',
    colors: ['#243836', '#111A1B'],
    features: ['Virus', 'VPN', 'Live'],
    screenshots: ['rv-downloader-rules', 'rv-view-reader'],
    requirements: [
      'Windows 10 / 11 or macOS 12 Monterey and later',
      '2 GB RAM minimum',
      '180 MB available disk space',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '180 MB',
    sha256: '2a1b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f809',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '12.1',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Zero-latency live file protection engine.',
          'Encrypted DNS and outbound connection monitor.',
        ],
      },
    ],
  },
  {
    id: 'rv-pdf-view',
    slug: 'rv-pdf-view',
    name: 'CodeLab',
    tagline: 'សរសេរកូដឆាប់ជាងមុន',
    taglineEn: 'Fast Code & Technical Reader',
    description:
      'កម្មវិធីសរសេរកូដ និងអានឯកសារបច្ចេកទេសដ៏រហ័ស ភ្ជាប់មកជាមួយ Git និងឧបករណ៍ Debug។',
    descriptionEn:
      'Ultra-responsive code editor and technical PDF reader with integrated Git diffs, instant search, and debugger.',
    category: 'tools',
    deviceType: 'desktop',
    price: 25,
    currency: 'USD',
    version: '2.5',
    platforms: ['macOS', 'Windows', 'Linux'],
    icon: 'codelab',
    colors: ['#233446', '#101822'],
    features: ['Auto', 'Git', 'Debug'],
    screenshots: ['rv-view-reader', 'rv-view-tabs'],
    requirements: [
      'Windows 10 / 11, macOS 12+, or Linux (64-bit)',
      '4 GB RAM minimum',
      '260 MB available disk space',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '260 MB',
    sha256: '9f8e7d6c5b4a39281706f5e4d3c2b1a09f8e7d6c5b4a39281706f5e4d3c2b1a0',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '2.5',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Side-by-side PDF documentation viewer and Git diff.',
          'Sub-millisecond file tree search across large repositories.',
        ],
      },
      {
        version: '2.5-beta.1',
        date: 'Oct 2026',
        channel: 'beta',
        changes: [
          'Added Linux Wayland native rendering.',
        ],
      },
    ],
  },
  {
    id: 'rv-pdf-downloader',
    slug: 'rv-pdf-downloader',
    name: 'BeatMaker',
    tagline: 'បង្កើតតន្ត្រីរបស់អ្នក',
    taglineEn: 'Desktop Music & Beat Studio',
    description:
      'កម្មវិធីផលិតតន្ត្រី លាយសំឡេង និងគ្រប់គ្រងបណ្ណាល័យឯកសារមេឌាដោយស្វ័យប្រវត្តិ។',
    descriptionEn:
      'Low-latency desktop audio workstation with multi-track mixing, built-in synthesizers, and instant stem export.',
    category: 'software',
    deviceType: 'desktop',
    price: 22,
    currency: 'USD',
    version: '5.1',
    platforms: ['macOS', 'Windows'],
    icon: 'beatmaker',
    colors: ['#3D2C26', '#181312'],
    features: ['Mix', 'Synth', 'Loop'],
    screenshots: ['rv-downloader-queue', 'rv-downloader-rules'],
    requirements: [
      'macOS 12+ or Windows 10/11 (64-bit)',
      '4 GB RAM minimum',
      '690 MB available disk space',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '690 MB',
    sha256: '7b6a5c4d3e2f1098a7b6c5d4e3f20198a7b6c5d4e3f20198a7b6c5d4e3f20198',
    releaseDate: 'Oct 2026',
    changelog: [
      {
        version: '5.1',
        date: 'Oct 2026',
        channel: 'stable',
        changes: [
          'Low-latency multi-track mixer and synth presets.',
          'Batch download and stem export queue.',
        ],
      },
    ],
  },
  {
    id: 'cleaner',
    slug: 'cleaner',
    name: 'Cleaner',
    tagline: 'ធ្វើឲ្យម៉ាស៊ីនលឿន',
    taglineEn: 'One-Click System Optimizer',
    description:
      'កម្មវិធីសម្អាតឯកសារសល់ និងបង្កើនល្បឿនកុំព្យូទ័រដោយគ្រាន់តែចុចតែមួយដង។',
    descriptionEn:
      'Fast system cache cleaner, startup optimizer, and disk space monitor built to keep your computer running like new.',
    category: 'utilities',
    deviceType: 'desktop',
    price: 9,
    currency: 'USD',
    version: '1.9',
    platforms: ['macOS', 'Windows'],
    icon: 'cleaner',
    colors: ['#26383D', '#11191E'],
    features: ['Clean', 'Boost', 'Auto'],
    screenshots: ['rv-downloader-rules', 'kh-office-export'],
    requirements: [
      'macOS 12+ or Windows 10 / 11 (64-bit)',
      '2 GB RAM minimum',
      '60 MB available disk space',
    ],
    isFree: false,
    isFeatured: false,
    status: 'available',
    fileSize: '60 MB',
    sha256: '1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '1.9',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Smart background auto-clean and RAM relief monitor.',
          'Faster deep scan for leftover installer caches.',
        ],
      },
    ],
  },
];

export const MOBILE_PRODUCTS: Product[] = [
  {
    id: 'snapcam',
    slug: 'snapcam',
    name: 'SnapCam',
    tagline: 'ថត និងកែរូបភាពលើទូរស័ព្ទ',
    taglineEn: 'Pro Mobile Camera & RAW Studio',
    description:
      'កម្មវិធីកាមេរ៉ា និងកែពណ៌រូបភាពកម្រិតអាជីពសម្រាប់ទូរស័ព្ទ មានមុខងារ HDR, Film Filters និងកែពន្លឺដោយស្វ័យប្រវត្តិ។',
    descriptionEn:
      'Professional mobile camera with 10-bit HDR viewfinder, native RAW capture, and curated cinematic film presets.',
    category: 'software',
    deviceType: 'mobile',
    price: 4,
    currency: 'USD',
    version: '3.4',
    platforms: ['iOS', 'Android'],
    icon: 'snapcam',
    colors: ['#3B2834', '#171219'],
    features: ['HDR', 'RAW', 'Filters'],
    screenshots: ['mobile-camera-studio', 'mobile-khmer-notes'],
    requirements: [
      'iOS 16.0 or later / Android 11.0 or higher',
      '48 MB available storage space',
      'Camera & Photo Library access',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '48 MB',
    sha256: '5e4d3c2b1a098f7e6d5c4b3a29180f7e6d5c4b3a29180f7e6d5c4b3a29180f7e',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '3.4',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Real-time 10-bit HDR viewfinder and portrait lighting.',
          'Angkor Golden Hour film preset pack.',
        ],
      },
    ],
  },
  {
    id: 'khmernote',
    slug: 'khmernote',
    name: 'KhmerNote',
    tagline: 'កត់ត្រា និងបម្លែងសំឡេងជាអក្សរ',
    taglineEn: 'Fast Khmer Notes & Voice Memos',
    description:
      'កម្មវិធីកត់ត្រារហ័សលើទូរស័ព្ទ គាំទ្រអក្សរខ្មែរច្បាស់ស្អាត ថតសំឡេង និងរក្សាទុកស្វ័យប្រវត្តិទោះគ្មានអ៊ីនធឺណិត។',
    descriptionEn:
      'Instant mobile note-taking with crisp Khmer typography, voice memos, checklists, and 100% offline reliability.',
    category: 'tools',
    deviceType: 'mobile',
    price: 0,
    currency: 'USD',
    version: '2.9',
    platforms: ['iOS', 'Android'],
    icon: 'khmernote',
    colors: ['#3B3124', '#181410'],
    features: ['Voice', 'Khmer', 'Sync'],
    screenshots: ['mobile-khmer-notes', 'mobile-finance-dashboard'],
    requirements: [
      'iOS 15.0+ or Android 10.0+',
      '26 MB available storage space',
      'Works 100% offline with optional encrypted backup',
    ],
    isFree: true,
    isFeatured: true,
    status: 'available',
    fileSize: '26 MB',
    sha256: '3a4b5c6d7e8f9012a3b4c5d6e7f89012a3b4c5d6e7f89012a3b4c5d6e7f89012',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '2.9',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Instant Khmer voice-to-note recording and folder pins.',
          'Lock screen quick-capture widget for iOS and Android.',
        ],
      },
    ],
  },
  {
    id: 'paytrack',
    slug: 'paytrack',
    name: 'PayTrack',
    tagline: 'គ្រប់គ្រងចំណូល និងចំណាយប្រចាំថ្ងៃ',
    taglineEn: 'Daily KHR & USD Budget Tracker',
    description:
      'កម្មវិធីកត់ត្រាចំណូលចំណាយផ្ទាល់ខ្លួន គាំទ្រប្រាក់រៀល និងដុល្លារ មានក្រាហ្វិកវិភាគច្បាស់លាស់ និងស្កេនវិក្កយបត្ររហ័ស។',
    descriptionEn:
      'Smart dual-currency personal finance tracker for KHR and USD with clear spending charts and quick receipt capture.',
    category: 'utilities',
    deviceType: 'mobile',
    price: 6,
    currency: 'USD',
    version: '4.1',
    platforms: ['iOS', 'Android'],
    icon: 'paytrack',
    colors: ['#243731', '#101917'],
    features: ['KHR/USD', 'Budget', 'Report'],
    screenshots: ['mobile-finance-dashboard', 'mobile-khmer-notes'],
    requirements: [
      'iOS 16.0+ or Android 11.0+',
      '34 MB available storage space',
      'Biometric lock (Face ID / Fingerprint) supported',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '34 MB',
    sha256: '6d5c4b3a291807f6e5d4c3b2a19087f6e5d4c3b2a19087f6e5d4c3b2a19087f6',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '4.1',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Automatic KHR ↔ USD dual-currency monthly summaries.',
          'One-tap Excel and PDF expense report export.',
        ],
      },
    ],
  },
  {
    id: 'fitpulse',
    slug: 'fitpulse',
    name: 'FitPulse',
    tagline: 'តាមដានសុខភាព និងការហាត់ប្រាណ',
    taglineEn: 'Daily Activity & Health Companion',
    description:
      'កម្មវិធីតាមដានជំហានដើរ ចង្វាក់បេះដូង ការគេង និងផែនការហាត់ប្រាណប្រចាំថ្ងៃដោយស្វ័យប្រវត្តិ។',
    descriptionEn:
      'Track daily steps, heart rate trends, sleep recovery, and guided home workout intervals with minimal battery drain.',
    category: 'utilities',
    deviceType: 'mobile',
    price: 5,
    currency: 'USD',
    version: '3.2',
    platforms: ['iOS', 'Android'],
    icon: 'fitpulse',
    colors: ['#3B2631', '#171117'],
    features: ['Steps', 'Heart', 'Sleep'],
    screenshots: ['mobile-health-pulse', 'mobile-finance-dashboard'],
    requirements: [
      'iOS 16.0+ (Apple Health) or Android 11.0+ (Health Connect)',
      '52 MB available storage space',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '52 MB',
    sha256: '0f1e2d3c4b5a69788796a5b4c3d2e1f00f1e2d3c4b5a69788796a5b4c3d2e1f0',
    releaseDate: 'Oct 2026',
    changelog: [
      {
        version: '3.2',
        date: 'Oct 2026',
        channel: 'stable',
        changes: [
          'Guided 15-minute home workout intervals.',
          'Improved battery efficiency for all-day step counting.',
        ],
      },
    ],
  },
  {
    id: 'learnkh',
    slug: 'learnkh',
    name: 'LearnKH',
    tagline: 'រៀនភាសា និងជំនាញថ្មីៗលើទូរស័ព្ទ',
    taglineEn: 'Bite-Sized Language & Tech Lessons',
    description:
      'កម្មវិធីសិក្សាភាសាអង់គ្លេស កូដ និងជំនាញឌីជីថលជាភាសាខ្មែរ មានមេរៀនខ្លីៗ សំឡេងបញ្ចេញសំឡេង និងលំហាត់អនុវត្ត។',
    descriptionEn:
      'Interactive Khmer-guided learning app for English, coding, and digital skills with offline audio lessons and quizzes.',
    category: 'software',
    deviceType: 'mobile',
    price: 0,
    currency: 'USD',
    version: '2.4',
    platforms: ['iOS', 'Android'],
    icon: 'learnkh',
    colors: ['#2C2B48', '#131322'],
    features: ['Audio', 'Quiz', 'Offline'],
    screenshots: ['mobile-khmer-notes', 'mobile-health-pulse'],
    requirements: [
      'iOS 15.0+ or Android 10.0+',
      '64 MB available storage space',
    ],
    isFree: true,
    isFeatured: true,
    status: 'available',
    fileSize: '64 MB',
    sha256: 'b1c2d3e4f5a60718293a4b5c6d7e8f90b1c2d3e4f5a60718293a4b5c6d7e8f90',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '2.4',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'Daily 5-minute pronunciation drills and streak reminders.',
          'Download complete course packs for offline study.',
        ],
      },
    ],
  },
  {
    id: 'skycast',
    slug: 'skycast',
    name: 'SkyCast',
    tagline: 'ព្យាករណ៍អាកាសធាតុ និងរ៉ាដាភ្លៀង',
    taglineEn: 'Hyper-Local Weather & Rain Radar',
    description:
      'តាមដានអាកាសធាតុប្រចាំម៉ោង រ៉ាដាពពកភ្លៀង សន្ទស្សន៍ UV និងគុណភាពខ្យល់ច្បាស់លាស់គ្រប់ខេត្តក្រុង។',
    descriptionEn:
      'Hourly weather forecasts, live rain radar alerts, UV index, and sleek translucent Lock Screen widgets.',
    category: 'utilities',
    deviceType: 'mobile',
    price: 3,
    currency: 'USD',
    version: '1.8',
    platforms: ['iOS'],
    icon: 'skycast',
    colors: ['#253548', '#111822'],
    features: ['Radar', 'Hourly', 'Widget'],
    screenshots: ['mobile-camera-studio', 'mobile-health-pulse'],
    requirements: [
      'iOS 16.0 or later',
      '31 MB available storage space',
      'Location services for real-time rain alerts',
    ],
    isFree: false,
    isFeatured: false,
    status: 'available',
    fileSize: '31 MB',
    sha256: 'c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3',
    releaseDate: 'Oct 2026',
    changelog: [
      {
        version: '1.8',
        date: 'Oct 2026',
        channel: 'stable',
        changes: [
          'Live rain arrival notifications 15 minutes ahead.',
          'Translucent iOS Lock Screen temperature widgets.',
        ],
      },
    ],
  },
  {
    id: 'safevault',
    slug: 'safevault',
    name: 'SafeVault',
    tagline: 'រក្សាទុកលេខសម្ងាត់ដោយសុវត្ថិភាព',
    taglineEn: 'Offline AES-256 Password Vault',
    description:
      'កម្មវិធីរក្សាទុកលេខសម្ងាត់ កាតធនាគារ និងឯកសារសំខាន់ៗជាមួយប្រព័ន្ធការពារ AES-256 និងស្កេនមុខ/ម្រាមដៃ។',
    descriptionEn:
      'Zero-knowledge mobile password vault with AES-256 encryption, biometric unlock, and built-in 2FA codes.',
    category: 'tools',
    deviceType: 'mobile',
    price: 7,
    currency: 'USD',
    version: '5.0',
    platforms: ['Android', 'iOS'],
    icon: 'safevault',
    colors: ['#302946', '#141220'],
    features: ['AES-256', 'FaceID', 'Offline'],
    screenshots: ['mobile-finance-dashboard', 'mobile-camera-studio'],
    requirements: [
      'Android 11.0+ or iOS 16.0+',
      '29 MB available storage space',
    ],
    isFree: false,
    isFeatured: true,
    status: 'available',
    fileSize: '29 MB',
    sha256: 'd9e8f7a6b5c43210fedcba9876543210d9e8f7a6b5c43210fedcba9876543210',
    releaseDate: 'Nov 2026',
    changelog: [
      {
        version: '5.0',
        date: 'Nov 2026',
        channel: 'stable',
        changes: [
          'System-wide AutoFill support on Android and iOS.',
          'Built-in 2FA authenticator code generator.',
        ],
      },
      {
        version: '5.0-beta.2',
        date: 'Oct 2026',
        channel: 'beta',
        changes: [
          'Hardware passkey sync preview.',
        ],
      },
    ],
  },
];

export const PRODUCTS: Product[] = [...DESKTOP_PRODUCTS, ...MOBILE_PRODUCTS];

export function getGradient(colors: [string, string]): string {
  return `linear-gradient(145deg, ${colors[0]}, ${colors[1]})`;
}

export function getProductTagline(product: Product, lang: AppLanguage): string {
  return lang === 'en' ? product.taglineEn : product.tagline;
}

export function getProductDescription(
  product: Product,
  lang: AppLanguage
): string {
  return lang === 'en' ? product.descriptionEn : product.description;
}

export function getDesktopProducts(): Product[] {
  return DESKTOP_PRODUCTS.filter((p) => p.status === 'available');
}

export function getMobileProducts(): Product[] {
  return MOBILE_PRODUCTS.filter((p) => p.status === 'available');
}

export function getAvailableProducts(): Product[] {
  return PRODUCTS.filter((p) => p.status === 'available');
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
