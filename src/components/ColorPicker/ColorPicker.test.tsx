import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ColorPicker from "./ColorPicker";

describe("ColorPicker", () => {
  it("renders the default label", () => {
    render(<ColorPicker color="#7C3AED" onChange={vi.fn()} />);

    expect(screen.getByText("Choose a color")).toBeInTheDocument();
  });

  it("renders a custom label", () => {
    render(
      <ColorPicker
        color="#7C3AED"
        onChange={vi.fn()}
        label="Background color"
      />,
    );

    expect(screen.getByText("Background color")).toBeInTheDocument();
  });

  it("renders the initial color value", () => {
    render(<ColorPicker color="#7C3AED" onChange={vi.fn()} />);

    expect(screen.getByText("#7C3AED")).toBeInTheDocument();

    expect(screen.getByLabelText("Choose a color")).toHaveValue("#7c3aed");
  });

  it("calls onChange with uppercase HEX value", () => {
    const handleChange = vi.fn();

    render(<ColorPicker color="#7C3AED" onChange={handleChange} />);

    const picker = screen.getByLabelText("Choose a color");

    fireEvent.change(picker, {
      target: { value: "#ff0000" },
    });

    expect(handleChange).toHaveBeenCalledWith("#FF0000");
  });

  it("disables the color input when disabled is true", () => {
    render(<ColorPicker color="#7C3AED" onChange={vi.fn()} disabled />);

    expect(screen.getByLabelText("Choose a color")).toBeDisabled();
  });

  it("does not disable the input by default", () => {
    render(<ColorPicker color="#7C3AED" onChange={vi.fn()} />);

    expect(screen.getByLabelText("Choose a color")).toBeEnabled();
  });
});
