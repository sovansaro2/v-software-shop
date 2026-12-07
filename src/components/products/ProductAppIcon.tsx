import { isUploadedAssetUrl } from '../../lib/softwareValidation';

interface ProductAppIconProps {
  iconId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero' | 'dock';
  className?: string;
}

const sizeClasses: Record<NonNullable<ProductAppIconProps['size']>, string> = {
  xs: 'h-10 w-10 rounded-[22%]',
  sm: 'h-12 w-12 rounded-[22%]',
  md: 'h-16 w-16 rounded-[22%]',
  lg: 'h-24 w-24 rounded-[23%]',
  xl: 'h-28 w-28 sm:h-32 sm:w-32 rounded-[24%]',
  hero: 'w-full h-full rounded-[24%]',
  dock: 'w-full h-full rounded-[23%]',
};

export interface IconThemePalette {
  colors: [string, string];
  gradient: string;
  glowColor: string;
}

/**
 * Curated Jewel-Tone + Cosmic Obsidian App Icon Palettes:
 * - Flagship V Software cores stay deep cosmic obsidian-indigo with champagne gold accents.
 * - Each built-in desktop & mobile application carries a distinct, satin-depth jewel gradient
 *   calibrated to feel vibrant and cohesive in both Cosmic Dark and Porcelain Light modes.
 */
export const ICON_PALETTES: Record<string, IconThemePalette> = {
  'softly-core': {
    colors: ['#2D2542', '#12101F'],
    gradient: 'linear-gradient(145deg, #2D2542 0%, #1B172E 52%, #12101F 100%)',
    glowColor: 'rgba(164, 132, 246, 0.36)',
  },
  'softly-mobile-core': {
    colors: ['#36284F', '#141126'],
    gradient: 'linear-gradient(145deg, #36284F 0%, #211938 52%, #141126 100%)',
    glowColor: 'rgba(176, 136, 248, 0.36)',
  },
  // Desktop Apps
  photopro: {
    colors: ['#FF6B8B', '#C0266A'],
    gradient: 'linear-gradient(145deg, #FF7A96 0%, #E63E7A 52%, #B82264 100%)',
    glowColor: 'rgba(255, 107, 139, 0.42)',
  },
  videocut: {
    colors: ['#9366FF', '#4924A8'],
    gradient: 'linear-gradient(145deg, #9E75FF 0%, #7042E8 52%, #4924A8 100%)',
    glowColor: 'rgba(147, 102, 255, 0.44)',
  },
  'kh-office-editor': {
    colors: ['#3DA2FF', '#1752CC'],
    gradient: 'linear-gradient(145deg, #4AB0FF 0%, #2678EB 52%, #1752CC 100%)',
    glowColor: 'rgba(61, 162, 255, 0.42)',
  },
  shield: {
    colors: ['#2CE0A0', '#0A7C62'],
    gradient: 'linear-gradient(145deg, #36E8A8 0%, #14B282 52%, #0A7C62 100%)',
    glowColor: 'rgba(44, 224, 160, 0.4)',
  },
  codelab: {
    colors: ['#2AD8F2', '#0C568D'],
    gradient: 'linear-gradient(145deg, #38DFF7 0%, #1594C8 52%, #0C568D 100%)',
    glowColor: 'rgba(42, 216, 242, 0.42)',
  },
  beatmaker: {
    colors: ['#FFA23B', '#D9363E'],
    gradient: 'linear-gradient(145deg, #FFAD4A 0%, #F26538 52%, #D1303C 100%)',
    glowColor: 'rgba(255, 152, 62, 0.42)',
  },
  cleaner: {
    colors: ['#36E5CF', '#0C8B8E'],
    gradient: 'linear-gradient(145deg, #42EDD8 0%, #19BBAE 52%, #0C8B8E 100%)',
    glowColor: 'rgba(54, 229, 207, 0.4)',
  },
  // Mobile Apps
  snapcam: {
    colors: ['#FF7A59', '#C6286D'],
    gradient: 'linear-gradient(145deg, #FF8866 0%, #EA4A6A 52%, #C6286D 100%)',
    glowColor: 'rgba(255, 122, 89, 0.42)',
  },
  khmernote: {
    colors: ['#FFCA45', '#D97706'],
    gradient: 'linear-gradient(145deg, #FFD35C 0%, #F59E0B 52%, #D97706 100%)',
    glowColor: 'rgba(255, 198, 69, 0.42)',
  },
  paytrack: {
    colors: ['#16C48B', '#066248'],
    gradient: 'linear-gradient(145deg, #22D399 0%, #0E966C 52%, #066248 100%)',
    glowColor: 'rgba(22, 196, 139, 0.4)',
  },
  fitpulse: {
    colors: ['#FF5C82', '#BE123C'],
    gradient: 'linear-gradient(145deg, #FF6B8E 0%, #E52E5B 52%, #BE123C 100%)',
    glowColor: 'rgba(255, 92, 130, 0.42)',
  },
  learnkh: {
    colors: ['#6C72FF', '#2E34B8'],
    gradient: 'linear-gradient(145deg, #7B82FF 0%, #4E54E0 52%, #2E34B8 100%)',
    glowColor: 'rgba(108, 114, 255, 0.42)',
  },
  skycast: {
    colors: ['#3AC4FF', '#0269C2'],
    gradient: 'linear-gradient(145deg, #52CEFF 0%, #1A97E8 52%, #0269C2 100%)',
    glowColor: 'rgba(58, 196, 255, 0.42)',
  },
  safevault: {
    colors: ['#8574FF', '#342E8A'],
    gradient: 'linear-gradient(145deg, #9484FF 0%, #5B4ED4 52%, #342E8A 100%)',
    glowColor: 'rgba(133, 116, 255, 0.42)',
  },
};

