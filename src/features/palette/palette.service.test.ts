import { beforeEach, describe, it, expect } from "vitest";
import {
  getSavedPalettes,
  savePalette,
  renamePalette,
  deletePalette,
  clearSavedPalettes,
} from "./palette.service";
import type { Palette } from "./palette.types";

const STORAGE_KEY = "hdev-color-palette-generator";

const createPalette = (id: string): Palette => {
  const colorSets: Record<string, string[]> = {
    "palette-1": ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FFFFFF"],
    "palette-2": ["#FF00FF", "#00FFFF", "#800000", "#008000", "#000080"],
  };

  return {
    id,
    colors: colorSets[id].map((hex, index) => ({
      id: `${id}-${index + 1}`,
      hex,
      isLocked: false,
    })),
    createdAt: Date.now(),
  };
};

describe("palette.service", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("getSavedPalettes", () => {
    it("should return an empty array when storage is empty", () => {
      expect(getSavedPalettes()).toEqual([]);
    });

    it("should return saved palettes", () => {
      const palettes = [createPalette("palette-1")];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes));

      expect(getSavedPalettes()).toEqual(palettes);
    });

    it("should return an empty array when stored data is invalid JSON", () => {
      localStorage.setItem(STORAGE_KEY, "{invalid-json");

      expect(getSavedPalettes()).toEqual([]);
    });

    it("should return an empty array when stored data is not an array", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: "palette-1" }));

      expect(getSavedPalettes()).toEqual([]);
    });

    it("should filter out invalid palettes", () => {
      const palettes = [
        createPalette("palette-1"),
        { id: "invalid-palette", colors: [], createdAt: Date.now() },
      ];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes));

      expect(getSavedPalettes()).toEqual([palettes[0]]);
    });
  });

  describe("savePalette", () => {
    it("should save a new palette", () => {
      const palette = createPalette("palette-1");

      savePalette(palette);

      expect(getSavedPalettes()).toEqual([palette]);
    });

    it("should add new palettes before existing palettes", () => {
      const firstPalette = createPalette("palette-1");
      const secondPalette = createPalette("palette-2");

      savePalette(firstPalette);
      savePalette(secondPalette);

      expect(getSavedPalettes()).toEqual([secondPalette, firstPalette]);
    });

    it("should replace an existing palette with the same ID", () => {
      const firstPalette = createPalette("palette-1");
      const updatedPalette = {
        ...createPalette("palette-1"),
        createdAt: 123456,
      };

      savePalette(firstPalette);
      savePalette(updatedPalette);

      expect(getSavedPalettes()).toEqual([updatedPalette]);
    });

    it("should reject invalid palettes", () => {
      const invalidPalette = {
        id: "invalid-palette",
        colors: [],
        createdAt: Date.now(),
      } as unknown as Palette;

      expect(() => savePalette(invalidPalette)).toThrow("Invalid palette data");
    });

    it("should reject a palette with identical colors in the same order", () => {
      const firstPalette = createPalette("palette-1");

      const duplicatePalette: Palette = {
        ...firstPalette,
        id: "palette-duplicate",
      };

      savePalette(firstPalette);

      expect(savePalette(duplicatePalette)).toBe(false);
      expect(getSavedPalettes()).toHaveLength(1);
    });

    it("should allow palettes with the same colors in a different order", () => {
      const firstPalette = createPalette("palette-1");

      const reversedPalette: Palette = {
        ...createPalette("palette-2"),
        colors: [...firstPalette.colors].reverse().map((color, index) => ({
          ...color,
          id: `reversed-${index}`,
        })),
      };

      savePalette(firstPalette);

      expect(savePalette(reversedPalette)).toBe(true);
      expect(getSavedPalettes()).toHaveLength(2);
    });

    it("should allow replacing a palette with the same ID", () => {
      const palette = createPalette("palette-1");

      savePalette(palette);

      const updatedPalette = {
        ...palette,
        createdAt: 123456,
      };

      expect(savePalette(updatedPalette)).toBe(true);
      expect(getSavedPalettes()).toEqual([updatedPalette]);
    });
  });

  describe("renamePalette", () => {
    it("should rename a saved palette", () => {
      const palette = createPalette("palette-1");

      savePalette(palette);

      expect(renamePalette("palette-1", "My Palette")).toBe(true);
      expect(getSavedPalettes()[0].name).toBe("My Palette");
    });

    it("should trim whitespace from palette names", () => {
      const palette = createPalette("palette-1");

      savePalette(palette);
      renamePalette("palette-1", "  My Palette  ");

      expect(getSavedPalettes()[0].name).toBe("My Palette");
    });

    it("should reject an empty palette name", () => {
      const palette = createPalette("palette-1");

      savePalette(palette);

      expect(renamePalette("palette-1", "   ")).toBe(false);
    });

    it("should return false when palette does not exist", () => {
      expect(renamePalette("unknown-id", "My Palette")).toBe(false);
    });
  });

  describe("deletePalette", () => {
    it("should delete a palette by ID", () => {
      const firstPalette = createPalette("palette-1");
      const secondPalette = createPalette("palette-2");

      savePalette(firstPalette);
      savePalette(secondPalette);

      deletePalette("palette-1");

      expect(getSavedPalettes()).toEqual([secondPalette]);
    });

    it("should keep palettes when the ID does not exist", () => {
      const palette = createPalette("palette-1");

      savePalette(palette);
      deletePalette("unknown-id");

      expect(getSavedPalettes()).toEqual([palette]);
    });
  });

  describe("clearSavedPalettes", () => {
    it("should remove all saved palettes", () => {
      savePalette(createPalette("palette-1"));
      savePalette(createPalette("palette-2"));

      clearSavedPalettes();

      expect(getSavedPalettes()).toEqual([]);
    });
  });
});
