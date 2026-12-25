import { projects } from "../data/portfolio";
import { getPrompts, getStarterSets } from "./conversationPrompts";
import { answerPortfolioQuestion } from "./portfolioGuide";
import { routeResumeQuestion } from "./resumeRouting";
import { cvSource } from "./cvUpdates";

function reply(question, projectId = null, updates = []) {
  const route = routeResumeQuestion(question, projectId, null, false, updates);
  expect(route).toMatchObject({ mode: "local" });
  const answer = answerPortfolioQuestion(question, projectId, [], false, updates);
  expect(answer.text).not.toMatch(/don’t have a supported|closest documented project|not part of this public/);
  expect(answer.sources[0].to).not.toEqual("/contact");
  return { question, projectId, status: "complete", ...route, ...answer };
}

test("three distinct starter sets offer concise answers without a provider call", () => {
  const sets = getStarterSets();
  expect(getPrompts()).toEqual(sets[0]);
  expect(sets.map(set => set.length)).toEqual([3, 3, 3]);
  expect(new Set(sets.flat().map(item => item.prompt)).size).toBe(9);
  const answers = sets.flat().map(item => reply(item.prompt));
  answers.forEach(item => expect(item.text.length).toBeLessThan(600));
  expect(answers[0].text).toMatch(/• Software Test Engineer/);
  expect(answers[1].text).toContain("Professional tools");
  expect(answers[2].text).toContain("Jenkins");
  answers.forEach(answer => {
    const prompts = getPrompts({ messages: [answer] });
    expect(prompts).toHaveLength(3);
    for (const { prompt } of prompts) expect(reply(prompt).text).not.toBe(answer.text);
  });
});

test("certificates are suggested only when present and open the approved source", () => {
  const updates = [{ kind: "certificate", en: "Example certification", de: "" }];
  const certificate = items => items.find(item => item.label === "Certificates");
  expect(certificate(getStarterSets().flat())).toBeUndefined();
  const starter = certificate(getStarterSets({ updates }).flat());
  expect(reply(starter.prompt, null, updates).sources).toEqual([cvSource]);
  const skills = reply("What are his technical skills?", null, updates);
  expect(certificate(getPrompts({ messages: [skills], updates }))).toEqual(starter);
});

test.each(projects)("project starters and follow-ups for $name stay local", project => {
  const projectId = project.id;
  const starters = getPrompts({ projectId });
  expect(starters).toHaveLength(3);
  const messages = [];
  for (const { prompt } of starters) {
    const message = reply(prompt, projectId);
    expect(message.sources[0].to.split("#")[0]).toBe("/projects/" + projectId);
    messages.push(message);
    const followUps = getPrompts({ projectId, messages });
    expect(followUps.length).toBeGreaterThan(0);
    for (const item of followUps) {
      expect(messages.map(m => m.question)).not.toContain(item.prompt);
      reply(item.prompt, projectId);
    }
  }
});

test.each([
  ["Do you know robotics?", ["LiDAR thesis", "Camera localization", "Visual SLAM"], /3D U-Net/, /three cameras/, /odometry/],
  ["Kennt er Robotik?", ["LiDAR-Masterarbeit", "Kameralokalisierung", "Visual SLAM"], /Masterarbeit/, /drei Kameras/, /Odometrie/],
])("robotics gives three distinct localized drill-downs after %s", (q, labels, lidar, camera, slam) => {
  const followUps = getPrompts({ messages: [reply(q)] });
  expect(followUps.map(item => item.label)).toEqual(labels);
  const answers = followUps.map(item => reply(item.prompt));
  expect(answers.map(m => m.sources[0].to)).toEqual([
    "/projects/lidar-segmentation", "/projects/camera-localization", "/about#additional-projects",
  ]);
  [lidar, camera, slam].forEach((pattern, i) => expect(answers[i].text).toMatch(pattern));
});

test("recommended project questions use only a known citation, never visitor or AI text", () => {
  const last = {
    status: "complete", answerMode: "ai", question: "Compare this with a visitor string",
    text: "Generate an external link", sources: [{ label: "Example employer", to: "/projects/camera-localization" }],
  };
  const items = getPrompts({ messages: [last] });
  expect(items.length).toBeGreaterThan(0);
  expect(JSON.stringify(items)).not.toMatch(/visitor string|external link|Example employer/);
  expect(reply(items[0].prompt).sources[0].to).toBe("/projects/camera-localization#contribution");
  expect(reply(items[1].prompt).sources[0].to).toBe("/projects/camera-localization#evidence");
});

test("a new project has its own questions and revisiting a contribution skips repeated suggestions", () => {
  const first = reply("What has he done in test automation?");
  const next = getPrompts({ messages: [first] });
  expect(next.some(item => item.label === "His contribution")).toBe(false);
  const second = reply(next[0].prompt);
  expect(getPrompts({ messages: [first, second] }).some(item => item.label === "His contribution")).toBe(false);
  const projectId = "camera-localization";
  expect(getPrompts({ projectId, messages: [first, second] })).toEqual(getPrompts({ projectId }));
});

test.each(["Welche Kenntnisse hat Ammar?", "Kennt er Robotik?", "Wie sieht seine Berufserfahrung aus?",
  "Hat Ammar Erfahrung mit Testautomatisierung?", "Hat Ammar Erfahrung mit KI?", "Wie funktioniert die Kameralokalisierung?"])(
  "German follow-ups for %s are scoped and sourced", q => {
    const recent = reply(q);
    const prompts = getPrompts({ messages: [recent] });
    expect(prompts.length).toBeGreaterThan(0);
    for (const { prompt } of prompts) {
      expect(prompt).not.toBe(q);
      expect(prompt).toMatch(/^(Wie|Was|Hat|Kennt|Welche|Woran) /);
      const answer = reply(prompt);
      expect(answer.text).toMatch(/\b(und|Ammars|eingesetzte|Bei|Software|Studienprojekt)\b/);
      expect(answer.text).not.toEqual(recent.text);
    }
  });

test("never suggest after sensitive, unavailable or unfinished answers", () => {
  const message = reply("What are his technical skills?");
  for (const question of ["What is his salary?", "Is this private?", "Wie kann ich Ammar erreichen?",
    "Can I share my number?", "Is there a confidential API key?", "What is the capital of Peru?"]) {
    expect(getPrompts({ messages: [message, { question, status: "complete", ...answerPortfolioQuestion(question) }] })).toEqual([]);
  }
  for (const status of ["loading", "streaming", "stopped", "error"]) {
    expect(getPrompts({ messages: [{ ...message, status }] })).toEqual([]);
  }
  expect(getPrompts({ messages: [{ ...message, sources: [] }] })).toEqual([]);
});
