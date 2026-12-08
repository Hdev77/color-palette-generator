import { useState } from "react";
import type { Color } from "../../features/palette/palette.types";
import Button from "../Button/Button";
import type { ChangeEvent } from "react";

interface ColorCardProps {
  color: Color;
  onToggleLock: (colorId: string) => void;
  onColorChange: (colorId: string, hex: string) => void;
}

const ColorCard = ({ color, onToggleLock, onColorChange }: ColorCardProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(color.hex);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };

  const handleColorChange = (event: ChangeEvent<HTMLInputElement>) => {
    onColorChange(color.id, event.target.value.toUpperCase());
  };

  return (
    <article className="color-card">
      <div
        className="color-card__preview"
        style={{ backgroundColor: color.hex }}
      >
        <input
          className="color-card__native-picker"
          type="color"
          value={color.hex}
          onChange={handleColorChange}
          aria-label={`Change color ${color.hex}`}
        />
      </div>

      <div className="color-card__info">
        <span className="color-card__hex">{color.hex}</span>

        <div className="color-card__actions">
          <Button
            variant="outline"
            size="small"
            onClick={handleCopy}
            aria-label={`Copy ${color.hex}`}
          >
            {isCopied ? "Copied" : "Copy"}
          </Button>

          <Button
            variant="outline"
            size="small"
            onClick={() => onToggleLock(color.id)}
            aria-label={color.isLocked ? "Unlock color" : "Lock color"}
            aria-pressed={color.isLocked}
          >
            {color.isLocked ? "Unlock" : "Lock"}
          </Button>
        </div>
      </div>
    </article>
  );
};

export default ColorCard;
