import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ColorPalette from "./ColorPalette";
import type { Color } from "../../features/palette/palette.types";
import { fireEvent } from "@testing-library/react";

const mockColors: Color[] = [
  {
    id: "color-1",
    hex: "#FF0000",
    isLocked: false,
  },
  {
    id: "color-2",
    hex: "#00FF00",
    isLocked: true,
  },
  {
    id: "color-3",
    hex: "#0000FF",
    isLocked: false,
  },
];

describe("ColorPalette", () => {
  it("renders all color cards", () => {
    render(
      <ColorPalette
        colors={mockColors}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    expect(screen.getByText("#FF0000")).toBeInTheDocument();

    expect(screen.getByText("#00FF00")).toBeInTheDocument();

    expect(screen.getByText("#0000FF")).toBeInTheDocument();
  });

  it("renders the correct number of color cards", () => {
    render(
      <ColorPalette
        colors={mockColors}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("renders an empty palette when colors array is empty", () => {
    const { container } = render(
      <ColorPalette
        colors={[]}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(container.querySelector(".color-palette__grid")).toBeInTheDocument();
  });

  it("passes onToggleLock callback to ColorCard", async () => {
    const user = userEvent.setup();
    const handleToggleLock = vi.fn();

    render(
      <ColorPalette
        colors={mockColors}
        onToggleLock={handleToggleLock}
        onColorChange={vi.fn()}
      />,
    );

    await user.click(screen.getAllByRole("button", { name: "Lock color" })[0]);

    expect(handleToggleLock).toHaveBeenCalledWith("color-1");
  });

  it("passes onColorChange callback to ColorCard", () => {
    const handleColorChange = vi.fn();

    render(
      <ColorPalette
        colors={[mockColors[0]]}
        onToggleLock={vi.fn()}
        onColorChange={handleColorChange}
      />,
    );

    const picker = screen.getByLabelText("Change color #FF0000");

    fireEvent.change(picker, {
      target: { value: "#00ff00" },
    });

    expect(handleColorChange).toHaveBeenCalledWith("color-1", "#00FF00");
  });
});
