interface StoreLogoProps {
  showName?: boolean;
  size?: 'xs' | 'sm' | 'md';
}

/**
 * Architectural V Software Brand Mark & Dual-Register Wordmark:
 * - Precision faceted origami "V" emblem (Pure Ivory left facet + Champagne Pearl right facet + apex diamond)
 * - Sculpted obsidian glass tile with diagonal specular hover sheen
 * - Refined typographic lockup: bold obsidian-bronze "V" + hairline bronze rule + crisp "Software"
 */
export function StoreLogo({ showName = true, size = 'md' }: StoreLogoProps) {
  const boxSize =
    size === 'xs'
      ? 'h-[22px] w-[22px] rounded-[6px]'
      : size === 'sm'
        ? 'h-6 w-6 rounded-[7px]'
        : 'h-7 w-7 rounded-[8px]';

  const svgSize =
    size === 'xs' ? 'h-3.5 w-3.5' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  const vTextSize =
    size === 'xs'
      ? 'text-[16px]'
      : size === 'sm'
        ? 'text-[17px]'
        : 'text-[19px]';

  const softwareTextSize =
    size === 'xs'
      ? 'text-[14px]'
      : size === 'sm'
        ? 'text-[14.5px]'
        : 'text-[15.5px]';

  const dividerHeight =
    size === 'xs' ? 'h-3' : size === 'sm' ? 'h-3.5' : 'h-4';

  return (
    <span className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap select-none">
      {/* Sculpted Obsidian Glass Emblem with Beveled Geometric "V" */}
      <span
        className={`brand-emblem-sheen relative flex shrink-0 items-center justify-center border border-white/20 shadow-[0_3px_10px_rgba(26,24,21,0.28),inset_0_1px_0_rgba(255,252,245,0.34)] transition-transform duration-300 group-hover:-translate-y-[0.5px] group-hover:scale-[1.04] ${boxSize}`}
        style={{
          background: 'linear-gradient(145deg, #322D28 0%, #141210 100%)',
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className={`${svgSize} drop-shadow-xs`}>
          {/* Left facet — Pure Ivory */}
          <path d="M6.5 7.5 L12.2 7.5 L16 19.6 L16 25.5 L6.5 7.5 Z" fill="#FAF7F0" />
          {/* Right facet — Warm Champagne Pearl for sculptural 3D fold */}
          <path d="M25.5 7.5 L19.8 7.5 L16 19.6 L16 25.5 L25.5 7.5 Z" fill="#D4C5AE" />
          {/* Precision Apex Diamond Accent */}
          <path d="M16 6.2 L17.9 8.2 L16 10.2 L14.1 8.2 Z" fill="#B69F7D" />
        </svg>
      </span>

      {/* Bespoke Dual-Register Typographic Wordmark */}
      {showName && (
        <span className="inline-flex items-baseline gap-1.5 leading-none">
          <span
            className={`brand-v-letter font-display font-bold leading-none ${vTextSize}`}
          >
            V
          </span>
          <span
            aria-hidden="true"
            className={`inline-block w-px self-center bg-gradient-to-b from-transparent via-[color:var(--accent)]/65 to-transparent ${dividerHeight}`}
          />
          <span
            className={`font-display font-semibold leading-none text-[color:var(--tx)] transition-colors duration-200 group-hover:text-[#5B4D3A] dark:group-hover:text-[#E5C996] ${softwareTextSize}`}
          >
            Software
          </span>
        </span>
      )}
    </span>
  );
}
