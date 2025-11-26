const svttest1 = `<!-- save as example.svg or embed as a string -->
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240" role="img" aria-label="Sample palette test">
  <!-- background -->
  <rect x="0" y="0" width="400" height="240" fill="#f3f4f6" />

  <!-- main badge -->
  <g id="badge" transform="translate(40,20)">
    <!-- outer ring -->
    <circle cx="120" cy="80" r="72" fill="#1f2937" stroke="#111827" stroke-width="4"/>
    <!-- inner circle -->
    <circle cx="120" cy="80" r="52" fill="#3b82f6" />
    <!-- highlight segment -->
    <path d="M120 28 A52 52 0 0 1 172 80 L144 80 A24 24 0 0 0 120 56 Z" fill="#60a5fa" />
  </g>

  <!-- accent shapes -->
  <g id="accents" transform="translate(260,40)">
    <rect x="0" y="0" width="96" height="56" rx="8" fill="#10b981" />
    <rect x="8" y="8" width="80" height="40" rx="6" fill="#065f46" opacity="0.12"/>
    <polygon points="48,68 24,120 72,120" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
  </g>

  <!-- icon stroke -->
  <g transform="translate(36,160)">
    <path d="M8 16 L32 40 L56 8" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- label -->
  <text x="200" y="210" font-family="system-ui, Arial, sans-serif" font-size="14" text-anchor="middle" fill="#374151">
    Palette Test SVG
  </text>
</svg>
`;
