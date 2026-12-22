import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AssistantProvider, useAssistant } from "../context/AssistantContext";
import { InlineResumeAssistant } from "./ResumeChat";
import PortfolioAssistant from "./PortfolioAssistant";

const dialogPrototype = window.HTMLDialogElement.prototype;
const originalShowModal = dialogPrototype.showModal;
const originalClose = dialogPrototype.close;
beforeAll(() => {
  dialogPrototype.showModal = function () { this.setAttribute("open", ""); };
  dialogPrototype.close = function () { this.removeAttribute("open"); };
});
afterAll(() => {
  dialogPrototype.showModal = originalShowModal;
  dialogPrototype.close = originalClose;
});

function OpenProjectGuide() {
  const { openAssistant } = useAssistant();
  return <button onClick={() => openAssistant("developer-tools")}>Project guide</button>;
}

function renderChat(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AssistantProvider>
        {path === "/" ? <InlineResumeAssistant /> : <OpenProjectGuide />}
        <PortfolioAssistant />
      </AssistantProvider>
    </MemoryRouter>,
  );
}

test("answers inline without opening a dialog, and hides the duplicate launcher", () => {
  renderChat();
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  expect(screen.queryByRole("button", { name: "Open portfolio guide" })).not.toBeInTheDocument();
  fireEvent.click(inline.getByRole("button", { name: "What is his professional experience?" }));
  expect(inline.getByText(/Software Test Engineer/)).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("expanding and minimizing preserve history, unsent drafts and restore focus", () => {
  renderChat();
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  fireEvent.click(inline.getByRole("button", { name: "What are his technical skills?" }));
  const question = "What did he study?";
  fireEvent.change(inline.getByRole("textbox"), { target: { value: question } });
  const expand = inline.getByRole("button", { name: "Expand resume assistant" });
  expand.focus();
  fireEvent.click(expand);
  const expanded = within(screen.getByRole("dialog"));
  expect(expanded.getByText("What are his technical skills?")).toBeInTheDocument();
  expect(expanded.getByRole("textbox")).toHaveValue(question);
  fireEvent.click(expanded.getByRole("button", { name: "Send question" }));
  expect(expanded.getByText(question)).toBeInTheDocument();
  fireEvent.click(expanded.getByRole("button", { name: "Minimize resume assistant" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(inline.getByText(question)).toBeInTheDocument();
  expect(inline.getByRole("textbox")).toHaveValue("");
  expect(expand).toHaveFocus();
  fireEvent.click(inline.getByRole("button", { name: "Clear chat" }));
  expect(inline.queryByText(question)).not.toBeInTheDocument();
});

test("project entry keeps contextual suggestions and answers in the shared guide", () => {
  renderChat("/projects/developer-tools");
  expect(screen.getByRole("button", { name: "Open portfolio guide" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Project guide" }));
  const expanded = within(screen.getByRole("dialog"));
  expect(expanded.getByText("About: Developer tools")).toBeInTheDocument();
  fireEvent.click(expanded.getByRole("button", { name: "What was his contribution?" }));
  expect(expanded.getByText(/state-machine code from JSON specifications/)).toBeInTheDocument();
});
