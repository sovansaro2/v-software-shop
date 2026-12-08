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
 * Smoked Cosmic Obsidian & Muted Titanium App Icon Palettes:
 * Every built-in icon shares a deep, dark obsidian-titanium base (`#12101D`..`#16121C`)
 * with only a subtle, muted nebula undertone (champagne bronze, smoked amethyst,
 * midnight slate, or deep bronze) so the entire Dock & Galaxy Orbit form a unified,
 * luxury V Software hardware suite without loud or neon colors.
 */
export const ICON_PALETTES: Record<string, IconThemePalette> = {
  'softly-core': {
    colors: ['#2C243D', '#12101C'],
    gradient: 'linear-gradient(145deg, #2E2540 0%, #1B1729 52%, #110F1A 100%)',
    glowColor: 'rgba(196, 166, 126, 0.34)',
  },
  'softly-mobile-core': {
    colors: ['#312642', '#13101E'],
    gradient: 'linear-gradient(145deg, #332744 0%, #1E182D 52%, #120F1C 100%)',
    glowColor: 'rgba(186, 154, 224, 0.34)',
  },
  // Desktop Apps — Deep Smoked Obsidian with Whisper-Subtle Cosmic Undertones
  photopro: {
    colors: ['#3C273A', '#17121C'],
    gradient: 'linear-gradient(145deg, #3E283C 0%, #241926 54%, #151019 100%)',
    glowColor: 'rgba(206, 148, 178, 0.32)',
  },
  videocut: {
    colors: ['#32274A', '#141122'],
    gradient: 'linear-gradient(145deg, #35294D 0%, #201A33 54%, #131020 100%)',
    glowColor: 'rgba(166, 138, 228, 0.34)',
  },
  'kh-office-editor': {
    colors: ['#27324A', '#121623'],
    gradient: 'linear-gradient(145deg, #29354E 0%, #1A2134 54%, #111521 100%)',
    glowColor: 'rgba(138, 168, 224, 0.32)',
  },
  shield: {
    colors: ['#243836', '#111A1B'],
    gradient: 'linear-gradient(145deg, #263B39 0%, #182526 54%, #101718 100%)',
    glowColor: 'rgba(134, 192, 178, 0.3)',
  },
  codelab: {
    colors: ['#233446', '#101822'],
    gradient: 'linear-gradient(145deg, #25374A 0%, #172331 54%, #0F161F 100%)',
    glowColor: 'rgba(132, 178, 218, 0.32)',
  },
  beatmaker: {
    colors: ['#3D2C26', '#181312'],
    gradient: 'linear-gradient(145deg, #402E28 0%, #271D1A 54%, #161110 100%)',
    glowColor: 'rgba(214, 164, 128, 0.32)',
  },
  cleaner: {
    colors: ['#26383D', '#11191E'],
    gradient: 'linear-gradient(145deg, #283B40 0%, #19252A 54%, #10171B 100%)',
    glowColor: 'rgba(138, 188, 198, 0.3)',
  },
  // Mobile Apps — Matching Smoked Obsidian-Glass Palette
  snapcam: {
    colors: ['#3B2834', '#171219'],
    gradient: 'linear-gradient(145deg, #3D2A36 0%, #241923 54%, #151017 100%)',
    glowColor: 'rgba(208, 152, 168, 0.32)',
  },
  khmernote: {
    colors: ['#3B3124', '#181410'],
    gradient: 'linear-gradient(145deg, #3E3326 0%, #262018 54%, #16120E 100%)',
    glowColor: 'rgba(216, 182, 128, 0.32)',
  },
  paytrack: {
    colors: ['#243731', '#101917'],
    gradient: 'linear-gradient(145deg, #263A34 0%, #172421 54%, #0F1715 100%)',
    glowColor: 'rgba(138, 192, 168, 0.3)',
  },
  fitpulse: {
    colors: ['#3B2631', '#171117'],
    gradient: 'linear-gradient(145deg, #3E2833 0%, #251820 54%, #150F14 100%)',
    glowColor: 'rgba(208, 142, 166, 0.32)',
  },
  learnkh: {
    colors: ['#2C2B48', '#131322'],
    gradient: 'linear-gradient(145deg, #2F2E4C 0%, #1D1C32 54%, #11111F 100%)',
    glowColor: 'rgba(154, 156, 224, 0.32)',
  },
  skycast: {
    colors: ['#253548', '#111822'],
    gradient: 'linear-gradient(145deg, #27384C 0%, #182332 54%, #0F151F 100%)',
    glowColor: 'rgba(138, 178, 224, 0.32)',
  },
  safevault: {
    colors: ['#302946', '#141220'],
    gradient: 'linear-gradient(145deg, #322B4A 0%, #1F1B30 54%, #12101D 100%)',
    glowColor: 'rgba(166, 148, 222, 0.32)',
  },
};

