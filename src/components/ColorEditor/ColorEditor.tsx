import { useState } from "react";
import type { ChangeEvent } from "react";
import type { RGB, HSL } from "../../features/palette/palette.types";
import {
  hexToRgb,
  hexToHsl,
  rgbToHex,
  hslToHex,
  normalizeHex,
  getColorShades,
  getColorTints,
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getMonochromaticColors,
} from "../../features/palette/palette.utils";

interface ColorEditorProps {
  color: string;
  onChange: (hex: string) => void;
}

interface ColorChannelProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}

const ColorChannel = ({
  label,
  value,
  min,
  max,
  unit = "",
  onChange,
}: ColorChannelProps) => {
  const [draftValue, setDraftValue] = useState<string | null>(null);

  const inputValue = draftValue ?? String(value);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;

    setDraftValue(nextValue);

    if (nextValue === "") return;

    const parsedValue = Number(nextValue);

    if (
      Number.isInteger(parsedValue) &&
      parsedValue >= min &&
      parsedValue <= max
    ) {
      setDraftValue(null);
      onChange(parsedValue);
    }
  };

  const handleInputBlur = () => {
    const parsedValue = Number(inputValue);

    if (
      inputValue.trim() === "" ||
      !Number.isInteger(parsedValue) ||
      parsedValue < min ||
      parsedValue > max
    ) {
      setDraftValue(null);
    }
  };

  const handleRangeChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraftValue(null);
    onChange(Number(event.target.value));
  };

  return (
    <div className="color-editor__channel">
      <label className="color-editor__channel-label">{label}</label>

      <input
        className="color-editor__range"
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={handleRangeChange}
        aria-label={`${label} slider`}
      />

      <div className="color-editor__input-wrapper">
        <input
          className="color-editor__number"
          type="number"
          min={min}
          max={max}
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          aria-label={`${label} value`}
        />

        {unit && <span className="color-editor__unit">{unit}</span>}
      </div>
    </div>
  );
};

