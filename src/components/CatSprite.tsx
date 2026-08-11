export default function CatSprite({ size = 88 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="cat-sprite">
      {/* tail (animated) */}
      <path className="cat-tail" d="M78 74 C96 72 96 52 84 50 C92 58 84 66 74 66"
        fill="none" stroke="#c98b5e" strokeWidth="9" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="48" cy="72" rx="30" ry="22" fill="#d99b6a" />
      <ellipse cx="48" cy="78" rx="24" ry="14" fill="#f0c9a0" opacity="0.7" />
      {/* stripes */}
      <path d="M38 54 q4 8 0 16" stroke="#c1824f" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M50 52 q4 9 0 18" stroke="#c1824f" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M62 54 q4 8 0 16" stroke="#c1824f" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* head */}
      <circle cx="40" cy="46" r="20" fill="#d99b6a" />
      {/* ears */}
      <path d="M24 36 L22 20 L38 30 Z" fill="#d99b6a" />
      <path d="M56 36 L58 20 L42 30 Z" fill="#d99b6a" />
      <path d="M27 33 L26 24 L34 30 Z" fill="#e7b4ad" />
      <path d="M53 33 L54 24 L46 30 Z" fill="#e7b4ad" />
      {/* face */}
      <g className="cat-eyes">
        <path d="M31 45 q3 3 6 0" stroke="#4a382b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M43 45 q3 3 6 0" stroke="#4a382b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      <path d="M38 50 l2 2 l2 -2" stroke="#a5674f" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="50" r="2.6" fill="#e79a92" opacity="0.5" />
      <circle cx="46" cy="50" r="2.6" fill="#e79a92" opacity="0.5" />
      {/* whiskers */}
      <g stroke="#b98f63" strokeWidth="1.2" opacity="0.7" strokeLinecap="round">
        <line x1="22" y1="49" x2="12" y2="47" />
        <line x1="22" y1="52" x2="12" y2="53" />
        <line x1="58" y1="49" x2="68" y2="47" />
        <line x1="58" y1="52" x2="68" y2="53" />
      </g>
      {/* paws */}
      <ellipse cx="34" cy="90" rx="7" ry="5" fill="#f0c9a0" />
      <ellipse cx="52" cy="90" rx="7" ry="5" fill="#f0c9a0" />
    </svg>
  );
}
