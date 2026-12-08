import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "./Button";

describe("Button", () => {
  it("renders children correctly", () => {
    render(<Button>Click me</Button>);

    expect(
      screen.getByRole("button", { name: "Click me" }),
    ).toBeInTheDocument();
  });

  it("applies default variant and size", () => {
    render(<Button>Click me</Button>);

    const button = screen.getByRole("button");

    expect(button).toHaveClass("button--primary");
    expect(button).toHaveClass("button--medium");
  });

  it("applies custom variant and size", () => {
    render(
      <Button variant="outline" size="large">
        Click me
      </Button>,
    );

    const button = screen.getByRole("button");

    expect(button).toHaveClass("button--outline");
    expect(button).toHaveClass("button--large");
  });

  it("shows loading text when isLoading is true", () => {
    render(<Button isLoading>Submit</Button>);

    expect(
      screen.getByRole("button", { name: "Loading..." }),
    ).toBeInTheDocument();
  });

  it("disables the button while loading", () => {
    render(<Button isLoading>Submit</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("disables the button when disabled is true", () => {
    render(<Button disabled>Submit</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Click me</Button>);

    await user.click(screen.getByRole("button"));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button disabled onClick={handleClick}>
        Click me
      </Button>,
    );

    await user.click(screen.getByRole("button"));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it("applies custom className", () => {
    render(<Button className="custom-button">Click me</Button>);

    expect(screen.getByRole("button")).toHaveClass("custom-button");
  });

  it("sets aria-busy according to loading state", () => {
    const { rerender } = render(<Button>Submit</Button>);

    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "false");

    rerender(<Button isLoading>Submit</Button>);

    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });
});