export function getIconPalette(iconId: string): IconThemePalette {
  return ICON_PALETTES[iconId] ?? ICON_PALETTES['softly-core'];
}

/**
 * Sculpted Ivory, Champagne Pearl & Brushed Bronze Vector Glyphs:
 * Cohesive luxury two-tone palette (#FAF7F0 Ivory, #DFC59B Champagne Gold, and subtle
 * luminous glass layers) so every icon looks refined and unified with V Software.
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
        className={`${className} drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]`}
      >
        <path
          d="M17 20 L34 20 L48 60 L48 80 L17 20 Z"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <path
          d="M79 20 L62 20 L48 60 L48 80 L79 20 Z"
          fill="var(--glyph-secondary, #D8C3A0)"
        />
        <path
          d="M34 20 L39.5 20 L48 48 L48 60 L34 20 Z"
          fill="#FFFFFF"
          fillOpacity="0.42"
        />
        <path
          d="M48 15.5 L54.2 21.8 L48 28 L41.8 21.8 Z"
          fill="var(--glyph-accent, #E5C185)"
        />
      </svg>
    );
  }

  if (iconId === 'softly-mobile-core') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_6px_14px_rgba(0,0,0,0.42)]`}
      >
        <rect
          x="26"
          y="12"
          width="44"
          height="72"
          rx="11"
          fill="var(--glyph-primary, #FAF7F0)"
          fillOpacity="0.96"
        />
        <rect x="31" y="21" width="34" height="50" rx="5" fill="#171422" />
        <rect
          x="41"
          y="15.5"
          width="14"
          height="3"
          rx="1.5"
          fill="var(--glyph-cutout, #B8AA96)"
        />
        <circle cx="48" cy="77.5" r="2.8" fill="var(--glyph-cutout, #B8AA96)" />
        <path d="M36 35 L42.5 35 L48 51.5 L48 59.5 L36 35 Z" fill="#FAF7F0" />
        <path d="M60 35 L53.5 35 L48 51.5 L48 59.5 L60 35 Z" fill="#D8C3A0" />
        <path d="M48 32.5 L50.6 35.2 L48 37.8 L45.4 35.2 Z" fill="#E5C185" />
      </svg>
    );
  }

  if (iconId === 'photopro') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <rect
          x="14"
          y="18"
          width="68"
          height="60"
          rx="12"
          fill="var(--glyph-primary, #FAF7F0)"
          fillOpacity="0.08"
          stroke="var(--glyph-primary, #FAF7F0)"
          strokeWidth="4.4"
        />
        <circle cx="34" cy="36" r="6" fill="var(--glyph-accent, #E5C185)" />
        <path
          d="M21 67 L39 48 L53 60 L64 49 L76 67 Z"
          fill="var(--glyph-primary, #FAF7F0)"
          fillOpacity="0.95"
        />
        <path
          d="M53 60 L64 49 L76 67 H59 Z"
          fill="var(--glyph-secondary, #D8C3A0)"
          fillOpacity="0.92"
        />
      </svg>
    );
  }

  if (iconId === 'videocut') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <rect
          x="16"
          y="36"
          width="64"
          height="44"
          rx="8"
          fill="var(--glyph-primary, #FAF7F0)"
          fillOpacity="0.96"
        />
        <g transform="rotate(-10 20 34)">
          <rect
            x="16"
            y="20"
            width="64"
            height="14"
            rx="4"
            fill="var(--glyph-secondary, #DFC8A4)"
          />
          <path
            d="M26 20 L34 20 L28 34 L20 34 Z"
            fill="var(--glyph-cutout, #1A1625)"
          />
          <path
            d="M44 20 L52 20 L46 34 L38 34 Z"
            fill="var(--glyph-cutout, #1A1625)"
          />
          <path
            d="M62 20 L70 20 L64 34 L56 34 Z"
            fill="var(--glyph-cutout, #1A1625)"
          />
        </g>
        <path
          d="M43 49 L58 58 L43 67 Z"
          fill="var(--glyph-cutout, #1D1829)"
        />
      </svg>
    );
  }

  if (iconId === 'kh-office-editor') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <path
          d="M24 14 H56 L72 30 V76 C72 80.4 68.4 84 64 84 H24 C19.6 84 16 80.4 16 76 V22 C16 17.6 19.6 14 24 14 Z"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <path
          d="M56 14 L72 30 H60 C57.8 30 56 28.2 56 26 V14 Z"
          fill="var(--glyph-secondary, #D8C3A0)"
        />
        <rect
          x="26"
          y="38"
          width="32"
          height="5"
          rx="2.5"
          fill="var(--glyph-cutout, #1A2234)"
        />
        <rect
          x="26"
          y="49"
          width="36"
          height="4.5"
          rx="2.25"
          fill="var(--glyph-cutout-mid, #8C785B)"
        />
        <rect
          x="26"
          y="59"
          width="28"
          height="4.5"
          rx="2.25"
          fill="var(--glyph-cutout-soft, #A89882)"
        />
        <rect
          x="26"
          y="69"
          width="20"
          height="4.5"
          rx="2.25"
          fill="var(--glyph-cutout-faint, #C4B6A2)"
        />
      </svg>
    );
  }

  if (iconId === 'shield') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <path
          d="M48 14 L76 26 V48 C76 66 64 78 48 84 C32 78 20 66 20 48 V26 L48 14 Z"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <path
          d="M48 22 L68 30.5 V47 C68 60 59 69.5 48 74.5 V22 Z"
          fill="var(--glyph-secondary, #DFC8A4)"
        />
        <path
          d="M38 49 L45 56 L60 41"
          fill="none"
          stroke="var(--glyph-cutout, #162223)"
          strokeWidth="5.5"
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
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.4)]`}
      >
        <rect
          x="18"
          y="20"
          width="60"
          height="40"
          rx="6.5"
          fill="#121A24"
          stroke="var(--glyph-primary, #FAF7F0)"
          strokeWidth="3.6"
        />
        <path
          d="M39 34 L31 40 L39 46 M57 34 L65 40 L57 46"
          fill="none"
          stroke="#FAF7F0"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M50.5 32 L45.5 48"
          fill="none"
          stroke="#E5C185"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M10 64 H86 L78 74 H18 Z"
          fill="var(--glyph-secondary, #D8C3A0)"
        />
      </svg>
    );
  }

  if (iconId === 'beatmaker') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <path
          d="M22 54 V46 C22 30.5 33.6 18 48 18 C62.4 18 74 30.5 74 46 V54"
          fill="none"
          stroke="var(--glyph-primary, #FAF7F0)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="48"
          width="14"
          height="24"
          rx="7"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <rect
          x="66"
          y="48"
          width="14"
          height="24"
          rx="7"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <rect
          x="20"
          y="53"
          width="6"
          height="14"
          rx="3"
          fill="var(--glyph-accent, #D8B684)"
        />
        <rect
          x="70"
          y="53"
          width="6"
          height="14"
          rx="3"
          fill="var(--glyph-accent, #D8B684)"
        />
      </svg>
    );
  }

  // Mobile App Vector Glyphs
  if (iconId === 'snapcam') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <path
          d="M33 22 H63 L68 30 H78 C81.3 30 84 32.7 84 36 V70 C84 73.3 81.3 76 78 76 H18 C14.7 76 12 73.3 12 70 V36 C12 32.7 14.7 30 18 30 H28 L33 22 Z"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <circle cx="48" cy="53" r="16" fill="var(--glyph-cutout, #1B1520)" />
        <circle
          cx="48"
          cy="53"
          r="10"
          fill="var(--glyph-secondary, #D8C3A0)"
          fillOpacity="0.32"
          stroke="var(--glyph-primary, #FAF7F0)"
          strokeWidth="2.5"
        />
        <circle cx="44.5" cy="49.5" r="3" fill="var(--glyph-primary, #FAF7F0)" />
        <circle cx="71" cy="40" r="3.2" fill="var(--glyph-accent, #D8B684)" />
      </svg>
    );
  }

  if (iconId === 'khmernote') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <rect
          x="20"
          y="14"
          width="56"
          height="68"
          rx="11"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <rect
          x="20"
          y="14"
          width="56"
          height="16"
          rx="11"
          fill="var(--glyph-secondary, #DFC8A4)"
        />
        <rect
          x="20"
          y="23"
          width="56"
          height="7"
          fill="var(--glyph-secondary, #DFC8A4)"
        />
        <rect
          x="30"
          y="40"
          width="36"
          height="5"
          rx="2.5"
          fill="var(--glyph-cutout, #221C16)"
        />
        <rect
          x="30"
          y="51"
          width="28"
          height="4.5"
          rx="2.25"
          fill="var(--glyph-cutout-mid, #8C785B)"
        />
        <rect
          x="30"
          y="62"
          width="32"
          height="4.5"
          rx="2.25"
          fill="var(--glyph-cutout-soft, #B2A28D)"
        />
      </svg>
    );
  }

  if (iconId === 'paytrack') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <rect
          x="14"
          y="24"
          width="68"
          height="48"
          rx="11"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <rect
          x="14"
          y="34"
          width="68"
          height="10"
          fill="var(--glyph-cutout, #172320)"
        />
        <rect
          x="23"
          y="53"
          width="22"
          height="10"
          rx="3"
          fill="var(--glyph-accent, #DFC8A4)"
        />
        <circle cx="67" cy="58" r="6.5" fill="var(--glyph-secondary, #B5A48B)" />
        <circle
          cx="60"
          cy="58"
          r="6.5"
          fill="var(--glyph-cutout, #172320)"
          fillOpacity="0.86"
        />
      </svg>
    );
  }

  if (iconId === 'fitpulse') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <path
          d="M48 80 C48 80 16 61 16 37 C16 25.5 25 18 35.5 18 C42 18 46.5 21.5 48 25.5 C49.5 21.5 54 18 60.5 18 C71 18 80 25.5 80 37 C80 61 48 80 48 80 Z"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <path
          d="M25 46 H37 L42 35 L50 58 L56 42 L61 46 H71"
          fill="none"
          stroke="var(--glyph-cutout, #24171F)"
          strokeWidth="5"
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
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <path
          d="M48 20 L84 36 L48 52 L12 36 L48 20 Z"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <path
          d="M26 45 V63 C26 68 36 74 48 74 C60 74 70 68 70 63 V45 L48 55 L26 45 Z"
          fill="var(--glyph-secondary, #D8C3A0)"
        />
        <line
          x1="78"
          y1="39"
          x2="78"
          y2="60"
          stroke="var(--glyph-accent, #E5C185)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="78" cy="63" r="4" fill="var(--glyph-accent, #E5C185)" />
      </svg>
    );
  }

  if (iconId === 'skycast') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <circle cx="62" cy="34" r="14" fill="var(--glyph-accent, #E5C185)" />
        <path
          d="M28 70 H68 C74.6 70 80 64.6 80 58 C80 51.9 75.4 46.9 69.5 46.1 C67.6 37.5 60 31 50.8 31 C40.2 31 31.6 39.6 31.6 50.2 C31.6 50.6 31.6 51 31.7 51.4 C24.6 52.1 19 58.1 19 65.4 C19 68 23.2 70 28 70 Z"
          fill="var(--glyph-primary, #FAF7F0)"
        />
      </svg>
    );
  }

  if (iconId === 'safevault') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
      >
        <path
          d="M32 42 V32 C32 23.2 39.2 16 48 16 C56.8 16 64 23.2 64 32 V42"
          fill="none"
          stroke="var(--glyph-secondary, #DFC8A4)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <rect
          x="20"
          y="40"
          width="56"
          height="42"
          rx="10"
          fill="var(--glyph-primary, #FAF7F0)"
        />
        <circle cx="48" cy="58" r="6" fill="var(--glyph-cutout, #1C182B)" />
        <rect
          x="45.5"
          y="61"
          width="5"
          height="11"
          rx="2.5"
          fill="var(--glyph-cutout, #1C182B)"
        />
      </svg>
    );
  }

  // cleaner
  return (
    <svg
      viewBox="0 0 96 96"
      className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.38)]`}
    >
      <line
        x1="68"
        y1="20"
        x2="42"
        y2="52"
        stroke="var(--glyph-secondary, #DFC8A4)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M36 46 L52 59 L34 80 C29 78 21 71 18 65 L36 46 Z"
        fill="var(--glyph-primary, #FAF7F0)"
      />
      <path
        d="M33 49 L49 62"
        stroke="var(--glyph-cutout, #172327)"
        strokeWidth="4.5"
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
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/16 ${sizeClasses[size]} ${className}`}
      style={{
        background: palette.gradient,
        boxShadow:
          '0 6px 16px -8px rgba(14, 12, 22, 0.42), inset 0 1px 0 rgba(255, 250, 240, 0.28)',
      }}
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(138deg,rgba(255,250,240,0.18)_0%,transparent_52%,rgba(196,166,126,0.08)_100%)]" />
      <ProductAppGlyph iconId={iconId} className="relative h-[58%] w-[58%]" />
    </div>
  );
}
