import { beforeEach, describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ColorEditor from "./ColorEditor";

const mockClipboard = {
  writeText: vi.fn(),
};

beforeEach(() => {
  mockClipboard.writeText.mockReset();
  mockClipboard.writeText.mockResolvedValue(undefined);

  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: mockClipboard,
  });
});

describe("ColorEditor", () => {
  const initialColor = "#7C3AED";

  it("renders the selected color", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    expect(
      screen.getByLabelText(`Selected color ${initialColor}`),
    ).toBeInTheDocument();

    expect(screen.getByText("Selected Color")).toBeInTheDocument();
  });

  it("renders HEX, RGB and HSL sections", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "HEX" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "RGB" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "HSL" })).toBeInTheDocument();
  });

  it("renders the initial HEX value", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    expect(screen.getByLabelText("HEX color value")).toHaveValue(initialColor);
  });

  it("calls onChange when a valid HEX value is entered", async () => {
    const user = userEvent.setup({
      writeToClipboard: false,
    });
    const handleChange = vi.fn();

    render(<ColorEditor color={initialColor} onChange={handleChange} />);

    const hexInput = screen.getByLabelText("HEX color value");

    await user.clear(hexInput);
    await user.type(hexInput, "#FF0000");

    expect(handleChange).toHaveBeenCalledWith("#FF0000");
  });

  it("normalizes HEX value on blur", async () => {
    const user = userEvent.setup({
      writeToClipboard: false,
    });
    const handleChange = vi.fn();

    render(<ColorEditor color={initialColor} onChange={handleChange} />);

    const hexInput = screen.getByLabelText("HEX color value");

    await user.clear(hexInput);
    await user.type(hexInput, "ff0000");
    await user.tab();

    expect(handleChange).toHaveBeenCalledWith("#FF0000");
  });

  it("does not call onChange for an invalid HEX value", async () => {
    const user = userEvent.setup({
      writeToClipboard: false,
    });
    const handleChange = vi.fn();

    render(<ColorEditor color={initialColor} onChange={handleChange} />);

    const hexInput = screen.getByLabelText("HEX color value");

    await user.clear(hexInput);
    await user.type(hexInput, "invalid");
    await user.tab();

    expect(handleChange).not.toHaveBeenCalled();
  });

  it("updates the RGB color when Red value changes", async () => {
    const user = userEvent.setup({
      writeToClipboard: false,
    });
    const handleChange = vi.fn();

    render(<ColorEditor color="#000000" onChange={handleChange} />);

    const redInput = screen.getByLabelText("Red value");

    await user.clear(redInput);
    fireEvent.change(redInput, {
      target: { value: "255" },
    });

    expect(handleChange).toHaveBeenCalledWith("#FF0000");
  });

  it("updates the color when HSL values change", async () => {
    const user = userEvent.setup({
      writeToClipboard: false,
    });
    const handleChange = vi.fn();

    render(<ColorEditor color="#FF0000" onChange={handleChange} />);

    const saturationInput = screen.getByLabelText("Saturation value");

    await user.clear(saturationInput);
    await user.type(saturationInput, "50");

    expect(handleChange).toHaveBeenCalled();
  });

  it("renders Shades and Tints sections", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Color Shades & Tints" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Shades")).toBeInTheDocument();
    expect(screen.getByText("Tints")).toBeInTheDocument();
  });

  it("renders Color Harmonies sections", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Color Harmonies" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Complementary")).toBeInTheDocument();
    expect(screen.getByText("Analogous")).toBeInTheDocument();
    expect(screen.getByText("Triadic")).toBeInTheDocument();
    expect(screen.getByText("Monochromatic")).toBeInTheDocument();
  });

  it("copies HEX format", async () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Copy HEX" }));

    expect(mockClipboard.writeText).toHaveBeenCalledWith(initialColor);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Copied!" }),
      ).toBeInTheDocument();
    });
  });

  it("copies RGB format", () => {
    render(<ColorEditor color="#FF0000" onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Copy RGB" }));

    expect(mockClipboard.writeText).toHaveBeenCalledWith("rgb(255, 0, 0)");
  });

  it("copies HSL format", () => {
    render(<ColorEditor color="#FF0000" onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Copy HSL" }));

    expect(mockClipboard.writeText).toHaveBeenCalledWith("hsl(0, 100%, 50%)");
  });

  it("copies a shade when clicked", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    const shade = screen.getAllByRole("button", {
      name: /^Copy shade /,
    })[0];

    fireEvent.click(shade);

    expect(mockClipboard.writeText).toHaveBeenCalledTimes(1);
  });

  it("copies a tint when clicked", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    const tint = screen.getAllByRole("button", {
      name: /^Copy tint /,
    })[0];

    fireEvent.click(tint);

    expect(mockClipboard.writeText).toHaveBeenCalledTimes(1);
  });

  it("copies a harmony color when clicked", () => {
    render(<ColorEditor color={initialColor} onChange={vi.fn()} />);

    const harmonyColor = screen.getAllByRole("button", {
      name: /^Copy color /,
    })[0];

    fireEvent.click(harmonyColor);

    expect(mockClipboard.writeText).toHaveBeenCalledTimes(1);
  });

  it("updates the preview when color prop changes", () => {
    const { rerender } = render(
      <ColorEditor color="#FF0000" onChange={vi.fn()} />,
    );

    expect(screen.getByLabelText("Selected color #FF0000")).toBeInTheDocument();

    rerender(<ColorEditor color="#0000FF" onChange={vi.fn()} />);

    expect(screen.getByLabelText("Selected color #0000FF")).toBeInTheDocument();
  });
});
