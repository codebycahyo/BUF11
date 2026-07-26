import { cn } from "@/lib/utils";

/**
 * B.E.A.M — the Bamsayota Educational AI Mascot.
 * A geometric neon owl rendered as pure SVG (crisp at any size, zero image weight).
 */
export function OwlMascot({
  className,
  glow = true,
}: {
  className?: string;
  glow?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label="B.E.A.M, the BUF owl mascot"
      className={cn(className)}
    >
      <defs>
        <linearGradient id="owlStroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="45%" stopColor="#6C55F0" />
          <stop offset="100%" stopColor="#C026D3" />
        </linearGradient>
        {glow && (
          <filter id="owlGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>
      <g
        fill="none"
        stroke="url(#owlStroke)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={glow ? "url(#owlGlow)" : undefined}
      >
        {/* head / brows */}
        <path d="M40 78 C40 44 72 30 100 30 C128 30 160 44 160 78" />
        {/* facial disc */}
        <path d="M52 74 C52 108 72 150 100 150 C128 150 148 108 148 74" />
        {/* left eye */}
        <path d="M60 74 C60 60 74 54 84 62 C92 68 90 84 78 88 C66 92 60 84 60 74 Z" />
        <circle cx="75" cy="73" r="5" fill="url(#owlStroke)" stroke="none" />
        {/* right eye */}
        <path d="M140 74 C140 60 126 54 116 62 C108 68 110 84 122 88 C134 92 140 84 140 74 Z" />
        <circle cx="125" cy="73" r="5" fill="url(#owlStroke)" stroke="none" />
        {/* beak */}
        <path d="M100 82 L112 98 L100 106 L88 98 Z" />
        {/* ear tufts */}
        <path d="M50 52 L38 30" />
        <path d="M150 52 L162 30" />
        {/* wings */}
        <path d="M52 96 C34 104 30 128 44 140" />
        <path d="M148 96 C166 104 170 128 156 140" />
      </g>
    </svg>
  );
}
