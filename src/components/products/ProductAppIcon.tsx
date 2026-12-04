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
 * Strict Monochromatic Architectural Palette (Warm Obsidian & Brushed Graphite):
 * Eliminates chaotic multi-color mixing so every app icon forms a cohesive,
 * tactile hardware-grade suite resting on the soft eggshell canvas.
 */
export const ICON_PALETTES: Record<string, IconThemePalette> = {
  'softly-core': {
    colors: ['#2D2925', '#151311'],
    gradient: 'linear-gradient(145deg, #2D2925, #151311)',
    glowColor: 'rgba(28, 24, 19, 0.36)',
  },
  'softly-mobile-core': {
    colors: ['#35302A', '#191714'],
    gradient: 'linear-gradient(145deg, #35302A, #191714)',
    glowColor: 'rgba(28, 24, 19, 0.36)',
  },
  photopro: {
    colors: ['#322D28', '#171513'],
    gradient: 'linear-gradient(145deg, #322D28, #171513)',
    glowColor: 'rgba(28, 24, 19, 0.34)',
  },
  videocut: {
    colors: ['#262320', '#11100E'],
    gradient: 'linear-gradient(145deg, #262320, #11100E)',
    glowColor: 'rgba(22, 19, 16, 0.38)',
  },
  'kh-office-editor': {
    colors: ['#3B352E', '#1E1B18'],
    gradient: 'linear-gradient(145deg, #3B352E, #1E1B18)',
    glowColor: 'rgba(35, 30, 24, 0.34)',
  },
  shield: {
    colors: ['#2E2A25', '#141210'],
    gradient: 'linear-gradient(145deg, #2E2A25, #141210)',
    glowColor: 'rgba(26, 22, 18, 0.36)',
  },
  codelab: {
    colors: ['#211F1C', '#0E0D0C'],
    gradient: 'linear-gradient(145deg, #211F1C, #0E0D0C)',
    glowColor: 'rgba(18, 16, 14, 0.4)',
  },
  beatmaker: {
    colors: ['#39332C', '#1C1915'],
    gradient: 'linear-gradient(145deg, #39332C, #1C1915)',
    glowColor: 'rgba(34, 29, 23, 0.34)',
  },
  cleaner: {
    colors: ['#453D34', '#231F1B'],
    gradient: 'linear-gradient(145deg, #453D34, #231F1B)',
    glowColor: 'rgba(42, 36, 28, 0.34)',
  },
  // Mobile App Palettes
  snapcam: {
    colors: ['#2F2B26', '#151311'],
    gradient: 'linear-gradient(145deg, #2F2B26, #151311)',
    glowColor: 'rgba(26, 22, 18, 0.36)',
  },
  khmernote: {
    colors: ['#3B352E', '#1D1A17'],
    gradient: 'linear-gradient(145deg, #3B352E, #1D1A17)',
    glowColor: 'rgba(34, 29, 24, 0.34)',
  },
  paytrack: {
    colors: ['#25221E', '#11100E'],
    gradient: 'linear-gradient(145deg, #25221E, #11100E)',
    glowColor: 'rgba(22, 19, 16, 0.38)',
  },
  fitpulse: {
    colors: ['#352F29', '#191614'],
    gradient: 'linear-gradient(145deg, #352F29, #191614)',
    glowColor: 'rgba(30, 26, 22, 0.36)',
  },
  learnkh: {
    colors: ['#2B2722', '#141210'],
    gradient: 'linear-gradient(145deg, #2B2722, #141210)',
    glowColor: 'rgba(24, 20, 16, 0.36)',
  },
  skycast: {
    colors: ['#423B33', '#221E1A'],
    gradient: 'linear-gradient(145deg, #423B33, #221E1A)',
    glowColor: 'rgba(38, 33, 27, 0.34)',
  },
  safevault: {
    colors: ['#22201D', '#0E0D0C'],
    gradient: 'linear-gradient(145deg, #22201D, #0E0D0C)',
    glowColor: 'rgba(18, 16, 14, 0.4)',
  },
};

export function getIconPalette(iconId: string): IconThemePalette {
  return ICON_PALETTES[iconId] ?? ICON_PALETTES['softly-core'];
}

/**
 * Crisp Ivory & Champagne sculpted vector glyphs — strictly monochromatic tonal hierarchy
 * (Pure Ivory #FAF7F0, Warm Pearl #D8CBB8, and Obsidian Cutouts #181613) with zero clashing colors.
 */
