export function HubiMascot({ size = 96, label }: { size?: number; label?: string }) {
  return (
    <svg
      className="hubi-mascot"
      width={size}
      height={size}
      viewBox="0 0 128 128"
      role={label ? "img" : "presentation"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g className="hub-links" aria-hidden="true">
        <path d="M64 64 L64 18 M64 64 L110 94 M64 64 L20 98" />
        <circle cx="64" cy="16" r="7" />
        <circle cx="112" cy="96" r="7" />
        <circle cx="16" cy="102" r="7" />
      </g>
      <g className="character">
        <circle className="body" cx="64" cy="66" r="40" />
        <path className="tail" d="M36 90c-14 10-18 24-6 26 14-2 20-16 22-24-6-1-12-1-16-2z" />
        <ellipse className="gloss" cx="50" cy="50" rx="14" ry="8" />
        <ellipse className="cheek" cx="42" cy="76" rx="5" ry="3" />
        <ellipse className="cheek" cx="86" cy="76" rx="5" ry="3" />
        <ellipse className="eye left" cx="50" cy="64" rx="7" ry="9" />
        <ellipse className="eye right" cx="78" cy="64" rx="7" ry="9" />
        <circle className="shine left" cx="52" cy="61" r="2.2" />
        <circle className="shine right" cx="80" cy="61" r="2.2" />
        <path className="smile" d="M50 82q14 12 28 0" />
      </g>
    </svg>
  );
}
