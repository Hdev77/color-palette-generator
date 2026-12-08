import { describe, it, expect } from "vitest";
import {
  generateRandomColor,
  generatePaletteColors,
  isValidHex,
  normalizeHex,
  hexToRgb,
  rgbToHex,
  hexToHsl,
  hslToHex,
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getMonochromaticColors,
  isValidRGB,
  isValidHSL,
  isValidColor,
  isValidPalette,
  isValidGenerationMode,
  getColorShades,
  getColorTints,
} from "./palette.utils";

describe("generateRandomColor", () => {
  it("should generate a valid HEX color", () => {
    const color = generateRandomColor();

    expect(isValidHex(color)).toBe(true);
  });

  it("should generate a six-digit HEX color", () => {
    const color = generateRandomColor();

    expect(color).toMatch(/^#[A-Fa-f0-9]{6}$/);
  });
});

describe("isValidHex", () => {
  it("should accept valid HEX colors", () => {
    expect(isValidHex("#FFFFFF")).toBe(true);
    expect(isValidHex("#000000")).toBe(true);
    expect(isValidHex("#FFF")).toBe(true);
    expect(isValidHex("FF0000")).toBe(true);
  });

  it("should reject invalid HEX colors", () => {
    expect(isValidHex("#GGGGGG")).toBe(false);
    expect(isValidHex("#12345")).toBe(false);
    expect(isValidHex("")).toBe(false);
    expect(isValidHex("#")).toBe(false);
  });
});

describe("normalizeHex", () => {
  it("should add # to HEX colors", () => {
    expect(normalizeHex("FFFFFF")).toBe("#FFFFFF");
  });

  it("should convert three-digit HEX to six-digit HEX", () => {
    expect(normalizeHex("#FFF")).toBe("#FFFFFF");
  });

  it("should trim whitespace", () => {
    expect(normalizeHex("  #FFFFFF  ")).toBe("#FFFFFF");
  });
});

describe("hexToRgb", () => {
  it("should convert HEX to RGB", () => {
    expect(hexToRgb("#FF0000")).toEqual({
      r: 255,
      g: 0,
      b: 0,
    });
  });

  it("should support three-digit HEX colors", () => {
    expect(hexToRgb("#FFF")).toEqual({
      r: 255,
      g: 255,
      b: 255,
    });
  });

  it("should convert black correctly", () => {
    expect(hexToRgb("#000000")).toEqual({
      r: 0,
      g: 0,
      b: 0,
    });
  });
});

describe("rgbToHex", () => {
  it("should convert RGB to HEX", () => {
    expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe("#FF0000");
  });

  it("should convert black correctly", () => {
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe("#000000");
  });

  it("should convert white correctly", () => {
    expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe("#FFFFFF");
  });
});

describe("hexToHsl", () => {
  it("should convert red to HSL", () => {
    expect(hexToHsl("#FF0000")).toEqual({
      h: 0,
      s: 100,
      l: 50,
    });
  });

  it("should convert white to HSL", () => {
    expect(hexToHsl("#FFFFFF")).toEqual({
      h: 0,
      s: 0,
      l: 100,
    });
  });

  it("should convert black to HSL", () => {
    expect(hexToHsl("#000000")).toEqual({
      h: 0,
      s: 0,
      l: 0,
    });
  });
});

describe("hslToHex", () => {
  it("should convert HSL to HEX", () => {
    expect(hslToHex({ h: 0, s: 100, l: 50 })).toBe("#FF0000");
  });

  it("should convert white correctly", () => {
    expect(hslToHex({ h: 0, s: 0, l: 100 })).toBe("#FFFFFF");
  });

  it("should convert black correctly", () => {
    expect(hslToHex({ h: 0, s: 0, l: 0 })).toBe("#000000");
  });
});

describe("getComplementaryColor", () => {
  it("should return the complementary color", () => {
    expect(getComplementaryColor("#FF0000")).toBe("#00FFFF");
  });
});

describe("getAnalogousColors", () => {
  it("should return two analogous colors", () => {
    const colors = getAnalogousColors("#FF0000");

    expect(colors).toHaveLength(2);
  });

  it("should return valid HEX colors", () => {
    const colors = getAnalogousColors("#FF0000");

    colors.forEach((color) => {
      expect(isValidHex(color)).toBe(true);
    });
  });
});

describe("getTriadicColors", () => {
  it("should return three colors", () => {
    const colors = getTriadicColors("#FF0000");

    expect(colors).toHaveLength(3);
  });

  it("should return valid HEX colors", () => {
    const colors = getTriadicColors("#FF0000");

    colors.forEach((color) => {
      expect(isValidHex(color)).toBe(true);
    });
  });
});

describe("getMonochromaticColors", () => {
  it("should return five colors", () => {
    const colors = getMonochromaticColors("#FF0000");

    expect(colors).toHaveLength(5);
  });

  it("should return valid HEX colors", () => {
    const colors = getMonochromaticColors("#FF0000");

    colors.forEach((color) => {
      expect(isValidHex(color)).toBe(true);
    });
  });
});

describe("getColorShades", () => {
  it("should return five darker colors by default", () => {
    const colors = getColorShades("#3366CC");

    expect(colors).toHaveLength(5);
  });

  it("should return the requested number of shades", () => {
    const colors = getColorShades("#3366CC", 8);

    expect(colors).toHaveLength(8);
  });

  it("should return valid HEX colors", () => {
    const colors = getColorShades("#3366CC");

    colors.forEach((color) => {
      expect(isValidHex(color)).toBe(true);
    });
  });

  it("should generate progressively darker colors", () => {
    const colors = getColorShades("#3366CC");

    const lightnessValues = colors.map((color) => hexToHsl(color).l);

    expect(lightnessValues).toEqual([...lightnessValues].sort((a, b) => b - a));
  });

  it("should end with black", () => {
    const colors = getColorShades("#3366CC");

    expect(colors.at(-1)).toBe("#000000");
  });

  it("should reject invalid step counts", () => {
    expect(() => getColorShades("#3366CC", 0)).toThrow();
    expect(() => getColorShades("#3366CC", -1)).toThrow();
    expect(() => getColorShades("#3366CC", 2.5)).toThrow();
  });
});

describe("getColorTints", () => {
  it("should return five lighter colors by default", () => {
    const colors = getColorTints("#3366CC");

    expect(colors).toHaveLength(5);
  });

  it("should return the requested number of tints", () => {
    const colors = getColorTints("#3366CC", 8);

    expect(colors).toHaveLength(8);
  });

  it("should return valid HEX colors", () => {
    const colors = getColorTints("#3366CC");

    colors.forEach((color) => {
      expect(isValidHex(color)).toBe(true);
    });
  });

  it("should generate progressively lighter colors", () => {
    const colors = getColorTints("#3366CC");

    const lightnessValues = colors.map((color) => hexToHsl(color).l);

    expect(lightnessValues).toEqual([...lightnessValues].sort((a, b) => a - b));
  });

  it("should end with white", () => {
    const colors = getColorTints("#3366CC");

    expect(colors.at(-1)).toBe("#FFFFFF");
  });

  it("should reject invalid step counts", () => {
    expect(() => getColorTints("#3366CC", 0)).toThrow();
    expect(() => getColorTints("#3366CC", -1)).toThrow();
    expect(() => getColorTints("#3366CC", 2.5)).toThrow();
  });
});

describe("generatePaletteColors", () => {
  const baseColor = "#FF0000";

  const modes = [
    "random",
    "monochromatic",
    "complementary",
    "analogous",
    "triadic",
  ] as const;

  it.each(modes)(
    "should generate five valid HEX colors for %s mode",
    (mode) => {
      const colors = generatePaletteColors(baseColor, mode);

      expect(colors).toHaveLength(5);

      colors.forEach((color) => {
        expect(isValidHex(color)).toBe(true);
      });
    },
  );

  describe("monochromatic mode", () => {
    it("should generate colors from the same hue family", () => {
      const colors = generatePaletteColors("#3366CC", "monochromatic");

      const hues = colors.map((color) => hexToHsl(color).h);

      hues.forEach((hue) => {
        expect(Math.abs(hue - hues[0])).toBeLessThan(2);
      });
    });

    it("should return colors from darkest to lightest", () => {
      const colors = generatePaletteColors("#3366CC", "monochromatic");

      const lightnessValues = colors.map((color) => hexToHsl(color).l);

      expect(lightnessValues).toEqual(
        [...lightnessValues].sort((a, b) => a - b),
      );
    });
  });

  describe("complementary mode", () => {
    it("should keep the base color in the second position", () => {
      const colors = generatePaletteColors(baseColor, "complementary");

      expect(colors[1]).toBe(baseColor);
    });

    it("should generate complementary hues", () => {
      const colors = generatePaletteColors(baseColor, "complementary");

      const baseHue = hexToHsl(colors[1]).h;
      const complementaryHue = hexToHsl(colors[2]).h;

      expect((complementaryHue - baseHue + 360) % 360).toBeCloseTo(180, 0);
    });
  });

  describe("analogous mode", () => {
    it("should keep the base color in the middle position", () => {
      const colors = generatePaletteColors(baseColor, "analogous");

      expect(colors[2]).toBe(baseColor);
    });

    it("should generate hues in ascending order around the base hue", () => {
      const colors = generatePaletteColors(baseColor, "analogous");

      const baseHue = hexToHsl(baseColor).h;

      const offsets = colors.map((color) => {
        const hue = hexToHsl(color).h;

        return ((hue - baseHue + 540) % 360) - 180;
      });

      expect(offsets[0]).toBeLessThan(offsets[1]);
      expect(offsets[1]).toBeLessThan(0);
      expect(offsets[3]).toBeGreaterThan(0);
      expect(offsets[3]).toBeLessThan(offsets[4]);
    });
  });

  describe("triadic mode", () => {
    it("should keep the base color in the first position", () => {
      const colors = generatePaletteColors(baseColor, "triadic");

      expect(colors[0]).toBe(baseColor);
    });

    it("should generate three hues with approximately 120-degree intervals", () => {
      const colors = generatePaletteColors(baseColor, "triadic");

      const hues = colors.slice(0, 3).map((color) => hexToHsl(color).h);

      expect(hues[0]).toBeCloseTo(0, 0);
      expect(hues[1]).toBeCloseTo(120, 0);
      expect(hues[2]).toBeCloseTo(240, 0);
    });
  });

  it("should preserve the base color in harmony modes", () => {
    const harmonyModes = [
      "monochromatic",
      "complementary",
      "analogous",
      "triadic",
    ] as const;

    harmonyModes.forEach((mode) => {
      const colors = generatePaletteColors(baseColor, mode);

      expect(colors).toContain(baseColor);
    });
  });
});

describe("isValidRGB", () => {
  it("should accept valid RGB objects", () => {
    expect(isValidRGB({ r: 0, g: 100, b: 255 })).toBe(true);
  });

  it("should reject invalid RGB objects", () => {
    expect(isValidRGB({ r: -1, g: 100, b: 255 })).toBe(false);
    expect(isValidRGB({ r: 0, g: 256, b: 255 })).toBe(false);
    expect(isValidRGB({ r: "100", g: 100, b: 100 })).toBe(false);
    expect(isValidRGB(null)).toBe(false);
  });
});

describe("isValidHSL", () => {
  it("should accept valid HSL objects", () => {
    expect(isValidHSL({ h: 180, s: 50, l: 50 })).toBe(true);
  });

  it("should reject invalid HSL objects", () => {
    expect(isValidHSL({ h: 360, s: 50, l: 50 })).toBe(false);
    expect(isValidHSL({ h: 180, s: 101, l: 50 })).toBe(false);
    expect(isValidHSL({ h: 180, s: 50, l: -1 })).toBe(false);
    expect(isValidHSL(null)).toBe(false);
  });
});

describe("isValidColor", () => {
  const validColor = {
    id: "color-1",
    hex: "#FF0000",
    isLocked: false,
  };

  it("should accept a valid color object", () => {
    expect(isValidColor(validColor)).toBe(true);
  });

  it("should reject invalid color objects", () => {
    expect(isValidColor({ ...validColor, hex: "invalid" })).toBe(false);
    expect(isValidColor({ ...validColor, id: "" })).toBe(false);
    expect(isValidColor({ ...validColor, isLocked: "false" })).toBe(false);
    expect(isValidColor(null)).toBe(false);
  });
});

describe("isValidPalette", () => {
  const validPalette = {
    id: "palette-1",
    colors: [
      { id: "1", hex: "#FF0000", isLocked: false },
      { id: "2", hex: "#00FF00", isLocked: false },
      { id: "3", hex: "#0000FF", isLocked: false },
      { id: "4", hex: "#FFFF00", isLocked: false },
      { id: "5", hex: "#FFFFFF", isLocked: false },
    ],
    createdAt: Date.now(),
  };

  it("should accept a valid palette", () => {
    expect(isValidPalette(validPalette)).toBe(true);
  });

  it("should reject palettes with fewer than five colors", () => {
    expect(
      isValidPalette({
        ...validPalette,
        colors: validPalette.colors.slice(0, 4),
      }),
    ).toBe(false);
  });

  it("should reject palettes with invalid colors", () => {
    expect(
      isValidPalette({
        ...validPalette,
        colors: [
          ...validPalette.colors.slice(0, 4),
          { id: "5", hex: "invalid", isLocked: false },
        ],
      }),
    ).toBe(false);
  });

  it("should reject invalid palette objects", () => {
    expect(isValidPalette(null)).toBe(false);
    expect(isValidPalette({ ...validPalette, id: "" })).toBe(false);
  });
});

describe("isValidGenerationMode", () => {
  it("should accept supported generation modes", () => {
    expect(isValidGenerationMode("random")).toBe(true);
    expect(isValidGenerationMode("monochromatic")).toBe(true);
    expect(isValidGenerationMode("complementary")).toBe(true);
    expect(isValidGenerationMode("analogous")).toBe(true);
    expect(isValidGenerationMode("triadic")).toBe(true);
  });

  it("should reject unsupported generation modes", () => {
    expect(isValidGenerationMode("invalid")).toBe(false);
    expect(isValidGenerationMode("random-color")).toBe(false);
    expect(isValidGenerationMode("")).toBe(false);
    expect(isValidGenerationMode(null)).toBe(false);
  });
});
