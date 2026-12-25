import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AssistantProvider } from "../context/AssistantContext";
import { answerPortfolioQuestion } from "../services/portfolioGuide";
import { InlineResumeAssistant } from "./ResumeChat";

jest.mock("../services/cvUpdates", () => ({
  ...jest.requireActual("../services/cvUpdates"),
  fetchCvUpdates: async () => [],
}));

function showAssistant() {
  const transport = jest.fn(async (question, projectId, options) => {
    const answer = answerPortfolioQuestion(question, projectId, options.localHistory);
    options.onDelta(answer.text);
    return { sources: answer.sources };
  });
  render(
    <MemoryRouter>
      <AssistantProvider transport={transport}>
        <InlineResumeAssistant />
      </AssistantProvider>
    </MemoryRouter>,
  );
  return transport;
}

const button = name => screen.getByRole("button", { name });
const click = name => fireEvent.click(button(name));
const enter = value => fireEvent.change(screen.getByRole("textbox"), { target: { value } });
const paste = text => fireEvent.paste(screen.getByRole("textbox"), {
  clipboardData: { getData: () => text },
});

test("a starter and its sourced follow-up preserve a draft and avoid repeated questions", async () => {
  const transport = showAssistant();
  enter("Unsaved question");
  click("More questions");
  click("Does Ammar have robotics experience?");
  fireEvent.click(await screen.findByRole("button", { name: "Explain LiDAR semantic segmentation" }));
  expect(await screen.findByRole("button", { name: "Send question" })).toBeEnabled();
  expect(screen.getByRole("textbox")).toHaveValue("Unsaved question");
  expect(transport.mock.calls.map(call => call[2].mode)).toEqual(["local", "local"]);
  expect(screen.queryByRole("button", { name: "Explain LiDAR semantic segmentation" })).toBeNull();
  click("Clear chat");
  expect(button("What is his professional experience?")).toBeEnabled();
});

test("German follow-ups stop at a privacy change", async () => {
  showAssistant();
  enter("Kennt Ammar Robotik?");
  click("Send question");
  expect(await screen.findByText("Kameralokalisierung")).toBeVisible();
  click("Chat privacy");
  fireEvent.click(screen.getByRole("checkbox", { name: "Local answers only" }));
  expect(screen.queryByText("Kameralokalisierung")).toBeNull();
  expect(within(screen.getByRole("log")).getByText("Kennt Ammar Robotik?")).toBeVisible();
  localStorage.clear();
});

test.each([
  ["Can I paste a job description privately?", /Open Match a job/],
  ["Wird meine Stellenanzeige gespeichert?", /Öffne „Match a job“/],
])("job privacy help is answered in the browser for %s", async (question, answer) => {
  const transport = showAssistant();
  enter(question);
  click("Send question");
  expect(await within(screen.getByRole("log")).findByText(answer)).toBeVisible();
  expect(transport.mock.calls[0][2].mode).toBe("local");
});

test("the public example has linked evidence and a separate ROS 2 interview question", () => {
  const transport = showAssistant();
  click("Match a job");
  expect(button("Compare requirements")).toBeDisabled();
  click("Try an example");
  click("Compare requirements");
  const report = within(screen.getByRole("region", { name: "Job comparison" }));
  expect(report.getAllByRole("link", { name: "Experience" })[0]).toHaveAttribute("href", "/about#experience");
  click(/^To confirm/);
  expect(report.getByRole("heading", { name: "ROS 2" })).toBeVisible();
  expect(report.queryByRole("heading", { name: "C/C++" })).toBeNull();
  fireEvent.click(report.getByText("Interview question"));
  expect(report.getByText(/Which ROS versions/)).toBeVisible();
  click("Edit description");
  expect(screen.getByLabelText("Job description").value).toContain("Robotics software engineer");
  click("Clear job");
  expect(screen.getByLabelText("Job description")).toHaveValue("");
  expect(transport).not.toHaveBeenCalled();
});

test("a posting pasted over a draft never enters history, storage or the next AI request", async () => {
  const transport = showAssistant();
  const draft = "Which projects best reflect his industry and academic work, and why?";
  const secret = "PRIVATE-RECRUITER-724";
  const job = secret + " ".repeat(725) + " Python, ROS 2";
  enter(draft);
  paste(job);
  expect(screen.getByLabelText("Job description")).toHaveValue(job);
  click("Compare requirements");
  expect(screen.getByRole("heading", { name: "Python" })).toBeVisible();
  expect(screen.getByRole("region", { name: "Job comparison" })).not.toHaveTextContent(secret);
  expect(transport).not.toHaveBeenCalled();
  expect(JSON.stringify([localStorage, sessionStorage])).not.toContain(secret);
  click("Back to chat");
  expect(screen.getByRole("textbox")).toHaveValue(draft);
  click("Send question");
  expect(await screen.findByRole("button", { name: "Send question" })).toBeDisabled();
  expect(transport).toHaveBeenCalledTimes(1);
  expect(transport.mock.calls[0][2]).toMatchObject({ mode: "ai", history: [], localHistory: [] });
  expect(JSON.stringify(transport.mock.calls)).not.toContain(secret);
  expect(screen.getByRole("log")).not.toHaveTextContent(secret);
  click("Match a job");
  expect(screen.getByLabelText("Job description")).toHaveValue("");
});

test("a short typed job opens a German comparison without sending the posting", () => {
  const transport = showAssistant();
  enter("Wir suchen Entwickler mit Bildverarbeitung und Deutsch C1.");
  click("Send question");
  click("Compare requirements");
  const report = within(screen.getByRole("region", { name: "Stellenvergleich" }));
  expect(report.getByRole("heading", { name: "Bildverarbeitung" })).toBeVisible();
  click(/^Zu klären/);
  expect(report.getByText(/B1-Zertifikat/)).toBeVisible();
  click("Back to chat");
  expect(screen.getByRole("textbox")).toHaveValue("");
  expect(transport).not.toHaveBeenCalled();
});

test("long or unrecognized postings can be corrected without silent truncation", () => {
  const transport = showAssistant();
  const large = "a".repeat(12001);
  paste(large);
  expect(screen.getByLabelText("Job description")).toHaveValue(large);
  expect(button("Compare requirements")).toBeDisabled();
  enter("Theatre costume designer");
  click("Compare requirements");
  expect(screen.getByRole("heading", { name: "No requirements recognized" })).toBeVisible();
  click("Edit description");
  expect(screen.getByLabelText("Job description")).toHaveValue("Theatre costume designer");
  expect(transport).not.toHaveBeenCalled();
});
