import type { ChangeEvent } from "react";

interface ColorPickerProps {
  color: string;
  onChange: (hex: string) => void;
  label?: string;
  disabled?: boolean;
}

const ColorPicker = ({
  color,
  onChange,
  label = "Choose a color",
  disabled = false,
}: ColorPickerProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value.toUpperCase());
  };

  return (
    <div className="color-picker">
      <label className="color-picker__label">
        <span className="color-picker__text">{label}</span>

        <div className="color-picker__control">
          <input
            className="color-picker__input"
            type="color"
            value={color}
            onChange={handleChange}
            disabled={disabled}
            aria-label={label}
          />

          <span className="color-picker__value">{color}</span>
        </div>
      </label>
    </div>
  );
};

export default ColorPicker;
