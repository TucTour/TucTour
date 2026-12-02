// The branch Tuc sits on. Drawn at a fixed size so nothing stretches: x = 800 goes under his
// feet, where the top of the limb (y = 56) sits a little above their soles so the toes grip it.
// The thick end runs off the left edge of the screen.

const LEAF = "M0 0C22-30 72-32 112 0C72 30 22 28 0 0Z";

/** x, y, rotation, scale, colour. Kept clear of the spot where the feet land. */
const LEAVES: [number, number, number, number, string][] = [
  [492, 62, -118, 0.8, "#1f6b4a"],
  [498, 60, -68, 0.95, "#2f8f5f"],
  [190, 112, 128, 0.7, "#17553c"],
  [566, 138, 62, 0.8, "#1f7a55"],
  [560, 134, 124, 0.62, "#3a9a63"],
  [270, 76, -104, 0.7, "#2f8f5f"],
  [984, 58, -52, 0.6, "#3a9a63"],
  [990, 60, 8, 0.72, "#1f7a55"],
  [978, 62, 54, 0.5, "#2f8f5f"],
];

const BLOSSOMS: [number, number, number][] = [
  [522, 56, 0.95],
  [544, 66, 0.65],
  [590, 150, 0.8],
  [1002, 50, 0.75],
];

export function Perch() {
  return (
    <svg className="im-perch" viewBox="0 0 1100 220" aria-hidden="true">
      <defs>
        <linearGradient id="im-bark" x1="0" y1="54" x2="0" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9a6a3f" />
          <stop offset="0.45" stopColor="#6b4223" />
          <stop offset="1" stopColor="#301b0c" />
        </linearGradient>
      </defs>

      {/* twigs, behind the limb */}
      <g fill="none" stroke="#54321a" strokeLinecap="round">
        <path d="M458 80C472 70 480 66 496 60" strokeWidth="9" />
        <path d="M520 88C536 112 546 128 566 138S586 146 592 152" strokeWidth="8" />
        <path d="M214 108C204 112 198 112 188 113" strokeWidth="6" />
      </g>

      <path
        d="M0 76C150 94 300 56 468 66C590 72 700 52 800 55.5C880 58 944 66 1002 54Q1016 54 1008 64C956 84 882 84 804 84C694 86 594 96 468 98C310 96 158 134 0 132Z"
        fill="url(#im-bark)"
      />
      <path d="M0 80C150 97 300 60 468 69C590 75 700 55 800 58.5C880 61 944 69 1000 57" fill="none" stroke="#d3a06a" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      <g fill="none" stroke="#2a170a" strokeWidth="2" strokeLinecap="round" opacity="0.55">
        <path d="M30 108C90 114 130 108 176 98" />
        <path d="M96 124C130 122 160 114 190 106" />
        <path d="M290 84C340 74 380 78 420 80" />
        <path d="M360 94C400 88 440 90 486 86" />
        <path d="M610 86C650 84 690 74 736 74" />
        <path d="M850 76C890 76 930 74 962 68" />
      </g>
      <ellipse cx="344" cy="86" rx="13" ry="6" fill="#3a2210" />
      <ellipse cx="344" cy="85" rx="6" ry="2.5" fill="#8a5c35" />
      {/* moss */}
      <path d="M96 92q14-9 30-2q14-7 28 1q-12 6-26 4q-16 7-32-3Z M626 68q12-7 24-2q12-5 22 1q-10 6-20 4q-14 5-26-3Z" fill="#5d8f3d" opacity="0.85" />

      {LEAVES.map(([x, y, angle, scale, fill], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
          <g className="im-leaf" style={{ animationDelay: `${i * -0.9}s` }}>
            <path d={LEAF} fill={fill} />
            <path d="M4 0C40-3 70-3 104 0" fill="none" stroke="#a6dc9a" strokeWidth="1.6" opacity="0.55" />
          </g>
        </g>
      ))}

      {BLOSSOMS.map(([x, y, scale], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx="0" cy="-9" rx="6.5" ry="9" fill="#ffb347" transform={`rotate(${angle})`} />
          ))}
          <circle r="4.5" fill="#b84209" />
        </g>
      ))}
    </svg>
  );
}