const ColorEditor = ({ color, onChange }: ColorEditorProps) => {
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const hexValue = hexDraft ?? color;

  const rgb = hexToRgb(color);
  const hsl = hexToHsl(color);
  const shades = getColorShades(color);
  const tints = getColorTints(color);
  const complementary = getComplementaryColor(color);
  const analogous = getAnalogousColors(color);
  const triadic = getTriadicColors(color);
  const monochromatic = getMonochromaticColors(color);

  const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  const hslString = `hsl(${Math.round(hsl.h)}, ${Math.round(
    hsl.s,
  )}%, ${Math.round(hsl.l)}%)`;

  const handleHexChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value.toUpperCase();

    setHexDraft(nextValue);

    if (nextValue.length === 7 && /^#[A-F0-9]{6}$/.test(nextValue)) {
      setHexDraft(null);
      onChange(nextValue);
    }
  };

  const handleHexBlur = () => {
    try {
      const normalized = normalizeHex(hexValue);

      setHexDraft(null);
      onChange(normalized);
    } catch {
      setHexDraft(null);
    }
  };

  const handleRgbChange = (channel: keyof RGB, value: number) => {
    const updatedRgb = {
      ...rgb,
      [channel]: value,
    };

    setHexDraft(null);
    onChange(rgbToHex(updatedRgb));
  };

  const handleHslChange = (channel: keyof HSL, value: number) => {
    const updatedHsl = {
      ...hsl,
      [channel]: value,
    };

    setHexDraft(null);
    onChange(hslToHex(updatedHsl));
  };

  const handleCopyColor = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch (error) {
      console.error("Failed to copy color:", error);
    }
  };

  const handleCopyFormat = async (format: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedFormat(format);

      setTimeout(() => {
        setCopiedFormat(null);
      }, 1500);
    } catch (error) {
      console.error("Failed to copy color format:", error);
    }
  };

  return (
    <div className="color-editor">
      <div className="color-editor__preview">
        <div
          className="color-editor__swatch"
          style={{ backgroundColor: color }}
          aria-label={`Selected color ${color}`}
        />

        <div className="color-editor__preview-info">
          <span className="color-editor__preview-label">Selected Color</span>

          <strong className="color-editor__preview-value">{color}</strong>
        </div>
      </div>

      <div className="color-editor__section">
        <h3 className="color-editor__section-title">HEX</h3>

        <input
          className="color-editor__hex-input"
          type="text"
          value={hexValue}
          onChange={handleHexChange}
          onBlur={handleHexBlur}
          maxLength={7}
          aria-label="HEX color value"
          spellCheck={false}
        />

        <button
          type="button"
          className="color-editor__copy-button"
          onClick={() => handleCopyFormat("HEX", color)}
        >
          {copiedFormat === "HEX" ? "Copied!" : "Copy HEX"}
        </button>
      </div>

      <div className="color-editor__section">
        <h3 className="color-editor__section-title">RGB</h3>

        <div className="color-editor__channels">
          <ColorChannel
            label="Red"
            value={rgb.r}
            min={0}
            max={255}
            onChange={(value) => handleRgbChange("r", value)}
          />

          <ColorChannel
            label="Green"
            value={rgb.g}
            min={0}
            max={255}
            onChange={(value) => handleRgbChange("g", value)}
          />

          <ColorChannel
            label="Blue"
            value={rgb.b}
            min={0}
            max={255}
            onChange={(value) => handleRgbChange("b", value)}
          />
        </div>

        <button
          type="button"
          className="color-editor__copy-button"
          onClick={() => handleCopyFormat("RGB", rgbString)}
        >
          {copiedFormat === "RGB" ? "Copied!" : "Copy RGB"}
        </button>
      </div>

      <div className="color-editor__section">
        <h3 className="color-editor__section-title">HSL</h3>

        <div className="color-editor__channels">
          <ColorChannel
            label="Hue"
            value={Math.round(hsl.h)}
            min={0}
            max={359}
            unit="°"
            onChange={(value) => handleHslChange("h", value)}
          />

          <ColorChannel
            label="Saturation"
            value={Math.round(hsl.s)}
            min={0}
            max={100}
            unit="%"
            onChange={(value) => handleHslChange("s", value)}
          />

          <ColorChannel
            label="Lightness"
            value={Math.round(hsl.l)}
            min={0}
            max={100}
            unit="%"
            onChange={(value) => handleHslChange("l", value)}
          />
        </div>

        <button
          type="button"
          className="color-editor__copy-button"
          onClick={() => handleCopyFormat("HSL", hslString)}
        >
          {copiedFormat === "HSL" ? "Copied!" : "Copy HSL"}
        </button>
      </div>
      <div className="color-editor__section color-editor__section--full">
        <h3 className="color-editor__section-title">Color Shades & Tints</h3>

        <div className="color-editor__palette-group">
          <h4 className="color-editor__palette-title">Shades</h4>

          <div className="color-editor__palette">
            {shades.map((shade, index) => (
              <button
                key={`shade-${index}`}
                type="button"
                className="color-editor__palette-item"
                style={{ backgroundColor: shade }}
                onClick={() => handleCopyColor(shade)}
                aria-label={`Copy shade ${shade}`}
                title={`Copy ${shade}`}
              >
                <span className="color-editor__palette-value">{shade}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="color-editor__palette-group">
          <h4 className="color-editor__palette-title">Tints</h4>

          <div className="color-editor__palette">
            {tints.map((tint, index) => (
              <button
                key={`tint-${index}`}
                type="button"
                className="color-editor__palette-item"
                style={{ backgroundColor: tint }}
                onClick={() => handleCopyColor(tint)}
                aria-label={`Copy tint ${tint}`}
                title={`Copy ${tint}`}
              >
                <span className="color-editor__palette-value">{tint}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="color-editor__section color-editor__section--full">
        <h3 className="color-editor__section-title">Color Harmonies</h3>

        <div className="color-editor__palette-group">
          <h4 className="color-editor__palette-title">Complementary</h4>

          <div className="color-editor__palette color-editor__palette--two">
            {[color, complementary].map((hex, index) => (
              <button
                key={`complementary-${index}`}
                type="button"
                className="color-editor__palette-item"
                style={{ backgroundColor: hex }}
                onClick={() => handleCopyColor(hex)}
                aria-label={`Copy color ${hex}`}
                title={`Copy ${hex}`}
              >
                <span className="color-editor__palette-value">{hex}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="color-editor__palette-group">
          <h4 className="color-editor__palette-title">Analogous</h4>

          <div className="color-editor__palette">
            {[...analogous.slice(0, 1), color, ...analogous.slice(1)].map(
              (hex, index) => (
                <button
                  key={`analogous-${index}`}
                  type="button"
                  className="color-editor__palette-item"
                  style={{ backgroundColor: hex }}
                  onClick={() => handleCopyColor(hex)}
                  aria-label={`Copy color ${hex}`}
                  title={`Copy ${hex}`}
                >
                  <span className="color-editor__palette-value">{hex}</span>
                </button>
              ),
            )}
          </div>
        </div>

        <div className="color-editor__palette-group">
          <h4 className="color-editor__palette-title">Triadic</h4>

          <div className="color-editor__palette color-editor__palette--three">
            {triadic.map((hex, index) => (
              <button
                key={`triadic-${index}`}
                type="button"
                className="color-editor__palette-item"
                style={{ backgroundColor: hex }}
                onClick={() => handleCopyColor(hex)}
                aria-label={`Copy color ${hex}`}
                title={`Copy ${hex}`}
              >
                <span className="color-editor__palette-value">{hex}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="color-editor__palette-group">
          <h4 className="color-editor__palette-title">Monochromatic</h4>

          <div className="color-editor__palette">
            {monochromatic.map((hex, index) => (
              <button
                key={`monochromatic-${index}`}
                type="button"
                className="color-editor__palette-item"
                style={{ backgroundColor: hex }}
                onClick={() => handleCopyColor(hex)}
                aria-label={`Copy color ${hex}`}
                title={`Copy ${hex}`}
              >
                <span className="color-editor__palette-value">{hex}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorEditor;
