// Convert hex string (#rrggbb) to RGB object
export function hexToRgb(hex: string) {
  const cleanHex = hex.replace("#", "");
  const bigint = parseInt(cleanHex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return { r, g, b };
}

export function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}
export function rgbToHex({
  r,
  g,
  b,
}: {
  r: number;
  g: number;
  b: number;
}): string {
  const clampByte = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// // Convert RGB object to hex string
// export function rgbToHex({ r, g, b }: { r: number; g: number; b: number }) {
//   return (
//     "#" +
//     ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b))
//       .toString(16)
//       .slice(1)
//   );
// }

// Example LSH -> RGB conversion (replace with your exact logic)
export function lshToRgb({ l, s, h }: { l: number; s: number; h: number }) {
  // placeholder logic
  // convert LSH to sRGB
  return { r: l * 255, g: s * 255, b: (h / 360) * 255 };
}

// Compute relative luminance for WCAG
export function luminance({ r, g, b }: { r: number; g: number; b: number }) {
  const a = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

// Adjust L to meet WCAG contrast (simplified)
export function adjustLForContrast(
  color: { l: number; s: number; h: number },
  bgLum: number
) {
  let newL = color.l;
  const rgb = lshToRgb(color);
  const lum = luminance(rgb);
  const contrast = (lum + 0.05) / (bgLum + 0.05);
  if (contrast < 4.5) {
    // simple adjustment: increase L
    newL = Math.min(1, color.l + 0.3);
  }
  return { ...color, l: newL };
}
