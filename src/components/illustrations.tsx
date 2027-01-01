/** Module illustrations (blob + stroke), matching the suite's design. */
type Props = { className?: string };

export function EarArt({ className }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/ear.png" alt="" aria-hidden className={`object-contain select-none ${className ?? ""}`} />
  );
}

export function MouthArt({ className }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/mouth.png" alt="" aria-hidden className={`object-contain select-none ${className ?? ""}`} />
  );
}

export function RhythmArt({ className }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/rhythm.png" alt="" aria-hidden className={`object-contain select-none ${className ?? ""}`} />
  );
}

/** Bar chart in the suite's violet; there is no raster art for this module. */
export function StatsArt({ className }: Props) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden className={`select-none ${className ?? ""}`}>
      <g strokeLinecap="round" strokeLinejoin="round">
        <rect x="28" y="92" width="34" height="52" rx="10" fill="#c4b5fd" stroke="#6d4fd1" strokeWidth="5" />
        <rect x="83" y="58" width="34" height="86" rx="10" fill="#a78bfa" stroke="#6d4fd1" strokeWidth="5" />
        <rect x="138" y="24" width="34" height="120" rx="10" fill="#8b5cf6" stroke="#6d4fd1" strokeWidth="5" />
        <path d="M20 148h160" fill="none" stroke="#6d4fd1" strokeWidth="5" />
      </g>
    </svg>
  );
}

/** Stacked triad chord notes in the suite's orange (#ff8a3d). */
export function ChordsArt({ className }: Props) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden className={`select-none ${className ?? ""}`}>
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="100" cy="122" rx="46" ry="18" fill="#fdba74" stroke="#b45309" strokeWidth="5" />
        <ellipse cx="100" cy="84" rx="46" ry="18" fill="#ff8a3d" stroke="#b45309" strokeWidth="5" />
        <ellipse cx="100" cy="46" rx="46" ry="18" fill="#fb923c" stroke="#b45309" strokeWidth="5" />
        <text x="100" y="51" textAnchor="middle" fill="#18181b" fontSize="16" fontWeight="800">5ta</text>
        <text x="100" y="89" textAnchor="middle" fill="#18181b" fontSize="16" fontWeight="800">3ra</text>
        <text x="100" y="127" textAnchor="middle" fill="#18181b" fontSize="16" fontWeight="800">1ra</text>
      </g>
    </svg>
  );
}

/** Ascending scale steps in the suite's blue (#4f9dff). */
export function ScalesArt({ className }: Props) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden className={`select-none ${className ?? ""}`}>
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M24 134 H52 V112 H80 V90 H108 V78 H136 V56 H164 V34 H180"
          fill="none"
          stroke="#4f9dff"
          strokeWidth="7"
        />
        <circle cx="38" cy="134" r="9" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="4" />
        <circle cx="66" cy="112" r="9" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="4" />
        <circle cx="94" cy="90" r="9" fill="#4f9dff" stroke="#1d4ed8" strokeWidth="4" />
        <circle cx="122" cy="78" r="9" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="4" />
        <circle cx="150" cy="56" r="9" fill="#4f9dff" stroke="#1d4ed8" strokeWidth="4" />
        <circle cx="172" cy="34" r="9" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="4" />
      </g>
    </svg>
  );
}

/** Harmonic degrees I - IV - V in the suite's pink (#f06cc0). */
export function DegreesArt({ className }: Props) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden className={`select-none ${className ?? ""}`}>
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M52 104 Q100 132 148 104" fill="none" stroke="#a21caf" strokeWidth="5" strokeDasharray="7 7" />
        <rect x="18" y="54" width="46" height="54" rx="14" fill="#f9a8d4" stroke="#a21caf" strokeWidth="5" />
        <rect x="77" y="34" width="46" height="54" rx="14" fill="#f06cc0" stroke="#a21caf" strokeWidth="5" />
        <rect x="136" y="54" width="46" height="54" rx="14" fill="#f472b6" stroke="#a21caf" strokeWidth="5" />
        <text x="41" y="88" textAnchor="middle" fill="#18181b" fontSize="22" fontWeight="900">I</text>
        <text x="100" y="68" textAnchor="middle" fill="#18181b" fontSize="22" fontWeight="900">IV</text>
        <text x="159" y="88" textAnchor="middle" fill="#18181b" fontSize="22" fontWeight="900">V</text>
      </g>
    </svg>
  );
}
