/**
 * Flat SVG version of the hero mandala, projected isometrically with CSS.
 * Used where WebGL is unavailable, on small screens, or with reduced motion.
 */
export function MandalaPlan({ className = "", draw = true }: { className?: string; draw?: boolean }) {
  const step = 400 / 9;
  const minor = Array.from({ length: 10 }, (_, i) => i * step);
  const major = [0, 400 / 3, 800 / 3, 400];
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <div className={className} aria-hidden="true" style={{ perspective: "1600px" }}>
      <svg
        viewBox="-120 -120 640 640"
        className="h-full w-full"
        style={{ transform: "rotateX(58deg) rotateZ(45deg)", transformOrigin: "50% 50%" }}
        fill="none"
        {...(draw ? { "data-draw": "" } : {})}
      >
        <g className="stroke-saffron" strokeWidth="0.9" opacity="0.45">
          {minor.map((t) => (
            <path key={`v${t}`} d={`M${t} 0V400`} />
          ))}
          {minor.map((t) => (
            <path key={`h${t}`} d={`M0 ${t}H400`} />
          ))}
        </g>
        <g className="stroke-terracotta" strokeWidth="1.6" opacity="0.8">
          {major.map((t) => (
            <path key={`V${t}`} d={`M${t} 0V400`} />
          ))}
          {major.map((t) => (
            <path key={`H${t}`} d={`M0 ${t}H400`} />
          ))}
        </g>
        <rect x={400 / 3} y={400 / 3} width={400 / 3} height={400 / 3} className="fill-lotus" opacity="0.4" />
        <circle cx="200" cy="200" r="305" className="stroke-saffron" strokeWidth="1" opacity="0.55" />
        <g className="stroke-saffron" opacity="0.6">
          {ticks.map((d) => {
            const a = ((d - 90) * Math.PI) / 180;
            const len = d % 45 === 0 ? 26 : d % 15 === 0 ? 14 : 7;
            return (
              <line
                key={d}
                x1={200 + Math.cos(a) * 305}
                y1={200 + Math.sin(a) * 305}
                x2={200 + Math.cos(a) * (305 + len)}
                y2={200 + Math.sin(a) * (305 + len)}
              />
            );
          })}
        </g>
        <path d="M200 -128 l10 18h-20z" className="fill-terracotta" stroke="none" />
      </svg>
    </div>
  );
}
