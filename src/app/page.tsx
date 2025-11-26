"use client";

import {
  NodeRecolorResult,
  PaletteColorLSH,
  RecolorResult,
} from "@/agent/types";
import { useState } from "react";

interface NodePlan {
  selector: string;
  paletteIndex: number;
  lAdjust: number;
}

export default function Home() {
  const [svgInput, setSvgInput] = useState<string>(defaultSvg);
  const [svgOutput, setSvgOutput] = useState<string>("");
  const [nodePlans, setNodePlans] = useState<NodeRecolorResult[]>([]);
  const [palette, setPalette] = useState<PaletteColorLSH[]>([
    { l: 0.5, s: 0.7, h: 210 },
    { l: 0.3, s: 0.9, h: 40 },
    { l: 0.8, s: 0.2, h: 320 },
    { l: 0.45, s: 0.2, h: 260 },
    { l: 0.5, s: 0.4, h: 120 },
    { l: 0.6, s: 0.9, h: 240 },
  ]);
  const [loading, setLoading] = useState<boolean>(false);

  async function handleRecolor() {
    setLoading(true);
    try {
      const res = await fetch("/api/recolor", {
        method: "POST",
        body: JSON.stringify({
          svg: svgInput,
          palette,
          enforceWCAG: false,
        }),
      });

      // const text = await res.text();
      // console.log("Recolor result:", text);
      // setSvgOutput(text);

      const result: RecolorResult = await res.json();
      setSvgOutput(result.svg);
      setNodePlans(result.nodeResults);
    } catch (err) {
      console.error(err);
      setSvgOutput("<p>Error occurred</p>");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: 24 }}>
      <div style={{ marginTop: 16 }}>
        <h4>Palette:</h4>
        <div style={{ display: "flex", gap: 8 }}>
          {palette.map((c, i) => {
            // Convert LSH to approximate HSL for display
            const h = c.h;
            const s = c.s * 100;
            const l = c.l * 100;
            return (
              <div
                key={i}
                title={`L: ${c.l.toFixed(2)}, S: ${c.s.toFixed(2)}, H: ${c.h}`}
                style={{
                  width: 30,
                  height: 30,
                  backgroundColor: `hsl(${h}, ${s}%, ${l}%)`,
                  border: "1px solid #333",
                  borderRadius: 4,
                }}
              />
            );
          })}
        </div>
      </div>

      <h1 style={{ marginBottom: 16 }}>SVG Recolor Preview</h1>

      {/* Input editor */}
      <textarea
        value={svgInput}
        onChange={(e) => setSvgInput(e.target.value)}
        style={{
          width: "100%",
          height: 200,
          fontFamily: "monospace",
          marginBottom: 16,
        }}
      />

      <button
        onClick={handleRecolor}
        style={{
          padding: "10px 20px",
          background: "#2563eb",
          color: "white",
          borderRadius: 8,
          cursor: "pointer",
          marginBottom: 24,
        }}
      >
        {loading ? "Recoloring..." : "Recolor SVG"}
      </button>
      {loading && (
        <div style={{ marginBottom: 16 }}>
          {/* Simple spinner */}
          <div className="spinner" />
        </div>
      )}
      <div style={{ display: "flex", gap: 20 }}>
        {/* Original SVG */}
        <div>
          <h3>Original</h3>
          <div
            dangerouslySetInnerHTML={{ __html: svgInput }}
            style={{
              width: 300,
              height: "auto",
              border: "1px solid #ddd",
              padding: 8,
              borderRadius: 8,
            }}
          />
        </div>

        {/* Recolored SVG */}
        <div>
          <h3>Recolored Result</h3>
          <div
            dangerouslySetInnerHTML={{
              __html: svgOutput || "<p>Run recolor...</p>",
            }}
            style={{
              width: 300,
              height: "auto",
              border: "1px solid #ddd",
              padding: 8,
              borderRadius: 8,
            }}
          />
        </div>
        {nodePlans.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h4>Node Plans:</h4>
            <ul>
              {nodePlans.map((p, i) => (
                <li key={i}>
                  Selector: {p.selector}, Palette Index: {p.paletteIndex}, L
                  Adjust: {p.lAdjusted?.toFixed(2)}
                  {p.wcagAdjusted && ` (WCAG adjusted: ${p.reason})`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {
        <div>
          <h3>WCAG Adjustments</h3>
          {nodePlans.map((n, i) => (
            <div key={i}>
              Selector: {n.selector}, Original: {n.originalColor}, Applied:{" "}
              {n.appliedColor} {n.wcagAdjusted && `(Adjusted: ${n.reason})`}
            </div>
          ))}
        </div>
      }
      {/* Add spinner CSS */}
      <style>
        {`
          .spinner {
            border: 4px solid rgba(0, 0, 0, 0.1);
            border-left-color: #2563eb;
            border-radius: 50%;
            width: 24px;
            height: 24px;
            animation: spin 1s linear infinite;
            display: inline-block;
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </main>
  );
}

const defaultSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120">
  <rect x="0" y="0" width="200" height="120" fill="#3b82f6"/>
  <circle cx="100" cy="60" r="40" fill="#10b981"/>
  <text x="100" y="65" font-size="16" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">
    Hello
  </text>
</svg>`;