export function getIconPalette(iconId: string): IconThemePalette {
  return ICON_PALETTES[iconId] ?? ICON_PALETTES['softly-core'];
}

/**
 * Crisp multi-layered vector glyphs with harmonious color accents & pure ivory highlights.
 * Supports uploaded custom app icons via /api/uploads/media/* or https:// URLs without altering artwork.
 */
export function ProductAppGlyph({
  iconId,
  className = 'h-[56%] w-[56%]',
}: {
  iconId: string;
  className?: string;
}) {
  if (isUploadedAssetUrl(iconId)) {
    return (
      <img
        src={iconId}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full rounded-[inherit] object-cover"
      />
    );
  }

  if (iconId === 'softly-core') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]`}
      >
        {/* Left Wing — Pure Ivory */}
        <path d="M17 20 L34 20 L48 60 L48 80 L17 20 Z" fill="#FFFDF9" />
        {/* Right Wing — Warm Champagne Pearl for crisp 3D architectural fold */}
        <path d="M79 20 L62 20 L48 60 L48 80 L79 20 Z" fill="#DECBA8" />
        {/* Inner light crease */}
        <path
          d="M34 20 L39.5 20 L48 48 L48 60 L34 20 Z"
          fill="#FFFFFF"
          fillOpacity="0.45"
        />
        {/* Radiant Champagne-Gold Diamond Accent */}
        <path d="M48 15 L54.5 21.5 L48 28 L41.5 21.5 Z" fill="#F3C87B" />
      </svg>
    );
  }

  if (iconId === 'softly-mobile-core') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_6px_14px_rgba(0,0,0,0.4)]`}
      >
        <rect
          x="26"
          y="12"
          width="44"
          height="72"
          rx="11"
          fill="#FFFDF9"
          fillOpacity="0.96"
        />
        <rect x="31" y="21" width="34" height="50" rx="5" fill="#18142B" />
        <rect x="41" y="15.5" width="14" height="3" rx="1.5" fill="#C7B6DC" />
        <circle cx="48" cy="77.5" r="2.8" fill="#C7B6DC" />
        <path d="M36 35 L42.5 35 L48 51.5 L48 59.5 L36 35 Z" fill="#FFFDF9" />
        <path d="M60 35 L53.5 35 L48 51.5 L48 59.5 L60 35 Z" fill="#DECBA8" />
        <path d="M48 32.5 L50.6 35.2 L48 37.8 L45.4 35.2 Z" fill="#F3C87B" />
      </svg>
    );
  }

  if (iconId === 'photopro') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(120,12,56,0.34)]`}
      >
        <rect
          x="14"
          y="18"
          width="68"
          height="60"
          rx="13"
          fill="#FFFFFF"
          fillOpacity="0.14"
          stroke="#FFFFFF"
          strokeWidth="4.5"
        />
        <circle cx="34" cy="36" r="6.5" fill="#FFE08A" />
        <path
          d="M20 68 L39 47 L53 59 L64 48 L76 68 Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        <path
          d="M53 59 L64 48 L76 68 H60 Z"
          fill="#FFD6E4"
          fillOpacity="0.85"
        />
      </svg>
    );
  }

  if (iconId === 'videocut') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(44,18,112,0.38)]`}
      >
        <rect x="16" y="36" width="64" height="44" rx="9" fill="#FFFFFF" fillOpacity="0.96" />
        <g transform="rotate(-10 20 34)">
          <rect x="16" y="20" width="64" height="14" rx="4.5" fill="#E3D7FF" />
          <path d="M26 20 L34 20 L28 34 L20 34 Z" fill="#522BB8" />
          <path d="M44 20 L52 20 L46 34 L38 34 Z" fill="#522BB8" />
          <path d="M62 20 L70 20 L64 34 L56 34 Z" fill="#522BB8" />
        </g>
        <path d="M42 48 L59 58 L42 68 Z" fill="#5A30C8" />
      </svg>
    );
  }

  if (iconId === 'kh-office-editor') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(14,52,138,0.34)]`}
      >
        <path
          d="M24 14 H56 L72 30 V76 C72 80.4 68.4 84 64 84 H24 C19.6 84 16 80.4 16 76 V22 C16 17.6 19.6 14 24 14 Z"
          fill="#FFFFFF"
        />
        <path
          d="M56 14 L72 30 H60 C57.8 30 56 28.2 56 26 V14 Z"
          fill="#B6DCFF"
        />
        <rect x="26" y="38" width="32" height="5" rx="2.5" fill="#1D5FD6" />
        <rect x="26" y="49" width="36" height="4.5" rx="2.25" fill="#5E98F5" />
        <rect x="26" y="59" width="28" height="4.5" rx="2.25" fill="#8BB7FA" />
        <rect x="26" y="69" width="20" height="4.5" rx="2.25" fill="#B6D3FC" />
      </svg>
    );
  }

  if (iconId === 'shield') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(6,86,66,0.34)]`}
      >
        <path
          d="M48 14 L76 26 V48 C76 66 64 78 48 84 C32 78 20 66 20 48 V26 L48 14 Z"
          fill="#FFFFFF"
        />
        <path
          d="M48 21 L69 30 V47.5 C69 61 59.5 70.5 48 75.5 V21 Z"
          fill="#C8FAEA"
        />
        <path
          d="M37 49 L45 57 L61 40"
          fill="none"
          stroke="#0A7C62"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (iconId === 'codelab') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(7,58,98,0.38)]`}
      >
        <rect
          x="18"
          y="20"
          width="60"
          height="40"
          rx="7"
          fill="#0B2E4E"
          stroke="#FFFFFF"
          strokeWidth="4"
        />
        <path
          d="M39 34 L31 40 L39 46 M57 34 L65 40 L57 46"
          fill="none"
          stroke="#72F0FF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M50.5 32 L45.5 48"
          fill="none"
          stroke="#FFE184"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M10 64 H86 L78 74 H18 Z" fill="#FFFFFF" fillOpacity="0.94" />
      </svg>
    );
  }

  if (iconId === 'beatmaker') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(148,26,26,0.34)]`}
      >
        <path
          d="M22 54 V46 C22 30.5 33.6 18 48 18 C62.4 18 74 30.5 74 46 V54"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <rect x="16" y="48" width="14" height="25" rx="7" fill="#FFFFFF" />
        <rect x="66" y="48" width="14" height="25" rx="7" fill="#FFFFFF" />
        <rect x="20" y="53" width="6" height="15" rx="3" fill="#FFD18C" />
        <rect x="70" y="53" width="6" height="15" rx="3" fill="#FFD18C" />
      </svg>
    );
  }

  // Mobile App Vector Glyphs
  if (iconId === 'snapcam') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(140,22,72,0.34)]`}
      >
        <path
          d="M33 22 H63 L68 30 H78 C81.3 30 84 32.7 84 36 V70 C84 73.3 81.3 76 78 76 H18 C14.7 76 12 73.3 12 70 V36 C12 32.7 14.7 30 18 30 H28 L33 22 Z"
          fill="#FFFFFF"
        />
        <circle cx="48" cy="53" r="16.5" fill="#27163E" />
        <circle
          cx="48"
          cy="53"
          r="10.5"
          fill="#6E56CF"
          fillOpacity="0.55"
          stroke="#C2E7FF"
          strokeWidth="2.5"
        />
        <circle cx="44" cy="49" r="3.2" fill="#FFFFFF" />
        <circle cx="71" cy="40" r="3.2" fill="#FF8466" />
      </svg>
    );
  }

  if (iconId === 'khmernote') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(154,82,4,0.3)]`}
      >
        <rect x="20" y="14" width="56" height="68" rx="11" fill="#FFFFFF" />
        <rect x="20" y="14" width="56" height="16" rx="11" fill="#FFE28A" />
        <rect x="20" y="23" width="56" height="7" fill="#FFE28A" />
        <rect x="30" y="40" width="36" height="5" rx="2.5" fill="#B45309" />
        <rect x="30" y="51" width="28" height="4.5" rx="2.25" fill="#E0912B" />
        <rect x="30" y="62" width="32" height="4.5" rx="2.25" fill="#F2BA63" />
      </svg>
    );
  }

  if (iconId === 'paytrack') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(4,72,52,0.34)]`}
      >
        <rect x="14" y="24" width="68" height="48" rx="11" fill="#FFFFFF" />
        <rect x="14" y="34" width="68" height="10" fill="#065A42" />
        <rect x="23" y="53" width="20" height="10" rx="3" fill="#F8C864" />
        <circle cx="68" cy="58" r="6.5" fill="#34D399" />
        <circle cx="60.5" cy="58" r="6.5" fill="#057A55" fillOpacity="0.86" />
      </svg>
    );
  }

  if (iconId === 'fitpulse') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(148,12,44,0.34)]`}
      >
        <path
          d="M48 80 C48 80 16 61 16 37 C16 25.5 25 18 35.5 18 C42 18 46.5 21.5 48 25.5 C49.5 21.5 54 18 60.5 18 C71 18 80 25.5 80 37 C80 61 48 80 48 80 Z"
          fill="#FFFFFF"
        />
        <path
          d="M25 46 H37 L42 35 L50 58 L56 42 L61 46 H71"
          fill="none"
          stroke="#C81442"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (iconId === 'learnkh') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(32,36,142,0.36)]`}
      >
        <path d="M48 20 L84 36 L48 52 L12 36 L48 20 Z" fill="#FFFFFF" />
        <path
          d="M26 45 V63 C26 68 36 74 48 74 C60 74 70 68 70 63 V45 L48 55 L26 45 Z"
          fill="#C7CBFF"
        />
        <line
          x1="78"
          y1="39"
          x2="78"
          y2="60"
          stroke="#FFD670"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="78" cy="63" r="4.2" fill="#FFD670" />
      </svg>
    );
  }

  if (iconId === 'skycast') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(2,74,148,0.32)]`}
      >
        <circle cx="62" cy="34" r="14.5" fill="#FFD452" />
        <path
          d="M28 70 H68 C74.6 70 80 64.6 80 58 C80 51.9 75.4 46.9 69.5 46.1 C67.6 37.5 60 31 50.8 31 C40.2 31 31.6 39.6 31.6 50.2 C31.6 50.6 31.6 51 31.7 51.4 C24.6 52.1 19 58.1 19 65.4 C19 68 23.2 70 28 70 Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (iconId === 'safevault') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(36,30,118,0.38)]`}
      >
        <path
          d="M32 42 V32 C32 23.2 39.2 16 48 16 C56.8 16 64 23.2 64 32 V42"
          fill="none"
          stroke="#E4DEFF"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <rect x="20" y="40" width="56" height="42" rx="11" fill="#FFFFFF" />
        <circle cx="48" cy="58" r="6" fill="#3B3496" />
        <rect x="45.5" y="61" width="5" height="11" rx="2.5" fill="#3B3496" />
      </svg>
    );
  }

  // cleaner
  return (
    <svg
      viewBox="0 0 96 96"
      className={`${className} drop-shadow-[0_5px_12px_rgba(8,104,110,0.32)]`}
    >
      <line
        x1="68"
        y1="20"
        x2="42"
        y2="52"
        stroke="#CCFBF1"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M36 46 L52 59 L34 80 C29 78 21 71 18 65 L36 46 Z"
        fill="#FFFFFF"
      />
      <path
        d="M33 49 L49 62"
        stroke="#0D7E84"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ProductAppIcon({
  iconId,
  size = 'md',
  className = '',
}: ProductAppIconProps) {
  const isUploaded = isUploadedAssetUrl(iconId);

  if (isUploaded) {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[color:var(--line)] ${sizeClasses[size]} ${className}`}
        style={{
          boxShadow: 'var(--shadow-sm)',
        }}
        aria-hidden="true"
      >
        <img
          src={iconId}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const palette = getIconPalette(iconId);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/20 ${sizeClasses[size]} ${className}`}
      style={{
        background: palette.gradient,
        boxShadow: `0 6px 16px -8px ${palette.glowColor}, inset 0 1px 0 rgba(255, 255, 255, 0.36)`,
      }}
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/24 via-transparent to-black/14" />
      <ProductAppGlyph iconId={iconId} className="relative h-[60%] w-[60%]" />
    </div>
  );
}