export function ProductAppGlyph({
  iconId,
  className = 'h-[56%] w-[56%]',
}: {
  iconId: string;
  className?: string;
}) {
  if (iconId === 'softly-core') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_8px_18px_rgba(0,0,0,0.42)]`}
      >
        {/* Left Wing — Pure Ivory */}
        <path
          d="M17 20 L34 20 L48 60 L48 80 L17 20 Z"
          fill="#FAF7F0"
        />
        {/* Right Wing — Warm Champagne Pearl for crisp 3D architectural fold */}
        <path
          d="M79 20 L62 20 L48 60 L48 80 L79 20 Z"
          fill="#D4C5AE"
        />
        {/* Subtle inner light crease along left fold */}
        <path
          d="M34 20 L39.5 20 L48 48 L48 60 L34 20 Z"
          fill="#FFFFFF"
          fillOpacity="0.4"
        />
        {/* Floating Brushed Bronze Diamond Accent */}
        <path
          d="M48 16 L54 22 L48 28 L42 22 Z"
          fill="#C2AA86"
        />
      </svg>
    );
  }

  if (iconId === 'softly-mobile-core') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_6px_14px_rgba(0,0,0,0.38)]`}
      >
        <rect
          x="26"
          y="12"
          width="44"
          height="72"
          rx="11"
          fill="#FAF7F0"
          fillOpacity="0.96"
        />
        <rect x="31" y="21" width="34" height="50" rx="5" fill="#181613" />
        <rect x="41" y="15.5" width="14" height="3" rx="1.5" fill="#B5A894" />
        <circle cx="48" cy="77.5" r="2.8" fill="#B5A894" />
        {/* Sculpted V Monogram inside mobile glass display */}
        <path d="M36 35 L42.5 35 L48 51.5 L48 59.5 L36 35 Z" fill="#FAF7F0" />
        <path d="M60 35 L53.5 35 L48 51.5 L48 59.5 L60 35 Z" fill="#D4C5AE" />
        <path d="M48 33 L50.4 35.5 L48 38 L45.6 35.5 Z" fill="#C2AA86" />
      </svg>
    );
  }

  if (iconId === 'photopro') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <rect
          x="14"
          y="18"
          width="68"
          height="60"
          rx="12"
          fill="none"
          stroke="#FAF7F0"
          strokeWidth="4.5"
        />
        <circle cx="34" cy="36" r="6" fill="#E5D9C5" />
        <path
          d="M21 67 L39 48 L53 60 L64 49 L76 67 Z"
          fill="#FAF7F0"
          fillOpacity="0.92"
        />
      </svg>
    );
  }

  if (iconId === 'videocut') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <rect x="16" y="36" width="64" height="44" rx="8" fill="#FAF7F0" fillOpacity="0.94" />
        <g transform="rotate(-10 20 34)">
          <rect x="16" y="20" width="64" height="14" rx="4" fill="#D8CBB8" />
          <path d="M26 20 L34 20 L28 34 L20 34 Z" fill="#181613" />
          <path d="M44 20 L52 20 L46 34 L38 34 Z" fill="#181613" />
          <path d="M62 20 L70 20 L64 34 L56 34 Z" fill="#181613" />
        </g>
        <path d="M43 49 L58 58 L43 67 Z" fill="#181613" />
      </svg>
    );
  }

  if (iconId === 'kh-office-editor') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <path
          d="M24 14 H56 L72 30 V76 C72 80.4 68.4 84 64 84 H24 C19.6 84 16 80.4 16 76 V22 C16 17.6 19.6 14 24 14 Z"
          fill="#FAF7F0"
        />
        <path
          d="M56 14 L72 30 H60 C57.8 30 56 28.2 56 26 V14 Z"
          fill="#CFC2AE"
        />
        <rect x="26" y="38" width="32" height="5" rx="2.5" fill="#181613" />
        <rect x="26" y="49" width="36" height="4.5" rx="2.25" fill="#7D7263" />
        <rect x="26" y="59" width="28" height="4.5" rx="2.25" fill="#9E9281" />
        <rect x="26" y="69" width="20" height="4.5" rx="2.25" fill="#BFB3A2" />
      </svg>
    );
  }

  if (iconId === 'shield') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <path
          d="M48 14 L76 26 V48 C76 66 64 78 48 84 C32 78 20 66 20 48 V26 L48 14 Z"
          fill="#FAF7F0"
        />
        <path
          d="M48 22 L68 30.5 V47 C68 60 59 69.5 48 74.5 V22 Z"
          fill="#D8CBB8"
        />
        <path
          d="M38 49 L45 56 L60 41"
          fill="none"
          stroke="#181613"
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
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.35)]`}
      >
        <rect
          x="18"
          y="20"
          width="60"
          height="40"
          rx="6"
          fill="#181613"
          stroke="#FAF7F0"
          strokeWidth="3.5"
        />
        <path
          d="M39 34 L31 40 L39 46 M57 34 L65 40 L57 46 M50 32 L46 48"
          fill="none"
          stroke="#E5D9C5"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M10 64 H86 L78 74 H18 Z" fill="#D8CBB8" />
      </svg>
    );
  }

  if (iconId === 'beatmaker') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <path
          d="M22 54 V46 C22 30.5 33.6 18 48 18 C62.4 18 74 30.5 74 46 V54"
          fill="none"
          stroke="#FAF7F0"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect x="16" y="48" width="14" height="24" rx="7" fill="#FAF7F0" />
        <rect x="66" y="48" width="14" height="24" rx="7" fill="#FAF7F0" />
        <rect x="20" y="53" width="6" height="14" rx="3" fill="#B5A894" />
        <rect x="70" y="53" width="6" height="14" rx="3" fill="#B5A894" />
      </svg>
    );
  }

  // Mobile App Vector Glyphs
  if (iconId === 'snapcam') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <path
          d="M33 22 H63 L68 30 H78 C81.3 30 84 32.7 84 36 V70 C84 73.3 81.3 76 78 76 H18 C14.7 76 12 73.3 12 70 V36 C12 32.7 14.7 30 18 30 H28 L33 22 Z"
          fill="#FAF7F0"
        />
        <circle cx="48" cy="53" r="16" fill="#181613" />
        <circle cx="48" cy="53" r="10" fill="#D8CBB8" fillOpacity="0.35" stroke="#FAF7F0" strokeWidth="2.5" />
        <circle cx="44.5" cy="49.5" r="3" fill="#FAF7F0" />
        <circle cx="71" cy="40" r="3" fill="#9E9281" />
      </svg>
    );
  }

  if (iconId === 'khmernote') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <rect x="20" y="14" width="56" height="68" rx="11" fill="#FAF7F0" />
        <rect x="20" y="14" width="56" height="16" rx="11" fill="#D8CBB8" />
        <rect x="20" y="23" width="56" height="7" fill="#D8CBB8" />
        <rect x="30" y="40" width="36" height="5" rx="2.5" fill="#181613" />
        <rect x="30" y="51" width="28" height="4.5" rx="2.25" fill="#7D7263" />
        <rect x="30" y="62" width="32" height="4.5" rx="2.25" fill="#A69A89" />
      </svg>
    );
  }

  if (iconId === 'paytrack') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <rect x="14" y="24" width="68" height="48" rx="11" fill="#FAF7F0" />
        <rect x="14" y="34" width="68" height="10" fill="#181613" />
        <rect x="23" y="53" width="22" height="10" rx="3" fill="#CFC2AE" />
        <circle cx="67" cy="58" r="6.5" fill="#7D7263" />
        <circle cx="60" cy="58" r="6.5" fill="#181613" fillOpacity="0.82" />
      </svg>
    );
  }

  if (iconId === 'fitpulse') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <path
          d="M48 80 C48 80 16 61 16 37 C16 25.5 25 18 35.5 18 C42 18 46.5 21.5 48 25.5 C49.5 21.5 54 18 60.5 18 C71 18 80 25.5 80 37 C80 61 48 80 48 80 Z"
          fill="#FAF7F0"
        />
        <path
          d="M25 46 H37 L42 35 L50 58 L56 42 L61 46 H71"
          fill="none"
          stroke="#181613"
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
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <path d="M48 20 L84 36 L48 52 L12 36 L48 20 Z" fill="#FAF7F0" />
        <path
          d="M26 45 V63 C26 68 36 74 48 74 C60 74 70 68 70 63 V45 L48 55 L26 45 Z"
          fill="#D8CBB8"
        />
        <line
          x1="78"
          y1="39"
          x2="78"
          y2="60"
          stroke="#E5D9C5"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="78" cy="63" r="4" fill="#FAF7F0" />
      </svg>
    );
  }

  if (iconId === 'skycast') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <circle cx="62" cy="34" r="14" fill="#D8CBB8" />
        <path
          d="M28 70 H68 C74.6 70 80 64.6 80 58 C80 51.9 75.4 46.9 69.5 46.1 C67.6 37.5 60 31 50.8 31 C40.2 31 31.6 39.6 31.6 50.2 C31.6 50.6 31.6 51 31.7 51.4 C24.6 52.1 19 58.1 19 65.4 C19 68 23.2 70 28 70 Z"
          fill="#FAF7F0"
        />
      </svg>
    );
  }

  if (iconId === 'safevault') {
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
      >
        <path
          d="M32 42 V32 C32 23.2 39.2 16 48 16 C56.8 16 64 23.2 64 32 V42"
          fill="none"
          stroke="#E5D9C5"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <rect x="20" y="40" width="56" height="42" rx="10" fill="#FAF7F0" />
        <circle cx="48" cy="58" r="6" fill="#181613" />
        <rect x="45.5" y="61" width="5" height="11" rx="2.5" fill="#181613" />
      </svg>
    );
  }

  // cleaner
  return (
    <svg
      viewBox="0 0 96 96"
      className={`${className} drop-shadow-[0_5px_12px_rgba(0,0,0,0.3)]`}
    >
      <line
        x1="68"
        y1="20"
        x2="42"
        y2="52"
        stroke="#D8CBB8"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M36 46 L52 59 L34 80 C29 78 21 71 18 65 L36 46 Z"
        fill="#FAF7F0"
      />
      <path
        d="M33 49 L49 62"
        stroke="#181613"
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
  const palette = getIconPalette(iconId);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/15 ${sizeClasses[size]} ${className}`}
      style={{
        background: palette.gradient,
        boxShadow: `0 14px 28px -10px ${palette.glowColor}, inset 0 1.5px 0 rgba(255, 252, 245, 0.34)`,
      }}
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/22 via-transparent to-black/15" />
      <ProductAppGlyph iconId={iconId} className="relative h-[60%] w-[60%]" />
    </div>
  );
}
