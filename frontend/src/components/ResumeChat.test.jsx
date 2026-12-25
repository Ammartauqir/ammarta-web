import React from "react";
import { act, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AssistantProvider, useAssistant } from "../context/AssistantContext";
import { InlineResumeAssistant } from "./ResumeChat";
import PortfolioAssistant from "./PortfolioAssistant";
import { answerPortfolioQuestion } from "../services/portfolioGuide";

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

const immediateTransport = async (question, projectId, { onDelta, localHistory }) => {
  const answer = answerPortfolioQuestion(question, projectId, localHistory);
  onDelta(answer.text);
  return { sources: answer.sources };
};

function renderChat(path = "/", props = {}) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AssistantProvider transport={immediateTransport} {...props}>
        {path === "/" ? <InlineResumeAssistant /> : <OpenProjectGuide />}
        <PortfolioAssistant />
      </AssistantProvider>
    </MemoryRouter>,
  );
}

test("answers inline without opening a dialog, and hides the duplicate launcher", async () => {
  renderChat();
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  expect(screen.queryByRole("button", { name: "Open portfolio guide" })).not.toBeInTheDocument();
  fireEvent.click(inline.getByRole("button", { name: "What is his professional experience?" }));
  expect(await within(inline.getByRole("log")).findByText(/Software Test Engineer/)).toBeInTheDocument();
  await waitFor(() => expect(inline.getByRole("button", { name: "Send question" })).toBeInTheDocument());
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("expanding and minimizing preserve history, unsent drafts and restore focus", async () => {
  renderChat();
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  fireEvent.click(inline.getByRole("button", { name: "What are his technical skills?" }));
  await waitFor(() => expect(inline.getByRole("button", { name: "Send question" })).toBeInTheDocument());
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
  await waitFor(() => expect(expanded.getByRole("button", { name: "Send question" })).toBeInTheDocument());
  fireEvent.click(expanded.getByRole("button", { name: "Minimize resume assistant" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(inline.getByText(question)).toBeInTheDocument();
  expect(inline.getByRole("textbox")).toHaveValue("");
  expect(expand).toHaveFocus();
  fireEvent.click(inline.getByRole("button", { name: "Clear chat" }));
  expect(inline.queryByText(question)).not.toBeInTheDocument();
});

test("expansion starts from the inline card and restores the latest exchange in unscaled coordinates", async () => {
  renderChat();
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  fireEvent.click(inline.getByRole("button", { name: "What are his technical skills?" }));
  await waitFor(() => expect(inline.getByRole("button", { name: "Send question" })).toBeInTheDocument());
  const expand = inline.getByRole("button", { name: "Expand resume assistant" });
  expand.closest(".resume-chat-inline").getBoundingClientRect = () => ({
    left: 0, top: window.innerHeight / 2, width: window.innerWidth, height: window.innerHeight / 2,
  });
  expand.focus();
  fireEvent.click(expand);
  const dialog = screen.getByRole("dialog");
  expect(dialog.style.getPropertyValue("--chat-origin")).toBe("50% 75%");
  const log = within(dialog).getByRole("log");
  const exchange = log.querySelector("[data-message-id]");
  // During the entrance animation visual distances are smaller than layout distances.
  Object.defineProperties(log, { scrollHeight: { value: 1800 }, clientHeight: { value: 500 } });
  Object.defineProperty(exchange, "offsetTop", { value: 1000 });
  exchange.getBoundingClientRect = () => ({ top: 940 });
  await waitFor(() => expect(log.scrollTop).toBe(992));
});

test("project entry keeps contextual suggestions and answers in the shared guide", async () => {
  renderChat("/projects/developer-tools");
  expect(screen.getByRole("button", { name: "Open portfolio guide" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Project guide" }));
  const expanded = within(screen.getByRole("dialog"));
  expect(expanded.getByText("About: Developer tools")).toBeInTheDocument();
  fireEvent.click(expanded.getByRole("button", { name: "What was his contribution?" }));
  expect(await within(expanded.getByRole("log")).findByText(/state-machine code from JSON specifications/)).toBeInTheDocument();
  await waitFor(() => expect(expanded.getByRole("button", { name: "Send question" })).toBeInTheDocument());
});

function controlledTransport() {
  const attempts = [];
  const transport = jest.fn((question, projectId, { signal, onDelta }) =>
    new Promise((resolve, reject) => {
      attempts.push({ question, projectId, signal, onDelta, resolve, reject });
    })
  );
  return { transport, attempts };
}

test("loading and streaming survive expansion, prohibit duplicate sends, and publish sources only at completion", async () => {
  const { transport, attempts } = controlledTransport();
  renderChat("/", { transport });
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  fireEvent.click(inline.getByRole("button", { name: "What is his professional experience?" }));
  expect(inline.getByText("Preparing answer…")).toBeInTheDocument();
  expect(inline.getByRole("button", { name: "Stop response" })).toBeEnabled();
  fireEvent.change(inline.getByRole("textbox"), { target: { value: "Next draft" } });
  fireEvent.keyDown(inline.getByRole("textbox"), { key: "Enter" });
  expect(transport).toHaveBeenCalledTimes(1);
  act(() => attempts[0].onDelta("First "));
  expect(within(inline.getByRole("log")).getByText("First")).toBeInTheDocument();
  expect(inline.queryByRole("link", { name: "Experience timeline" })).not.toBeInTheDocument();

  fireEvent.click(inline.getByRole("button", { name: "Expand resume assistant" }));
  const expanded = within(screen.getByRole("dialog"));
  expect(within(expanded.getByRole("log")).getByText("First")).toBeInTheDocument();
  expect(expanded.getByRole("textbox")).toHaveValue("Next draft");
  act(() => attempts[0].onDelta("second."));
  expect(within(expanded.getByRole("log")).getByText("First second.")).toBeInTheDocument();
  await act(async () => attempts[0].resolve({ sources: [{ label: "Experience timeline", to: "/about#experience" }] }));
  expect(expanded.getByRole("link", { name: "Experience timeline" })).toBeInTheDocument();
  expect(expanded.getByRole("button", { name: "Send question" })).toBeEnabled();

  fireEvent.click(expanded.getByRole("button", { name: "Minimize resume assistant" }));
  expect(within(inline.getByRole("log")).getByText("First second.")).toBeInTheDocument();
  expect(inline.getByRole("textbox")).toHaveValue("Next draft");
});

test("stopping preserves partial text; retry replaces the stopped answer and ignores stale callbacks", async () => {
  const { transport, attempts } = controlledTransport();
  renderChat("/", { transport });
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  fireEvent.click(inline.getByRole("button", { name: "What are his technical skills?" }));
  act(() => attempts[0].onDelta("Partial answer"));
  fireEvent.change(inline.getByRole("textbox"), { target: { value: "Unsent draft" } });
  fireEvent.click(inline.getByRole("button", { name: "Stop response" }));
  expect(attempts[0].signal.aborted).toBe(true);
  expect(transport).toHaveBeenCalledTimes(1);
  expect(inline.getByRole("textbox")).toHaveValue("Unsent draft");
  expect(within(inline.getByRole("log")).getByText("Partial answer")).toBeInTheDocument();
  expect(within(inline.getByRole("log")).getByText("Response stopped.")).toBeInTheDocument();
  fireEvent.click(inline.getByRole("button", { name: "Retry response" }));
  expect(attempts[1].question).toBe(attempts[0].question);
  expect(inline.getByText("Preparing answer…")).toBeInTheDocument();
  await act(async () => {
    attempts[0].onDelta(" stale");
    attempts[0].resolve({ sources: [] });
    attempts[1].onDelta("Fresh response");
    attempts[1].resolve({ sources: [] });
  });
  expect(within(inline.getByRole("log")).getByText("Fresh response")).toBeInTheDocument();
  expect(inline.queryByText(/stale|Partial answer/)).not.toBeInTheDocument();
  expect(inline.getByRole("log").querySelectorAll(".resume-chat-exchange")).toHaveLength(1);
});

test("a transport error shows safe recovery; retry preserves the original project context and draft", async () => {
  const { transport, attempts } = controlledTransport();
  renderChat("/projects/developer-tools", { transport });
  fireEvent.click(screen.getByRole("button", { name: "Project guide" }));
  const expanded = within(screen.getByRole("dialog"));
  fireEvent.click(expanded.getByRole("button", { name: "What was his contribution?" }));
  act(() => attempts[0].onDelta("Incomplete"));
  await act(async () => attempts[0].reject(new Error("internal transport details")));
  expect(expanded.queryByText(/internal transport details/)).not.toBeInTheDocument();
  expect(within(expanded.getByRole("log")).getByText("I couldn’t complete the response. Please try again.")).toBeInTheDocument();
  fireEvent.change(expanded.getByRole("textbox"), { target: { value: "Keep my draft" } });
  fireEvent.click(expanded.getByRole("button", { name: "Retry response" }));
  expect(attempts[1].projectId).toBe("developer-tools");
  expect(expanded.getByRole("textbox")).toHaveValue("Keep my draft");
  await act(async () => {
    attempts[1].onDelta("Recovered");
    attempts[1].resolve({ sources: [] });
  });
  expect(within(expanded.getByRole("log")).getByText("Recovered")).toBeInTheDocument();
});

test("a silent transport times out, aborts, and offers retry; clear chat cancels a retry and ignores late replies", async () => {
  jest.useFakeTimers();
  try {
    const { transport, attempts } = controlledTransport();
    renderChat("/", { transport, responseTimeoutMs: 1000 });
    const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
    fireEvent.click(inline.getByRole("button", { name: "What are his technical skills?" }));
    act(() => jest.advanceTimersByTime(1000));
    expect(attempts[0].signal.aborted).toBe(true);
    expect(within(inline.getByRole("log")).getByText("The response took too long. Please try again.")).toBeInTheDocument();
    fireEvent.click(inline.getByRole("button", { name: "Retry response" }));
    fireEvent.click(inline.getByRole("button", { name: "Clear chat" }));
    expect(attempts[1].signal.aborted).toBe(true);
    await act(async () => {
      attempts[1].onDelta("Late response");
      attempts[1].resolve({ sources: [] });
    });
    expect(inline.queryByText("Late response")).not.toBeInTheDocument();
    expect(inline.getByRole("button", { name: "What are his technical skills?" })).toBeEnabled();
  } finally {
    jest.useRealTimers();
  }
});

function mockAssistantApi(entries = []) {
  const { TextEncoder, TextDecoder } = require("util");
  global.TextDecoder = TextDecoder;
  const previous = global.fetch;
  const calls = [];
  global.fetch = jest.fn(async (url, options) => {
    if (url === "/api/resume-updates") return {
      ok: true, headers: { get: () => "application/json; charset=utf-8" },
      json: async () => ({ schemaVersion: 1, entries }),
    };
    if (!options.method) return { ok: true, json: async () => ({ enabled: true }) };
    calls.push(JSON.parse(options.body));
    const data = new TextEncoder().encode('{"type":"delta","text":"Public factual answer."}\n{"type":"done","sources":["experience"]}\n');
    let first = true;
    return {
      ok: true, headers: { get: () => "application/x-ndjson" },
      body: { getReader: () => ({ read: async () => {
        if (first) { first = false; return { value: data, done: false }; }
        return { done: true };
      }, cancel: async () => {} }) },
    };
  });
  return { calls, restore: () => { global.fetch = previous; } };
}

function expectPublicUpdatesOnly() {
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(global.fetch).toHaveBeenCalledWith("/api/resume-updates", {
    signal: expect.any(AbortSignal), credentials: "omit", mode: "same-origin",
    referrerPolicy: "no-referrer", redirect: "error", cache: "no-store",
  });
  global.fetch.mockClear();
}

function submit(chat, question) {
  fireEvent.change(chat.getByRole("textbox"), { target: { value: question } });
  fireEvent.click(chat.getByRole("button", { name: "Send question" }));
}

function privacy(chat) {
  fireEvent.click(chat.getByRole("button", { name: "Chat privacy" }));
  return chat.getByRole("checkbox", { name: "Local answers only" });
}

test("automatic chat sends no simple questions and attaches only public topic labels to follow-ups", async () => {
  const api = mockAssistantApi();
  try {
    renderChat("/", { transport: undefined });
    expectPublicUpdatesOnly();
    const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
    expect(inline.queryByRole("button", { name: /Use AI|AI mode/ })).not.toBeInTheDocument();
    expect(inline.getByRole("textbox")).toHaveAccessibleDescription(/OpenAI via Hugging Face/);
    submit(inline, "Do you know robotics?");
    await inline.findByRole("link", { name: "Education" });
    expect(global.fetch).not.toHaveBeenCalled();
    submit(inline, "Which projects?");
    expect(await inline.findByRole("link", { name: "Experience" })).toHaveAttribute("href", "/about#experience");
    expect(api.calls).toEqual([{ question: "Which projects?\n[Portfolio: robotics]", projectId: null, history: [] }]);
    expect(inline.getByText("Which projects?")).toBeInTheDocument();
    fireEvent.click(inline.getByRole("button", { name: "Expand resume assistant" }));
    const expanded = within(screen.getByRole("dialog"));
    submit(expanded, "And his skills?");
    await expanded.findByRole("button", { name: "Send question" });
    expect(api.calls[1].history).toEqual([
      { role: "user", content: "Which projects?\n[Portfolio: robotics]" },
      { role: "assistant", content: "Public factual answer." },
    ]);
    expect(JSON.stringify(api.calls)).not.toContain("Do you know robotics?");
  } finally { api.restore(); }
});

test("privacy answers reflect the current preference and never contact the chat API", async () => {
  const api = mockAssistantApi();
  try {
    renderChat("/", { transport: undefined });
    expectPublicUpdatesOnly();
    const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
    submit(inline, "How does the portfolio assistant decide which questions go to OpenAI, and how can a visitor keep all questions local?");
    await inline.findByRole("link", { name: "Portfolio assistant" });
    expect(inline.getByRole("log")).toHaveTextContent("select Privacy → Local answers only");
    fireEvent.click(inline.getByRole("button", { name: "Expand resume assistant" }));
    const expanded = within(screen.getByRole("dialog"));
    fireEvent.click(privacy(expanded));
    submit(expanded, "Bleiben meine Fragen lokal?");
    await expanded.findByRole("button", { name: "Send question" });
    expect(expanded.getByRole("log")).toHaveTextContent("„Local answers only“ ist unter „Privacy“ aktiviert");
    submit(expanded, "Can I share my phone number here?");
    await expanded.findByRole("link", { name: "Contact Ammar" });
    expect(expanded.getByRole("log")).toHaveTextContent("does not forward contact details");
    expect(global.fetch).not.toHaveBeenCalled();
  } finally { api.restore(); localStorage.clear(); }
});

test("local-only reads approved facts in memory and links to their public evidence without sending a question", async () => {
  const api = mockAssistantApi([{ kind: "certificate", en: "Sample certificate", de: "Beispielnachweis" }]);
  try {
    localStorage.setItem("resume-local-only", "true");
    renderChat("/", { transport: undefined });
    expectPublicUpdatesOnly();
    const inline = within(await screen.findByRole("region", { name: "Resume assistant" }));
    submit(inline, "Welche Zertifikate hat er?");
    const source = await inline.findByRole("link", { name: "Approved CV updates" });
    expect(inline.getByRole("log")).toHaveTextContent("Beispielnachweis");
    expect(source).toHaveAttribute("href", "/api/resume-updates?view=public");
    expect(source).toHaveAttribute("target", "_blank");
    expect(source).toHaveAttribute("rel", "noopener noreferrer");
    expect(global.fetch).not.toHaveBeenCalled();
    expect(JSON.stringify(localStorage)).not.toContain("Beispielnachweis");
  } finally { api.restore(); localStorage.clear(); }
});

test("local-only survives minimize, clear and reload, excludes prior chat when switching back", async () => {
  const api = mockAssistantApi();
  try {
    const view = renderChat("/", { transport: undefined });
    const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
    submit(inline, "Compare his embedded and robotics work");
    await inline.findByRole("link", { name: "Experience" });
    fireEvent.click(inline.getByRole("button", { name: "Expand resume assistant" }));
    const expanded = within(screen.getByRole("dialog"));
    const checkbox = privacy(expanded);
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    fireEvent.keyDown(checkbox, { key: "Escape" });
    expect(expanded.getByRole("button", { name: "Chat privacy" })).toHaveFocus();
    expect(expanded.queryByRole("checkbox")).not.toBeInTheDocument();
    fireEvent.click(expanded.getByRole("button", { name: "Minimize resume assistant" }));
    expect(inline.getByRole("textbox")).toHaveAccessibleDescription(/stay in your browser/);
    global.fetch.mockClear();
    submit(inline, "Compare his LiDAR and robotics projects");
    await inline.findByRole("button", { name: "Send question" });
    expect(global.fetch).not.toHaveBeenCalled();
    fireEvent.click(privacy(inline));
    submit(inline, "Which projects?");
    await inline.findByRole("button", { name: "Send question" });
    expect(api.calls[1]).toEqual({ question: "Which projects?", projectId: null, history: [] });
    fireEvent.click(inline.getByRole("checkbox", { name: "Local answers only" }));
    fireEvent.click(inline.getByRole("button", { name: "Clear chat" }));
    view.unmount();
    renderChat("/", { transport: undefined });
    const fresh = within(screen.getByRole("region", { name: "Resume assistant" }));
    expect(privacy(fresh)).toBeChecked();
    expect(fresh.getByRole("log")).not.toHaveTextContent("Which projects?");
    expect(JSON.stringify(localStorage)).not.toContain("LiDAR");
  } finally { api.restore(); localStorage.clear(); }
});

test("switching to local-only cancels in-flight AI and keeps retry local", async () => {
  const { transport, attempts } = controlledTransport();
  try {
    renderChat("/", { transport });
    const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
    submit(inline, "Compare his LiDAR and robotics projects");
    expect(transport.mock.calls[0][2].mode).toBe("ai");
    fireEvent.click(privacy(inline));
    expect(attempts[0].signal.aborted).toBe(true);
    fireEvent.click(inline.getByRole("button", { name: "Retry response" }));
    expect(transport.mock.calls[1][2]).toMatchObject({ mode: "local", history: [] });
    fireEvent.click(inline.getByRole("button", { name: "Clear chat" }));
  } finally { localStorage.clear(); }
});

test("reported robotics question works inline without AI and context survives expansion", async () => {
  localStorage.setItem("resume-local-only", "true");
  renderChat();
  localStorage.clear();
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  fireEvent.change(inline.getByRole("textbox"), { target: { value: "do you know robotics" } });
  fireEvent.click(inline.getByRole("button", { name: "Send question" }));
  expect(await inline.findByText(/M.Sc. in Automation & Robotics/)).toBeInTheDocument();
  expect(await inline.findByRole("link", { name: "Additional engineering projects" })).toHaveAttribute("href", "/about#additional-projects");
  fireEvent.click(inline.getByRole("button", { name: "Expand resume assistant" }));
  const expanded = within(screen.getByRole("dialog"));
  fireEvent.change(expanded.getByRole("textbox"), { target: { value: "Which projects?" } });
  fireEvent.click(expanded.getByRole("button", { name: "Send question" }));
  expect(await within(expanded.getByRole("log")).findByText(/potential fields and step size/)).toBeInTheDocument();
  expect(await expanded.findByRole("button", { name: "Send question" })).toBeInTheDocument();
});

test("an opt-out in another tab stops AI and only this tab can switch it back on", () => {
  const { transport, attempts } = controlledTransport();
  renderChat("/", { transport });
  const inline = within(screen.getByRole("region", { name: "Resume assistant" }));
  submit(inline, "Which evidence supports his fit for an embedded role?");
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "resume-local-only", newValue: "true" }));
    window.dispatchEvent(new StorageEvent("storage", { key: "resume-local-only", newValue: null }));
  });
  expect(attempts[0].signal.aborted).toBe(true);
  expect(privacy(inline)).toBeChecked();
  submit(inline, "Compare his research and professional experience");
  expect(transport.mock.calls[1][2].mode).toBe("local");
});
