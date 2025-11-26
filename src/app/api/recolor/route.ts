// src/app/api/recolor/route.ts
import { recolorAgent } from "@/agent";

export async function POST(req: Request) {
  const body = await req.json();
  try {
    const result = await recolorAgent({
      svg: body.svg,
      palette: body.palette, // array of LSH colors
      enforceWCAG: body.enforceWCAG ?? false,
    });

    // const result = await recolorAgent({
    //   svg: "<svg>...</svg>",
    //   palette: [
    //     { l: 0.5, s: 0.7, h: 210 },
    //     { l: 0.65, s: 0.3, h: 40 },
    //     { l: 0.22, s: 0.9, h: 320 },
    //   ],
    //   enforceWCAG: true,
    // });

    // ✅ Return JSON with proper Content-Type
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const errorMessage =
      err instanceof Error ? err.message : "An unknown error occurred";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
