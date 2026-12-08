import { beforeEach, describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ColorCard from "./ColorCard";
import type { Color } from "../../features/palette/palette.types";
import { fireEvent } from "@testing-library/react";

const mockColor: Color = {
  id: "color-1",
  hex: "#7C3AED",
  isLocked: false,
};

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

describe("ColorCard", () => {
  it("renders the color HEX value", () => {
    render(
      <ColorCard
        color={mockColor}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    expect(screen.getByText("#7C3AED")).toBeInTheDocument();
  });

  it("renders the correct preview background color", () => {
    const { container } = render(
      <ColorCard
        color={mockColor}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    const preview = container.querySelector(".color-card__preview");

    expect(preview).toHaveStyle({
      backgroundColor: "#7C3AED",
    });
  });

  it("copies the color HEX when Copy button is clicked", async () => {
    render(
      <ColorCard
        color={mockColor}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy #7C3AED" }));

    expect(mockClipboard.writeText).toHaveBeenCalledWith("#7C3AED");

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Copy #7C3AED" }),
      ).toHaveTextContent("Copied");
    });
  });

  it("calls onToggleLock with the color ID", async () => {
    const user = userEvent.setup({
      writeToClipboard: false,
    });
    const handleToggleLock = vi.fn();

    render(
      <ColorCard
        color={mockColor}
        onToggleLock={handleToggleLock}
        onColorChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Lock color" }));

    expect(handleToggleLock).toHaveBeenCalledWith("color-1");
  });

  it("shows Unlock button when color is locked", () => {
    render(
      <ColorCard
        color={{ ...mockColor, isLocked: true }}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Unlock color" }),
    ).toBeInTheDocument();
  });

  it("sets aria-pressed according to lock state", () => {
    const { rerender } = render(
      <ColorCard
        color={mockColor}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Lock color" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    rerender(
      <ColorCard
        color={{ ...mockColor, isLocked: true }}
        onToggleLock={vi.fn()}
        onColorChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Unlock color" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onColorChange with updated HEX value", () => {
    const handleColorChange = vi.fn();

    render(
      <ColorCard
        color={mockColor}
        onToggleLock={vi.fn()}
        onColorChange={handleColorChange}
      />,
    );

    const picker = screen.getByLabelText("Change color #7C3AED");

    fireEvent.change(picker, {
      target: { value: "#ff0000" },
    });

    expect(handleColorChange).toHaveBeenCalledWith("color-1", "#FF0000");
  });
});
