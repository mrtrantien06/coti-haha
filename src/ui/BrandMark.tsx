/**
 * Coti Haha seal: a 26px cinnabar lacquer stamp (rx 4) with a double-line
 * inner frame and a geometric 字 cut in paper white. The seal keeps its
 * cinnabar in both themes, the way a printed chop does on any paper.
 */
export function BrandMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <rect width="28" height="28" rx="4" fill="#C63626" />
      <rect
        x="2.5"
        y="2.5"
        width="23"
        height="23"
        rx="2"
        fill="none"
        stroke="#FAF8F5"
        strokeWidth="1.1"
      />
      <rect
        x="4.6"
        y="4.6"
        width="18.8"
        height="18.8"
        rx="1"
        fill="none"
        stroke="#FAF8F5"
        strokeOpacity="0.55"
        strokeWidth="0.6"
      />
      <g
        fill="none"
        stroke="#FAF8F5"
        strokeWidth="1.7"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {/* 宀 roof: dot, then the hooded crossbar */}
        <path d="M14 6.9v1.9" />
        <path d="M8.3 11.6V9.4h11.4v2.2" />
        {/* 子 child: top bar with hook, the crossbar, and the descending stroke */}
        <path d="M10.6 13.1h6.6l-2.6 2.2" />
        <path d="M8.6 17.1h10.8" />
        <path d="M14.4 15.3v5.3l-1.9-0.9" />
      </g>
    </svg>
  );
}
