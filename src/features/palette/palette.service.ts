import type { Palette } from "./palette.types";
import { isValidPalette, normalizeHex } from "./palette.utils";

const STORAGE_KEY = "hdev-color-palette-generator";

export const getSavedPalettes = (): Palette[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) return [];

    const palettes: unknown = JSON.parse(data);

    if (!Array.isArray(palettes)) return [];

    return palettes.filter(isValidPalette);
  } catch {
    return [];
  }
};

export const savePalette = (palette: Palette): boolean => {
  if (!isValidPalette(palette)) {
    throw new Error("Invalid palette data");
  }

  const palettes = getSavedPalettes();

  const newColors = palette.colors.map((color) => normalizeHex(color.hex));

  const isDuplicate = palettes.some((savedPalette) => {
    if (savedPalette.id === palette.id) {
      return false;
    }
    const savedColors = savedPalette.colors.map((color) =>
      normalizeHex(color.hex),
    );

    return newColors.every((hex, index) => hex === savedColors[index]);
  });

  if (isDuplicate) {
    return false;
  }

  const updatedPalettes = [
    palette,
    ...palettes.filter((item) => item.id !== palette.id),
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPalettes));

  return true;
};

export const renamePalette = (paletteId: string, name: string): boolean => {
  const normalizedName = name.trim();

  if (!normalizedName) {
    return false;
  }

  const palettes = getSavedPalettes();

  const paletteExists = palettes.some((palette) => palette.id === paletteId);

  if (!paletteExists) {
    return false;
  }

  const updatedPalettes = palettes.map((palette) =>
    palette.id === paletteId ? { ...palette, name: normalizedName } : palette,
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPalettes));

  return true;
};

export const deletePalette = (paletteId: string): void => {
  const palettes = getSavedPalettes();

  const updatedPalettes = palettes.filter(
    (palette) => palette.id !== paletteId,
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPalettes));
};

export const clearSavedPalettes = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
