import { answerPortfolioQuestion } from "./portfolioGuide";
import { projects } from "../data/portfolio";

test("research answers link to documented thesis and research background", () => {
  const answer = answerPortfolioQuestion("What is his research background?");
  expect(answer.text).toMatch(/Continental ADAS/);
  expect(answer.text).toMatch(/TU Dortmund/);
  expect(answer.sources).toContainEqual(
    expect.objectContaining({ to: "/projects/lidar-segmentation" }),
  );
});

test.each(projects)(
  "answers contribution questions within $name without borrowing another project",
  (project) => {
    const answer = answerPortfolioQuestion(
      "What was his contribution?",
      project.id,
    );
    expect(answer.text).toBe(project.contribution);
    expect(answer.sources[0].to).toBe(`/projects/${project.id}#contribution`);
  },
);

test("a named project overrides a previously selected project", () => {
  const answer = answerPortfolioQuestion(
    "Explain thermal vision",
    "lidar-segmentation",
  );
  expect(answer.sources[0].to).toBe("/projects/thermal-vision");
});

test("reports unavailable experimental evidence instead of inventing numbers", () => {
  const answer = answerPortfolioQuestion(
    "Show evidence and accuracy results",
    "thermal-vision",
  );
  expect(answer.text).toMatch(/synthetic illustration/);
  expect(answer.text).toMatch(
    /Measured results and public code are not supplied/,
  );
  expect(answer.sources[0].to).toBe("/projects/thermal-vision#evidence");
});

test("unsupported requests do not produce invented personal information", () => {
  expect(answerPortfolioQuestion("What is his salary?").text).toMatch(
    /not available/,
  );
  expect(answerPortfolioQuestion("What is the capital of Peru?").text).toMatch(
    /don’t have a supported answer/,
  );
});

test("contact questions use the published contact details and no availability promise", () => {
  const answer = answerPortfolioQuestion("How do I contact him?");
  expect(answer.text).toContain("ammar.tauqir2@gmail.com");
  expect(answer.text).toContain("confirmed directly");
});

test("CV and guide agree on current, testing and consultancy roles", () => {
  const answer = answerPortfolioQuestion("What is his professional experience?");
  expect(answer.text).toMatch(/Software Engineer · e.solutions GmbH/);
  expect(answer.text).toMatch(/Software Test Engineer · e.solutions GmbH/);
  expect(answer.text).toMatch(/ALTEN GmbH/);
});

test.each([
  ["What has he done in test automation?", "test-automation"],
  ["Explain his code generator", "developer-tools"],
  ["What did he do in thermal management?", "embedded-systems"],
  ["Explain the ESP32 dashboard", "esp32-dashboard"],
  ["Tell me about myStudyDreams", "study-assistant"],
])("routes professional and independent questions: %s", (question, id) => {
  expect(answerPortfolioQuestion(question).sources[0].to.split("#")[0]).toBe(`/projects/${id}`);
});

test("education and language questions use the shared records", () => {
  expect(answerPortfolioQuestion("What is his education?").text).toMatch(/2012–2016/);
  expect(answerPortfolioQuestion("What languages does he speak?").text).toMatch(/German · certified B1/);
});

test("does not claim to know confidential customer details", () => {
  expect(answerPortfolioQuestion("What is the confidential customer name?").text).toMatch(/not part of this public portfolio/);
});

test("uses the owner-approved CV timeline and research evidence", () => {
  const timeline = answerPortfolioQuestion("What is his professional experience?");
  expect(timeline.text).toContain("Nov 2021 – Nov 2022");
  expect(timeline.text).toContain("Started Mar 2019 · past role");
  expect(timeline.text).not.toContain("March 2021");
  const papers = answerPortfolioQuestion("What publications does he have?");
  expect(papers.text).toContain("publication status not confirmed");
  expect(papers.sources[0].to).toBe("/about#publications");
  const project = answerPortfolioQuestion("What was his Visual SLAM project?");
  expect(project.text).toContain("odometry and loop closure");
  expect(project.sources[0].to).toBe("/about#additional-projects");
});
