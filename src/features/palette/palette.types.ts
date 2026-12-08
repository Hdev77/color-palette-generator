export interface Color {
  id: string;
  hex: string;
  isLocked: boolean;
}

export interface Palette {
  id: string;
  name?: string;
  colors: Color[];
  createdAt: number;
}

export type PaletteGenerationMode =
  | "random"
  | "monochromatic"
  | "complementary"
  | "analogous"
  | "triadic";

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}
