import type { Color } from "../../features/palette/palette.types";
import ColorCard from "../ColorCard/ColorCard";

interface ColorPaletteProps {
  colors: Color[];
  onToggleLock: (colorId: string) => void;
  onColorChange: (colorId: string, hex: string) => void;
}

const ColorPalette = ({
  colors,
  onToggleLock,
  onColorChange,
}: ColorPaletteProps) => {
  return (
    <section className="color-palette">
      <div className="color-palette__grid">
        {colors.map((color) => (
          <ColorCard
            key={color.id}
            color={color}
            onToggleLock={onToggleLock}
            onColorChange={onColorChange}
          />
        ))}
      </div>
    </section>
  );
};

export default ColorPalette;
