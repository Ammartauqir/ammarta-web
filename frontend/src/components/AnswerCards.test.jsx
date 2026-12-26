import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { education, experience, interests, projects, publications, skills } from "../data/portfolio";
import { answerPortfolioQuestion } from "../services/portfolioGuide";
import AnswerCards from "./AnswerCards";

const reply = question => ({ question, status: "complete", ...answerPortfolioQuestion(question) });

function show(message, props = {}) {
  render(<MemoryRouter><AnswerCards message={message} {...props} /></MemoryRouter>);
}

function expand(name) {
  const toggle = screen.getByRole("button", { name });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  return toggle;
}

test("the robotics answer previews exactly its cited projects and handles navigation", () => {
  const navigate = jest.fn();
  show(reply("Does Ammar have robotics experience?"), { onNavigate: navigate });
  expect(screen.queryByRole("link")).toBeNull();
  const toggle = expand("Explore projects");
  expect(screen.getAllByRole("link")).toHaveLength(2);
  const lidar = screen.getByRole("link", { name: "Open project · LiDAR Semantic Segmentation" });
  expect(lidar).toHaveAttribute("href", "/projects/lidar-segmentation");
  expect(lidar).toHaveTextContent("Continental ADAS");
  fireEvent.click(lidar);
  expect(navigate).toHaveBeenCalledTimes(1);
  fireEvent.click(toggle);
  expect(screen.queryByRole("link")).toBeNull();
});

test.each(["contribution", "evidence"])("keeps a cited project’s %s fragment and excerpt", section => {
  const project = projects[0];
  const path = "/projects/" + project.id + "#" + section;
  show({ status: "complete", question: "More details?", sources: [{ to: path }, { to: path }] });
  expand("Explore project");
  const link = screen.getByRole("link");
  expect(link).toHaveAttribute("href", path);
  expect(link).toHaveTextContent(project[section]);
});

test("a German response has localized controls and the timeline preserves uncertain dates", () => {
  show(reply("Wie sieht seine Berufserfahrung aus?"));
  expand("Berufliche Stationen ansehen");
  const roles = screen.getAllByRole("listitem");
  expect(roles).toHaveLength(experience.length);
  experience.forEach((role, i) => {
    expect(roles[i]).toHaveTextContent(role.date);
    expect(roles[i]).toHaveTextContent(role.place);
  });
});

test("skill cards separate professional tools and earlier exposure", () => {
  show(reply("What are his technical skills?"));
  expand("View skill groups");
  expect(screen.getByText("Professional tools")).toBeVisible();
  skills.forEach(group => expect(screen.getByText(group.area)).toBeVisible());
  expect(screen.getByText(/TensorFlow/)).toBeVisible();
});

test("research answers separate four publications from the two case studies", () => {
  show(reply("What is his research background?"));
  expand("View research & publications");
  interests.forEach(item => expect(screen.getByText(item.title, { exact: false })).toBeVisible());
  expect(screen.getAllByRole("link")).toHaveLength(2);
  publications.forEach(reference => expect(screen.getByText(reference)).toBeVisible());
  expect(publications).toHaveLength(4);
  expect(screen.queryByText(/ICRA|manuscript/i)).toBeNull();
});

test("direct publication requests have no unrelated project links", () => {
  show(reply("Publications"));
  expand("View publication references");
  expect(screen.getAllByRole("listitem")).toHaveLength(publications.length);
  expect(screen.queryByRole("link")).toBeNull();
});

test("a general research source never implies a project or publication citation", () => {
  show({ status: "complete", question: "Research", sources: [{ to: "/research" }] });
  expand("View research interests");
  expect(screen.getByText("Research interests")).toBeVisible();
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.queryByText(/ICRA/)).toBeNull();
});

test("an additional project points to the public list and keeps its academic context", () => {
  show(reply("Explain visual SLAM"));
  expand("View additional projects");
  expect(screen.getByText("Visual SLAM")).toBeVisible();
  expect(screen.getByText("2019 · TU Dortmund · academic project")).toBeVisible();
  expect(screen.queryByRole("link")).toBeNull();
});

test("education and degrees use the approved public facts", () => {
  show(reply("What did he study?"));
  expand("View education");
  education.forEach(item => expect(screen.getByText(item.degree, { exact: false })).toBeVisible());
});

test("a parent can carry open state between the inline and expanded assistant", () => {
  const onOpenChange = jest.fn();
  show(reply("Kennt er Robotik?"), { open: true, onOpenChange });
  expect(screen.getByRole("link", { name: "Projekt öffnen · Camera-based Localization" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Projekte ansehen" }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("unknown source URLs, labels and model text cannot generate cards or links", () => {
  const attack = "https://visitor.example";
  show({
    status: "complete", answerMode: "ai", question: "Projects", text: attack,
    sources: [attack, "/projects/developer-tools#unknown", "/projects/test-automation?details=1",
      "/projects/embedded-systems"].map(to => ({ to, label: attack })),
  });
  expand("Explore project");
  expect(screen.getByRole("link")).toHaveAttribute("href", "/projects/embedded-systems");
  expect(screen.queryByText(attack)).toBeNull();
});

test.each([
  ["missing", []],
  ["private", [{ to: "/private/cv" }]],
  ["external", [{ to: "https://visitor.example/projects/embedded-systems" }]],
])("omits the control for %s citations", (kind, sources) => {
  show({ status: "complete", question: "Projects", sources });
  expect(screen.queryByRole("button")).toBeNull();
});

test.each(["Is this chat private?", "How can I contact Ammar?", "What is his salary?"])(
  "contact and privacy requests get no evidence controls for %s", question => {
    show({ ...reply("Technical skills"), question });
    expect(screen.queryByRole("button")).toBeNull();
  });

test.each(["error", "loading", "streaming", "stopped"])("no preview for %s messages", status => {
  show({ ...reply("Projects"), status });
  expect(screen.queryByRole("button")).toBeNull();
});
