import { useState } from "react";
import type {
  Color,
  Palette,
  PaletteGenerationMode,
} from "../../features/palette/palette.types";
import {
  generateRandomColor,
  generatePaletteColors,
} from "../../features/palette/palette.utils";
import {
  getSavedPalettes,
  renamePalette,
  savePalette,
  deletePalette,
} from "../../features/palette/palette.service";
import Button from "../../components/Button/Button";
import ColorPalette from "../../components/ColorPalette/ColorPalette";
import ColorPicker from "../../components/ColorPicker/ColorPicker";
import ColorEditor from "../../components/ColorEditor/ColorEditor";

const createInitialColors = (): Color[] =>
  Array.from({ length: 5 }, () => ({
    id: crypto.randomUUID(),
    hex: generateRandomColor(),
    isLocked: false,
  }));

const Home = () => {
  const [colors, setColors] = useState<Color[]>(createInitialColors);

  const [saveMessage, setSaveMessage] = useState("");

  const [editingPaletteId, setEditingPaletteId] = useState<string | null>(null);
  const [editingPaletteName, setEditingPaletteName] = useState("");

  const [savedPalettes, setSavedPalettes] =
    useState<Palette[]>(getSavedPalettes);

  const [selectedColorId, setSelectedColorId] = useState<string>(
    () => colors[0].id,
  );

  const [generationMode, setGenerationMode] =
    useState<PaletteGenerationMode>("random");

  const [baseColor, setBaseColor] = useState<string>(() => colors[0].hex);

  const selectedColor =
    colors.find((color) => color.id === selectedColorId) ?? colors[0];

  const handleGeneratePalette = () => {
    const generatedColors = generatePaletteColors(baseColor, generationMode);

    setColors((currentColors) =>
      currentColors.map((color, index) =>
        color.isLocked
          ? color
          : {
              ...color,
              hex: generatedColors[index],
            },
      ),
    );
  };

  const handleToggleLock = (colorId: string) => {
    setColors((currentColors) =>
      currentColors.map((color) =>
        color.id === colorId ? { ...color, isLocked: !color.isLocked } : color,
      ),
    );
  };

  const handleColorChange = (colorId: string, hex: string) => {
    setColors((currentColors) =>
      currentColors.map((color) =>
        color.id === colorId ? { ...color, hex } : color,
      ),
    );
  };

  const handleSavePalette = () => {
    const palette: Palette = {
      id: crypto.randomUUID(),
      name: `Palette ${String(savedPalettes.length + 1).padStart(2, "0")}`,
      colors,
      createdAt: Date.now(),
    };

    const isSaved = savePalette(palette);

    if (!isSaved) {
      setSaveMessage("This palette has already been saved.");
      return;
    }

    setSavedPalettes(getSavedPalettes());
    setSaveMessage("Palette saved successfully!");
  };

  const handleLoadPalette = (palette: Palette) => {
    setColors(palette.colors.map((color) => ({ ...color })));
    setSelectedColorId(palette.colors[0].id);
    setBaseColor(palette.colors[0].hex);
  };

  const handleDeletePalette = (paletteId: string) => {
    deletePalette(paletteId);
    setSavedPalettes(getSavedPalettes());
  };

  const handleStartRename = (palette: Palette) => {
    setEditingPaletteId(palette.id);
    setEditingPaletteName(palette.name ?? "");
  };

  const handleCancelRename = () => {
    setEditingPaletteId(null);
    setEditingPaletteName("");
  };

  const handleRenamePalette = (paletteId: string) => {
    const isRenamed = renamePalette(paletteId, editingPaletteName);

    if (!isRenamed) return;

    setSavedPalettes(getSavedPalettes());
    handleCancelRename();
  };

  const handleCopyHex = async (palette: Palette) => {
    const hexValues = palette.colors.map((color) => color.hex).join("\n");

    try {
      await navigator.clipboard.writeText(hexValues);
      setSaveMessage("HEX colors copied successfully!");
    } catch {
      setSaveMessage("Unable to copy colors.");
    }
  };

  const handleCopyCss = async (palette: Palette) => {
    const cssVariables = `:root {\n${palette.colors
      .map((color, index) => `  --color-${index + 1}: ${color.hex};`)
      .join("\n")}\n}`;

    try {
      await navigator.clipboard.writeText(cssVariables);
      setSaveMessage("CSS variables copied successfully!");
    } catch {
      setSaveMessage("Unable to copy CSS variables.");
    }
  };

  return (
    <main className="home">
      <header className="home__header">
        <div className="home__intro">
          <h1 className="home__title">Color Palette Generator</h1>
          <p className="home__description">
            Create beautiful color palettes for your next project.
          </p>
        </div>

        <div className="home__actions">
          <Button onClick={handleGeneratePalette} size="large">
            Generate Palette
          </Button>

          <Button variant="secondary" size="large" onClick={handleSavePalette}>
            Save Palette
          </Button>
        </div>
      </header>

      {saveMessage && (
        <p className="home__save-message" role="status">
          {saveMessage}
        </p>
      )}

      <section className="home__generator-section">
        <div className="home__section-header">
          <h2 className="home__section-title">Palette Generator</h2>
        </div>

        <div className="home__generator-controls">
          <label className="home__select-label">
            Generation Mode
            <select
              className="home__select"
              value={generationMode}
              onChange={(event) =>
                setGenerationMode(event.target.value as PaletteGenerationMode)
              }
            >
              <option value="random">Random</option>
              <option value="monochromatic">Monochromatic</option>
              <option value="complementary">Complementary</option>
              <option value="analogous">Analogous</option>
              <option value="triadic">Triadic</option>
            </select>
          </label>

          <ColorPicker
            color={baseColor}
            onChange={setBaseColor}
            label="Base Color"
          />
        </div>
      </section>

      <section className="home__palette-section">
        <div className="home__section-header">
          <h2 className="home__section-title">Your Color Palette</h2>

          <span className="home__color-count">{colors.length} Colors</span>
        </div>

        <ColorPalette
          colors={colors}
          onToggleLock={handleToggleLock}
          onColorChange={handleColorChange}
        />
      </section>

      {selectedColor && (
        <section className="home__picker-section">
          <div className="home__section-header">
            <h2 className="home__section-title">Color Editor</h2>
          </div>

          <div className="home__picker-content">
            <label className="home__select-label">
              Select a color
              <select
                className="home__select"
                value={selectedColorId}
                onChange={(event) => setSelectedColorId(event.target.value)}
              >
                {colors.map((color, index) => (
                  <option key={color.id} value={color.id}>
                    Color {index + 1} - {color.hex}
                  </option>
                ))}
              </select>
            </label>

            <ColorEditor
              color={selectedColor.hex}
              onChange={(hex) => handleColorChange(selectedColor.id, hex)}
            />
          </div>
        </section>
      )}

      <section className="home__saved-section">
        <div className="home__section-header">
          <h2 className="home__section-title">Saved Palettes</h2>

          <span className="home__color-count">
            {savedPalettes.length} Palettes
          </span>
        </div>

        {savedPalettes.length > 0 ? (
          <div className="home__saved-list">
            {savedPalettes.map((palette) => (
              <article className="home__saved-item" key={palette.id}>
                {editingPaletteId === palette.id ? (
                  <div className="home__rename">
                    <input
                      className="home__rename-input"
                      type="text"
                      value={editingPaletteName}
                      onChange={(event) =>
                        setEditingPaletteName(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          handleRenamePalette(palette.id);
                        }

                        if (event.key === "Escape") {
                          handleCancelRename();
                        }
                      }}
                      autoFocus
                    />

                    <div className="home__rename-actions">
                      <Button
                        size="small"
                        onClick={() => handleRenamePalette(palette.id)}
                      >
                        Save
                      </Button>

                      <Button
                        size="small"
                        variant="outline"
                        onClick={handleCancelRename}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="home__saved-title">
                    <h3 className="home__saved-name">
                      {palette.name ??
                        `Palette ${String(savedPalettes.length - savedPalettes.indexOf(palette)).padStart(2, "0")}`}
                    </h3>

                    <button
                      className="home__rename-trigger"
                      type="button"
                      onClick={() => handleStartRename(palette)}
                      aria-label="Rename palette"
                      title="Rename palette"
                    >
                      Rename
                    </button>
                  </div>
                )}
                <div className="home__saved-colors">
                  {palette.colors.map((color) => (
                    <div
                      key={color.id}
                      className="home__saved-color"
                      style={{ backgroundColor: color.hex }}
                      title={color.hex}
                    />
                  ))}
                </div>

                <div className="home__saved-actions">
                  <Button
                    size="small"
                    variant="secondary"
                    onClick={() => handleLoadPalette(palette)}
                  >
                    Load
                  </Button>

                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => handleDeletePalette(palette.id)}
                  >
                    Delete
                  </Button>

                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => handleCopyHex(palette)}
                  >
                    Copy HEX
                  </Button>

                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => handleCopyCss(palette)}
                  >
                    Copy CSS
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="home__empty-message">
            You haven't saved any palettes yet.
          </p>
        )}
      </section>
    </main>
  );
};

export default Home;
