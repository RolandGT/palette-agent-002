import { planRecolor } from "./planner";
import { performRecolor } from "./tools";
import { InputType, RecolorResult } from "./types";

export async function recolorAgent(input: InputType): Promise<RecolorResult> {
  // Step 1: AI generates plan
  const plan = await planRecolor(input);
  // Step 2: Local execution applies colors & WCAG
  const result = await performRecolor(plan);
  return result;
}
