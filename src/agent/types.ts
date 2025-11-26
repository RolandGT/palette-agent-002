export type PaletteColorLSH = {
  l: number;
  s: number;
  h: number;
};

export type Palette = PaletteColorLSH[];

export type SVGNode = SVGElement;

export interface InputType {
  svg: string;
  palette: PaletteColorLSH[];
  enforceWCAG?: boolean;
}

export interface InputPlanType extends InputType {
  action: "recolor";
}

export type NodeRecolorPlan = {
  selector: string; // CSS selector for node
  paletteIndex: number; // which color from palette
  lAdjust?: number; // optional L adjustment for WCAG
};

export interface AIPlan {
  action: "recolor";
  svg: string;
  palette: PaletteColorLSH[];
  nodePlans: NodeRecolorPlan[];
  enforceWCAG?: boolean;
}

export type NodeRecolorResult = {
  selector: string;
  originalColor: string;
  appliedColor: string;
  paletteIndex: number;
  lOriginal?: number;
  lAdjusted?: number;
  wcagAdjusted: boolean;
  reason?: string; // explanation
};

export interface RecolorResult {
  svg: string;
  plan: AIPlan;
  nodeResults: NodeRecolorResult[];
}
