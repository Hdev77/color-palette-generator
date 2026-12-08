import { beforeEach, describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  within,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./Home";

describe("Home Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    cleanup();
  });

  it("renders the main sections", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Color Palette Generator" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Palette Generator" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Your Color Palette" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Color Editor" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Saved Palettes" }),
    ).toBeInTheDocument();
  });

  it("renders five colors initially", () => {
    render(<Home />);

    expect(screen.getByText("5 Colors")).toBeInTheDocument();

    expect(screen.getAllByRole("button", { name: "Lock color" })).toHaveLength(
      5,
    );
  });

  it("generates a new palette when Generate Palette is clicked", async () => {
    const user = userEvent.setup();

    render(<Home />);

    const colorInputs = screen.getAllByLabelText(/^Change color/);

    const initialColors = colorInputs.map(
      (input) => (input as HTMLInputElement).value,
    );

    await user.click(screen.getByRole("button", { name: "Generate Palette" }));

    const updatedColors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value);

    expect(updatedColors).toHaveLength(5);

    expect(
      updatedColors.some((color, index) => color !== initialColors[index]),
    ).toBe(true);
  });

  it("preserves locked colors when generating a palette", async () => {
    const user = userEvent.setup();

    render(<Home />);

    const colorInputs = screen.getAllByLabelText(/^Change color/);

    const lockedColor = (colorInputs[0] as HTMLInputElement).value;

    await user.click(screen.getAllByRole("button", { name: "Lock color" })[0]);

    await user.click(screen.getByRole("button", { name: "Generate Palette" }));

    expect(
      (screen.getAllByLabelText(/^Change color/)[0] as HTMLInputElement).value,
    ).toBe(lockedColor);

    expect(
      screen.getAllByRole("button", { name: "Unlock color" }),
    ).toHaveLength(1);
  });

  it("updates the selected color in ColorEditor when a palette color changes", () => {
    render(<Home />);

    const colorInput = screen.getAllByLabelText(/^Change color/)[0];

    fireEvent.change(colorInput, {
      target: { value: "#ff0000" },
    });

    const editorInput = screen.getByLabelText("HEX color value");

    expect(colorInput).toHaveValue("#ff0000");
    expect(editorInput).toHaveValue("#FF0000");
  });

  it("updates the color through ColorEditor", async () => {
    const user = userEvent.setup();

    render(<Home />);

    const hexInput = screen.getByLabelText("HEX color value");

    await user.clear(hexInput);
    await user.type(hexInput, "#FF0000");

    expect(hexInput).toHaveValue("#FF0000");

    expect(screen.getByLabelText("Selected color #FF0000")).toBeInTheDocument();
  });

  it("saves and loads a palette successfully", async () => {
    const user = userEvent.setup();

    render(<Home />);

    const initialColors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value);

    await user.click(screen.getByRole("button", { name: "Save Palette" }));

    expect(screen.getByText("Palette saved successfully!")).toBeInTheDocument();
    expect(screen.getByText("Palette 01")).toBeInTheDocument();

    const firstColorInput = screen.getAllByLabelText(/^Change color/)[0];

    fireEvent.change(firstColorInput, {
      target: { value: "#ff0000" },
    });

    expect(firstColorInput).toHaveValue("#ff0000");

    const savedPalette = screen.getByText("Palette 01").closest("article");

    expect(savedPalette).not.toBeNull();

    await user.click(
      within(savedPalette as HTMLElement).getByRole("button", {
        name: "Load",
      }),
    );

    const restoredColors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value);

    expect(restoredColors).toEqual(initialColors);
  });

  it("renames a saved palette successfully", async () => {
    const user = userEvent.setup();

    render(<Home />);

    await user.click(screen.getByRole("button", { name: "Save Palette" }));

    await user.click(screen.getByRole("button", { name: "Rename palette" }));

    const renameInput = screen.getByDisplayValue("Palette 01");

    await user.clear(renameInput);
    await user.type(renameInput, "My Favorite Colors");

    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      screen.getByRole("heading", { name: "My Favorite Colors" }),
    ).toBeInTheDocument();

    expect(screen.queryByText("Palette 01")).not.toBeInTheDocument();
  });

  it("deletes a saved palette successfully", async () => {
    const user = userEvent.setup();

    render(<Home />);

    await user.click(screen.getByRole("button", { name: "Save Palette" }));

    expect(screen.getByText("Palette 01")).toBeInTheDocument();

    const savedPalette = screen.getByText("Palette 01").closest("article");

    expect(savedPalette).not.toBeNull();

    await user.click(
      within(savedPalette as HTMLElement).getByRole("button", {
        name: "Delete",
      }),
    );

    expect(screen.queryByText("Palette 01")).not.toBeInTheDocument();

    expect(
      screen.getByText("You haven't saved any palettes yet."),
    ).toBeInTheDocument();

    expect(screen.getByText("0 Palettes")).toBeInTheDocument();
  });

  it("generates a monochromatic palette using the selected base color", async () => {
    const user = userEvent.setup();

    render(<Home />);

    fireEvent.change(screen.getByLabelText("Base Color"), {
      target: { value: "#FF0000" },
    });

    await user.selectOptions(
      screen.getByLabelText("Generation Mode"),
      "monochromatic",
    );

    await user.click(screen.getByRole("button", { name: "Generate Palette" }));

    const colorInputs = screen.getAllByLabelText(/^Change color/);

    expect(colorInputs).toHaveLength(5);

    const generatedColors = colorInputs.map((input) =>
      (input as HTMLInputElement).value.toUpperCase(),
    );

    expect(generatedColors).toContain("#FF0000");
  });

  it("generates a complementary palette using the selected base color", async () => {
    const user = userEvent.setup();

    render(<Home />);

    fireEvent.change(screen.getByLabelText("Base Color"), {
      target: { value: "#FF0000" },
    });

    await user.selectOptions(
      screen.getByLabelText("Generation Mode"),
      "complementary",
    );

    await user.click(screen.getByRole("button", { name: "Generate Palette" }));

    const generatedColors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value.toUpperCase());

    expect(generatedColors).toHaveLength(5);
    expect(generatedColors).toContain("#FF0000");
    expect(generatedColors.every((color) => /^#[0-9A-F]{6}$/.test(color))).toBe(
      true,
    );
  });

  it("generates an analogous palette using the selected base color", async () => {
    const user = userEvent.setup();

    render(<Home />);

    fireEvent.change(screen.getByLabelText("Base Color"), {
      target: { value: "#FF0000" },
    });

    await user.selectOptions(
      screen.getByLabelText("Generation Mode"),
      "analogous",
    );

    await user.click(screen.getByRole("button", { name: "Generate Palette" }));

    const generatedColors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value.toUpperCase());

    expect(generatedColors).toHaveLength(5);
    expect(generatedColors).toContain("#FF0000");
  });

  it("generates a triadic palette using the selected base color", async () => {
    const user = userEvent.setup();

    render(<Home />);

    fireEvent.change(screen.getByLabelText("Base Color"), {
      target: { value: "#FF0000" },
    });

    await user.selectOptions(
      screen.getByLabelText("Generation Mode"),
      "triadic",
    );

    await user.click(screen.getByRole("button", { name: "Generate Palette" }));

    const generatedColors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value.toUpperCase());

    expect(generatedColors).toHaveLength(5);
    expect(generatedColors).toContain("#FF0000");

    expect(generatedColors.every((color) => /^#[0-9A-F]{6}$/.test(color))).toBe(
      true,
    );
  });

  it("copies a color HEX from ColorCard", () => {
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText");

    render(<Home />);

    const firstColor = (
      screen.getAllByLabelText(/^Change color/)[0] as HTMLInputElement
    ).value.toUpperCase();

    fireEvent.click(screen.getByRole("button", { name: `Copy ${firstColor}` }));

    expect(writeTextSpy).toHaveBeenCalledWith(firstColor);
  });

  it("copies all saved palette HEX values", async () => {
    const user = userEvent.setup({ writeToClipboard: false });
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText");

    render(<Home />);

    const colors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value.toUpperCase());

    await user.click(screen.getByRole("button", { name: "Save Palette" }));

    const savedPalette = screen.getByText("Palette 01").closest("article");

    expect(savedPalette).not.toBeNull();

    fireEvent.click(
      within(savedPalette as HTMLElement).getByRole("button", {
        name: "Copy HEX",
      }),
    );

    expect(writeTextSpy).toHaveBeenCalledWith(colors.join("\n"));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "HEX colors copied successfully!",
      );
    });
  });

  it("copies saved palette CSS variables", async () => {
    const user = userEvent.setup({ writeToClipboard: false });
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText");

    render(<Home />);

    const colors = screen
      .getAllByLabelText(/^Change color/)
      .map((input) => (input as HTMLInputElement).value.toUpperCase());

    await user.click(screen.getByRole("button", { name: "Save Palette" }));

    const savedPalette = screen.getByText("Palette 01").closest("article");

    expect(savedPalette).not.toBeNull();

    fireEvent.click(
      within(savedPalette as HTMLElement).getByRole("button", {
        name: "Copy CSS",
      }),
    );

    const expectedCss = `:root {\n${colors
      .map((color, index) => `  --color-${index + 1}: ${color};`)
      .join("\n")}\n}`;

    expect(writeTextSpy).toHaveBeenCalledWith(expectedCss);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "CSS variables copied successfully!",
      );
    });
  });

  it("copies HEX format from ColorEditor", () => {
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText");

    render(<Home />);

    const firstColorInput = screen.getAllByLabelText(/^Change color/)[0];

    fireEvent.change(firstColorInput, {
      target: { value: "#ff0000" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Copy HEX" }));

    expect(writeTextSpy).toHaveBeenCalledWith("#FF0000");
  });

  it("copies RGB format from ColorEditor", () => {
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText");

    render(<Home />);

    const firstColorInput = screen.getAllByLabelText(/^Change color/)[0];

    fireEvent.change(firstColorInput, {
      target: { value: "#ff0000" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Copy RGB" }));

    expect(writeTextSpy).toHaveBeenCalledWith("rgb(255, 0, 0)");
  });

  it("copies HSL format from ColorEditor", () => {
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText");

    render(<Home />);

    const firstColorInput = screen.getAllByLabelText(/^Change color/)[0];

    fireEvent.change(firstColorInput, {
      target: { value: "#ff0000" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Copy HSL" }));

    expect(writeTextSpy).toHaveBeenCalledWith("hsl(0, 100%, 50%)");
  });
});
