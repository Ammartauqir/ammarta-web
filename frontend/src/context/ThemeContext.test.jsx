import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeContext";

function ThemeControl() {
  const { isDark, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{isDark ? "dark" : "light"}</button>;
}

let meta;
beforeEach(() => {
  localStorage.clear();
  meta = document.createElement("meta");
  meta.name = "theme-color";
  document.head.appendChild(meta);
});
afterEach(() => {
  meta.remove();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  document.documentElement.style.colorScheme = "";
});

test("defaults to the black theme for first-time visitors", () => {
  render(<ThemeProvider><ThemeControl /></ThemeProvider>);
  expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();
  expect(document.documentElement).toHaveClass("dark");
  expect(meta.content).toBe("#09090b");
});

test("switches to light throughout the site and persists the selection", () => {
  const { unmount } = render(<ThemeProvider><ThemeControl /></ThemeProvider>);
  fireEvent.click(screen.getByRole("button", { name: "dark" }));
  expect(document.documentElement).not.toHaveClass("dark");
  expect(document.documentElement.style.colorScheme).toBe("light");
  expect(meta.content).toBe("#fafafa");
  expect(localStorage.getItem("theme")).toBe("light");
  unmount();
  render(<ThemeProvider><ThemeControl /></ThemeProvider>);
  expect(screen.getByRole("button", { name: "light" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "light" }));
  expect(localStorage.getItem("theme")).toBe("dark");
  expect(document.documentElement).toHaveClass("dark");
});
