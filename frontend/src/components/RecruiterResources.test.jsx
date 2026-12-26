import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AssistantProvider } from "../context/AssistantContext";
import { profile } from "../data/portfolio";
import { answerPortfolioQuestion } from "../services/portfolioGuide";
import { recruiterBrief, recruiterRequest } from "../services/recruiterResources";
import { InlineResumeAssistant } from "./ResumeChat";
import ChatAnswer from "./ChatAnswer";

jest.mock("../services/cvUpdates", () => ({
  ...jest.requireActual("../services/cvUpdates"),
  fetchCvUpdates: async () => [],
}));

function showAssistant() {
  const transport = jest.fn();
  render(
    <MemoryRouter>
      <AssistantProvider transport={transport}><InlineResumeAssistant /></AssistantProvider>
    </MemoryRouter>,
  );
  return transport;
}

const button = name => screen.getByRole("button", { name });
const click = name => fireEvent.click(button(name));
const enter = value => fireEvent.change(screen.getByRole("textbox"), { target: { value } });

test("recruiters get both downloadable PDFs, interview questions, public links and a way back to their draft", () => {
  const transport = showAssistant();
  enter("Unsaved draft");
  click("CV & contact");
  const region = within(screen.getByRole("region", { name: "Recruiter resources" }));
  for (const [label, file] of [
    ["Download English CV (PDF)", "Ammar-Tauqir-CV-EN.pdf"],
    ["Deutschen Lebenslauf herunterladen (PDF)", "Ammar-Tauqir-Lebenslauf-DE.pdf"],
  ]) {
    const link = region.getByRole("link", { name: label });
    expect(link).toHaveAttribute("href", "/cv/" + file);
    expect(link).toHaveAttribute("download", file);
  }
  expect(region.getByRole("link", { name: "Contact Ammar" })).toHaveAttribute("href", "/contact");
  expect(region.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", profile.linkedin);
  expect(region.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:" + profile.email);
  expect(region.getByRole("heading", { name: "Candidate summary" })).toBeVisible();
  click("Interview questions");
  expect(region.getByRole("heading", { name: "Interview questions" })).toHaveFocus();
  expect(region.getByText(/which system tests/)).toBeVisible();
  click("Deutsch");
  expect(region.getByText(/Wie haben Sie Systemtests/)).toBeVisible();
  click("Kurzprofil");
  expect(region.getByText(/Softwareentwickler bei e.solutions/)).toBeVisible();
  click("Back to chat");
  expect(screen.getByRole("textbox")).toHaveValue("Unsaved draft");
  expect(transport).not.toHaveBeenCalled();
});

test("opening questions from a job keeps filters intact and uses only public topics", () => {
  const transport = showAssistant();
  click("Match a job");
  const posting = "Acme-private draft 338. Embedded systems and commercial ROS 2 work.";
  enter(posting);
  click("Compare requirements");
  click(/^To confirm/);
  click("CV & contact");
  click("Interview questions");
  expect(screen.getByText(/Which ROS versions/)).toBeVisible();
  expect(screen.getByText(/test power management/)).toBeVisible();
  expect(screen.getByRole("region", { name: "Recruiter resources" })).not.toHaveTextContent("Acme-private");
  click("Back to match");
  expect(button(/^To confirm/)).toHaveAttribute("aria-pressed", "true");
  click("Edit description");
  expect(screen.getByLabelText("Job description")).toHaveValue(posting);
  expect(transport).not.toHaveBeenCalled();
});

test.each([
  ["Can I download his résumé?", "Candidate summary"],
  ["Wo finde ich den Lebenslauf?", "Kurzprofil"],
  ["Can I get a candidate summary?", "Candidate summary"],
  ["Interview questions", "Interview questions"],
  ["Interviewfragen", "Interviewfragen"],
])("the shortcut %s stays out of normal chat", (q, title) => {
  const transport = showAssistant();
  enter(q);
  click("Send question");
  expect(screen.getByRole("heading", { name: title })).toBeVisible();
  click("Back to chat");
  expect(screen.getByRole("log")).not.toHaveTextContent(q);
  expect(transport).not.toHaveBeenCalled();
});

test.each(["What tools appear on his CV?", "Show me his salary and CV", "Please email my CV to test@example.org",
  "How does his resume bot work?", "How does the chat use my personal data?"])(
  "normal chat and privacy questions stay with the guide for %s", q => expect(recruiterRequest(q)).toBeNull());

test("a cited project selects specific questions and keeps caution around claims", () => {
  const brief = recruiterBrief("en", [{ to: "/projects/camera-localization#contribution" }]);
  expect(brief.questions[0]).toContain("synchronize the cameras");
  expect(brief.projects.map(p => p.id)).toEqual(["camera-localization"]);
  expect(JSON.stringify(brief)).not.toMatch(/guaranteed|% match|years of experience/i);
});

const answer = {
  status: "complete", answerMode: "ai", question: "Visitor message 7912",
  text: "LiDAR Semantic Segmentation\n\nA 3D U-Net for LiDAR. <img src=bad>",
  sources: [
    { to: "/projects/lidar-segmentation", label: "LiDAR thesis" },
    { to: "https://untrusted.invalid", label: "Untrusted" },
    { to: "/about?question=7912", label: "Query" },
  ],
};

test("the guide links the WiVi-Pass answer to its award section only", () => {
  const question = "What awards has Ammar won?";
  const reply = answerPortfolioQuestion(question);
  const message = {
    ...reply, question, status: "complete", answerMode: "local",
    sources: [...reply.sources, { to: "/research#unknown", label: "Unknown" }],
  };
  render(<MemoryRouter><ChatAnswer message={message} /></MemoryRouter>);
  expect(screen.getAllByRole("link")).toHaveLength(1);
  expect(screen.getByRole("link", { name: /WiVi-Pass/ })).toHaveAttribute("href", "/research#award");
});

const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
const share = Object.getOwnPropertyDescriptor(navigator, "share");
afterEach(() => {
  for (const [name, descriptor] of [["clipboard", clipboard], ["share", share]]) {
    if (descriptor) Object.defineProperty(navigator, name, descriptor);
    else delete navigator[name];
  }
});

test("formatted answers copy only the reply with approved links and share just one public source", async () => {
  const writeText = jest.fn().mockResolvedValue();
  const send = jest.fn().mockResolvedValue();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  Object.defineProperty(navigator, "share", { configurable: true, value: send });
  render(<MemoryRouter><ChatAnswer message={answer} /></MemoryRouter>);
  expect(screen.getByRole("heading", { name: "LiDAR Semantic Segmentation" })).toBeVisible();
  expect(screen.getByText("3D U-Net", { selector: "strong" })).toBeVisible();
  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getAllByRole("link")).toHaveLength(1);
  const url = "https://www.ammarta.com/projects/lidar-segmentation";
  click("Copy answer");
  expect(await screen.findByText("Copied")).toBeVisible();
  expect(writeText).toHaveBeenLastCalledWith(answer.text + "\n\n" + url);
  click("Copy source link");
  expect(await within(button("Copy source link")).findByText("Copied")).toBeVisible();
  expect(writeText).toHaveBeenLastCalledWith(url);
  click("Share source");
  expect(send).toHaveBeenCalledWith({ url });
});

test("copy has a selectable fallback if clipboard access is denied", async () => {
  const writeText = jest.fn().mockRejectedValue(new Error("denied"));
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(<MemoryRouter><ChatAnswer message={answer} /></MemoryRouter>);
  click("Copy source link");
  expect(await screen.findByLabelText("Select and copy manually")).toHaveValue("https://www.ammarta.com/projects/lidar-segmentation");
});

test.each(["loading", "streaming", "stopped", "error"])("never add actions to %s answers", status => {
  render(<MemoryRouter><ChatAnswer message={{ ...answer, status }} /></MemoryRouter>);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
});
