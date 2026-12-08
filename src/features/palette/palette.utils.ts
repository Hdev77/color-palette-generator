import type {
  RGB,
  HSL,
  Color,
  Palette,
  PaletteGenerationMode,
} from "./palette.types";

export const generateRandomColor = (): string => {
  const value = Math.floor(Math.random() * 0xffffff);

  return `#${value.toString(16).padStart(6, "0").toUpperCase()}`;
};

export const isValidHex = (hex: string): boolean => {
  return /^#?([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/.test(hex);
};

export const normalizeHex = (hex: string): string => {
  const value = hex.trim().replace(/^#/, "");

  if (!isValidHex(value)) {
    throw new Error("Invalid HEX color");
  }

  const normalized =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;

  return `#${normalized.toUpperCase()}`;
};

export const hexToRgb = (hex: string): RGB => {
  const normalized = normalizeHex(hex);

  const value = normalized.slice(1);

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
};

export const rgbToHex = ({ r, g, b }: RGB): string => {
  const channels = [r, g, b];

  if (
    channels.some(
      (channel) => !Number.isInteger(channel) || channel < 0 || channel > 255,
    )
  ) {
    throw new Error("Invalid RGB values");
  }

  return `#${channels
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
};

export const hexToHsl = (hex: string): HSL => {
  const { r, g, b } = hexToRgb(hex);

  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;

  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);

  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));

    switch (max) {
      case red:
        h = 60 * (((green - blue) / delta) % 6);
        break;

      case green:
        h = 60 * ((blue - red) / delta + 2);
        break;

      case blue:
        h = 60 * ((red - green) / delta + 4);
        break;
    }
  }

  return {
    h: (h + 360) % 360,
    s: s * 100,
    l: l * 100,
  };
};

export const hslToHex = ({ h, s, l }: HSL): string => {
  if (
    !Number.isFinite(h) ||
    !Number.isFinite(s) ||
    !Number.isFinite(l) ||
    h < 0 ||
    h >= 360 ||
    s < 0 ||
    s > 100 ||
    l < 0 ||
    l > 100
  ) {
    console.log("Invalid HSL candidate:", { h, s, l });
    throw new Error("Invalid HSL values");
  }

  const hue = ((h % 360) + 360) % 360;
  const saturation = s / 100;
  const lightness = l / 100;

  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;

  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));

  const m = lightness - chroma / 2;

  let rgb: [number, number, number];

  if (hue < 60) rgb = [chroma, x, 0];
  else if (hue < 120) rgb = [x, chroma, 0];
  else if (hue < 180) rgb = [0, chroma, x];
  else if (hue < 240) rgb = [0, x, chroma];
  else if (hue < 300) rgb = [x, 0, chroma];
  else rgb = [chroma, 0, x];

  return rgbToHex({
    r: Math.round((rgb[0] + m) * 255),
    g: Math.round((rgb[1] + m) * 255),
    b: Math.round((rgb[2] + m) * 255),
  });
};

export const getComplementaryColor = (hex: string): string => {
  const hsl = hexToHsl(hex);

  return hslToHex({
    ...hsl,
    h: (hsl.h + 180) % 360,
  });
};

export const getAnalogousColors = (hex: string): string[] => {
  const hsl = hexToHsl(hex);

  return [-30, 30].map((offset) =>
    hslToHex({
      ...hsl,
      h: (hsl.h + offset + 360) % 360,
    }),
  );
};

export const getTriadicColors = (hex: string): string[] => {
  const hsl = hexToHsl(hex);

  return [0, 120, 240].map((offset) =>
    hslToHex({
      ...hsl,
      h: (hsl.h + offset) % 360,
    }),
  );
};

export const getMonochromaticColors = (hex: string): string[] => {
  const hsl = hexToHsl(hex);

  const lightnessValues = [20, 35, 50, 65, 80];

  return lightnessValues.map((lightness) =>
    hslToHex({
      ...hsl,
      l: lightness,
    }),
  );
};

const validateColorSteps = (steps: number): void => {
  if (!Number.isInteger(steps) || steps < 1) {
    throw new Error("Steps must be a positive integer");
  }
};

export const getColorShades = (hex: string, steps = 5): string[] => {
  validateColorSteps(steps);

  const hsl = hexToHsl(hex);

  return Array.from({ length: steps }, (_, index) => {
    const factor = (index + 1) / steps;

    return hslToHex({
      ...hsl,
      l: hsl.l * (1 - factor),
    });
  });
};

export const getColorTints = (hex: string, steps = 5): string[] => {
  validateColorSteps(steps);

  const hsl = hexToHsl(hex);

  return Array.from({ length: steps }, (_, index) => {
    const factor = (index + 1) / steps;

    return hslToHex({
      ...hsl,
      l: hsl.l + (100 - hsl.l) * factor,
    });
  });
};

export const generatePaletteColors = (
  baseHex: string,
  mode: PaletteGenerationMode,
): string[] => {
  const baseHsl = hexToHsl(baseHex);

  const randomBetween = (min: number, max: number): number =>
    Math.random() * (max - min) + min;

  const clamp = (value: number, min: number, max: number): number =>
    Math.min(max, Math.max(min, value));

  const createVariant = (
    hsl: HSL,
    hueOffset = 0,
    lightnessOffset = 0,
  ): string =>
    hslToHex({
      h: (hsl.h + hueOffset + 360) % 360,
      s: clamp(hsl.s + randomBetween(-10, 10), 0, 100),
      l: clamp(hsl.l + lightnessOffset, 5, 95),
    });

  switch (mode) {
    case "random":
      return Array.from({ length: 5 }, () => generateRandomColor());

    case "monochromatic": {
      const lightnessValues = [
        baseHsl.l,
        randomBetween(10, 90),
        randomBetween(10, 90),
        randomBetween(10, 90),
        randomBetween(10, 90),
      ].sort((a, b) => a - b);

      return lightnessValues.map((lightness) =>
        hslToHex({
          ...baseHsl,
          l: lightness,
        }),
      );
    }

    case "complementary": {
      const complementaryHsl: HSL = {
        ...baseHsl,
        h: (baseHsl.h + 180) % 360,
      };

      return [
        createVariant(baseHsl, 0, randomBetween(-25, -10)),
        baseHex,
        createVariant(complementaryHsl),
        createVariant(complementaryHsl, 0, randomBetween(10, 25)),
        createVariant(baseHsl, randomBetween(-8, 8), randomBetween(10, 25)),
      ];
    }

    case "analogous": {
      const offsets = [
        -randomBetween(35, 60),
        -randomBetween(12, 30),
        randomBetween(12, 30),
        randomBetween(35, 60),
      ];

      return [
        createVariant(baseHsl, offsets[0]),
        createVariant(baseHsl, offsets[1]),
        baseHex,
        createVariant(baseHsl, offsets[2]),
        createVariant(baseHsl, offsets[3]),
      ];
    }

    case "triadic": {
      const secondHsl: HSL = {
        ...baseHsl,
        h: (baseHsl.h + 120) % 360,
      };

      const thirdHsl: HSL = {
        ...baseHsl,
        h: (baseHsl.h + 240) % 360,
      };

      return [
        baseHex,
        createVariant(secondHsl, 0, randomBetween(-20, 20)),
        createVariant(thirdHsl, 0, randomBetween(-20, 20)),
        createVariant(secondHsl, randomBetween(-8, 8), randomBetween(10, 25)),
        createVariant(thirdHsl, randomBetween(-8, 8), randomBetween(-25, -10)),
      ];
    }
  }
};

export const isValidRGB = (value: unknown): value is RGB => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const rgb = value as Record<string, unknown>;

  return [rgb.r, rgb.g, rgb.b].every(
    (channel) =>
      typeof channel === "number" &&
      Number.isInteger(channel) &&
      channel >= 0 &&
      channel <= 255,
  );
};

export const isValidHSL = (value: unknown): value is HSL => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const hsl = value as Record<string, unknown>;

  return (
    typeof hsl.h === "number" &&
    Number.isFinite(hsl.h) &&
    hsl.h >= 0 &&
    hsl.h < 360 &&
    typeof hsl.s === "number" &&
    Number.isFinite(hsl.s) &&
    hsl.s >= 0 &&
    hsl.s <= 100 &&
    typeof hsl.l === "number" &&
    Number.isFinite(hsl.l) &&
    hsl.l >= 0 &&
    hsl.l <= 100
  );
};

export const isValidColor = (value: unknown): value is Color => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const color = value as Record<string, unknown>;

  return (
    typeof color.id === "string" &&
    color.id.trim().length > 0 &&
    typeof color.hex === "string" &&
    isValidHex(color.hex) &&
    typeof color.isLocked === "boolean"
  );
};

export const isValidPalette = (value: unknown): value is Palette => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const palette = value as Record<string, unknown>;

  return (
    typeof palette.id === "string" &&
    palette.id.trim().length > 0 &&
    (palette.name === undefined ||
      (typeof palette.name === "string" && palette.name.trim().length > 0)) &&
    Array.isArray(palette.colors) &&
    palette.colors.length === 5 &&
    palette.colors.every(isValidColor) &&
    typeof palette.createdAt === "number" &&
    Number.isFinite(palette.createdAt) &&
    palette.createdAt > 0
  );
};

export const isValidGenerationMode = (
  value: unknown,
): value is PaletteGenerationMode => {
  return (
    typeof value === "string" &&
    [
      "random",
      "monochromatic",
      "complementary",
      "analogous",
      "triadic",
    ].includes(value)
  );
};
