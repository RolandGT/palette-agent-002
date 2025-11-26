import { InputType, AIPlan } from "./types";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function planRecolor(input: InputType): Promise<AIPlan> {
  // Prompt instructs LLM to generate a JSON plan
  const prompt = `
You are an SVG recolor planner.
- Input SVG: ${input.svg}
- Palette: ${JSON.stringify(input.palette)}
- Instructions: recolor each node with a palette color, optionally adjust L for WCAG AA contrast.

Return ONLY valid JSON, do NOT wrap it in markdown code blocks, of the form:
{
  "action": "recolor",
  "svg": "...original svg...",
  "palette": [...],
  "nodePlans": [
    {"selector": "...", "paletteIndex": 0, "lAdjust": 0.5},
    ...
  ],
  "enforceWCAG": true/false
}
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
  });

  const text = completion.choices[0].message?.content || "{}";

  // Parse AI response safely
  const plan: AIPlan = parseJSONFromAI(text);
  return plan;
}

// Utility to strip code fences and parse JSON safely
function parseJSONFromAI(responseText: string): AIPlan {
  // Remove ```json or ``` if the model added them
  const cleaned = responseText
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  try {
    console.log("Parsed AI plan:", cleaned);
    return JSON.parse(cleaned);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err) {
    console.error("Failed to parse AI JSON:", cleaned);
    // fallback empty plan
    return {
      action: "recolor",
      svg: "",
      palette: [],
      nodePlans: [],
      enforceWCAG: false,
    };
  }
}
