import { clamp, hexToRgb, lshToRgb, luminance, rgbToHex } from "./colorHelpers";
import {
  AIPlan,
  SVGNode,
  PaletteColorLSH,
  NodeRecolorResult,
  RecolorResult,
} from "./types";
import { JSDOM } from "jsdom";

// /** Convert LSH to RGB (0-255) */
// function lshToRgb({ l, s, h }: PaletteColorLSH): [number, number, number] {
//   const c = s;
//   const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
//   const m = l - c / 2;
//   let r = 0,
//     g = 0,
//     b = 0;
//   if (h < 60) [r, g, b] = [c, x, 0];
//   else if (h < 120) [r, g, b] = [x, c, 0];
//   else if (h < 180) [r, g, b] = [0, c, x];
//   else if (h < 240) [r, g, b] = [0, x, c];
//   else if (h < 300) [r, g, b] = [x, 0, c];
//   else [r, g, b] = [c, 0, x];
//   return [
//     Math.round((r + m) * 255),
//     Math.round((g + m) * 255),
//     Math.round((b + m) * 255),
//   ];
// }

// /** Convert RGB array to hex string */
// function rgbToHex([r, g, b]: [number, number, number]): string {
//   const clampByte = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
//   const toHex = (v: number) => clampByte(v).toString(16).padStart(2, "0");
//   return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
// }

// /** Compute relative luminance of RGB (0-255) */
// function luminance([r, g, b]: [number, number, number]): number {
//   const f = (c: number) => {
//     const cs = c / 255;
//     return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
//   };
//   return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
// }

/** Adjust L for minimum contrast with background */
function adjustLForContrast(
  color: PaletteColorLSH,
  bgLum: number,
  minContrast = 4.5
): PaletteColorLSH {
  let rgb = lshToRgb(color);
  let lum = luminance(rgb);
  let contrast = (Math.max(lum, bgLum) + 0.05) / (Math.min(lum, bgLum) + 0.05);
  const newColor = { ...color };
  const step = 0.02;

  // Simple iterative adjustment
  while (contrast < minContrast && newColor.l <= 1) {
    newColor.l += step;
    rgb = lshToRgb(newColor);
    lum = luminance(rgb);
    contrast = (Math.max(lum, bgLum) + 0.05) / (Math.min(lum, bgLum) + 0.05);
  }
  return newColor;
}

// export async function performRecolor(plan: AIPlan): Promise<string> {
//   const dom = new JSDOM(plan.svg);
//   const doc = dom.window.document;

//   // Background luminance (take first rect or default white)
//   const bgRect = doc.querySelector("rect[fill]");
//   const bgColor = bgRect?.getAttribute("fill") || "#ffffff";
//   const bgRgb = [
//     parseInt(bgColor.slice(1, 3), 16),
//     parseInt(bgColor.slice(3, 5), 16),
//     parseInt(bgColor.slice(5, 7), 16),
//   ] as [number, number, number];
//   const bgLum = luminance(bgRgb);

//   for (const nodePlan of plan.nodePlans) {
//     const nodes = doc.querySelectorAll(
//       nodePlan.selector
//     ) as NodeListOf<SVGNode>;
//     const paletteColor = plan.palette[nodePlan.paletteIndex];

//     nodes.forEach((n) => {
//       let colorToUse = { ...paletteColor };

//       // Apply AI L adjustment
//       if (nodePlan.lAdjust !== undefined)
//         colorToUse.l = clamp(nodePlan.lAdjust, 0, 1);
//       colorToUse.s = clamp(colorToUse.s, 0, 1);
//       colorToUse.h = ((colorToUse.h % 360) + 360) % 360; // wrap 0-360
//       // Optionally enforce WCAG
//       if (plan.enforceWCAG) colorToUse = adjustLForContrast(colorToUse, bgLum);

//       const hex = rgbToHex(lshToRgb(colorToUse));
//       if (n.hasAttribute("fill")) n.setAttribute("fill", hex);
//       if (n.hasAttribute("stroke")) n.setAttribute("stroke", hex);
//     });
//   }

//   return dom.serialize();
// }
export async function performRecolor(plan: AIPlan): Promise<RecolorResult> {
  const dom = new JSDOM(plan.svg);
  const doc = dom.window.document;

  const nodeResults: NodeRecolorResult[] = [];

  // Example: determine background luminance for WCAG
  const bgRect = doc.querySelector("rect[fill]");
  const bgColor = bgRect?.getAttribute("fill") || "#ffffff";
  const bgLum = luminance(hexToRgb(bgColor));

  for (const nodePlan of plan.nodePlans) {
    const nodes = doc.querySelectorAll(
      nodePlan.selector
    ) as NodeListOf<SVGNode>;
    const paletteColor = plan.palette[nodePlan.paletteIndex];

    nodes.forEach((n) => {
      const originalColor = n.getAttribute("fill") || "#000000";
      let colorToUse = { ...paletteColor };

      // Apply AI L adjustment
      if (nodePlan.lAdjust !== undefined)
        colorToUse.l = clamp(nodePlan.lAdjust, 0, 1);
      colorToUse.s = clamp(colorToUse.s, 0, 1);
      colorToUse.h = ((colorToUse.h % 360) + 360) % 360; // wrap 0-360

      let wcagAdjusted = false;
      let reason = "";

      if (plan.enforceWCAG) {
        const adjusted = adjustLForContrast(colorToUse, bgLum);
        if (adjusted.l !== colorToUse.l) {
          wcagAdjusted = true;
          reason = `Adjusted L from ${colorToUse.l.toFixed(
            2
          )} to ${adjusted.l.toFixed(2)} to meet WCAG contrast`;
          colorToUse = adjusted;
        }
      }

      const appliedColor = rgbToHex(lshToRgb(colorToUse));

      if (n.hasAttribute("fill")) n.setAttribute("fill", appliedColor);
      if (n.hasAttribute("stroke")) n.setAttribute("stroke", appliedColor);

      nodeResults.push({
        selector: nodePlan.selector,
        originalColor,
        appliedColor,
        paletteIndex: nodePlan.paletteIndex,
        lOriginal: paletteColor.l,
        lAdjusted: colorToUse.l,
        wcagAdjusted,
        reason,
      });
    });
  }

  return {
    svg: dom.serialize(),
    plan,
    nodeResults,
  };
}
