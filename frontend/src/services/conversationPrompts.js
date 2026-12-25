import { projects } from "../data/portfolio";
import { cvSource } from "./cvUpdates";
import { germanExamples, isContactQuestion, isGerman, localGuardAnswer, normalizeQuestion } from "./portfolioGuide";
import { simpleTopic } from "./resumeRouting";

// Only fixed questions and public project names can become a clickable prompt.
// The last answer's citations select the next topic, never its generated prose.
const questions = {
  experience: ["Experience", "What is his professional experience?", "Berufserfahrung", "Wie sieht seine Berufserfahrung aus?"],
  skills: ["Technical skills", "What are his technical skills?", "Fachkenntnisse", "Welche Kenntnisse hat Ammar?"],
  testing: ["Test automation", "What has he done in test automation?", "Testautomatisierung", "Hat Ammar Erfahrung mit Testautomatisierung?"],
  robotics: ["Robotics", "Does Ammar have robotics experience?", "Robotik", "Kennt Ammar Robotik?"],
  embedded: ["Embedded systems", "Does Ammar have embedded systems experience?", "Embedded-Systeme", "Hat Ammar Erfahrung mit Embedded-Systemen?"],
  research: ["Research", "What is his research background?", "Forschung", "Woran hat Ammar geforscht?"],
  tools: ["Developer tools", "Explain his developer tools", "Entwicklertools", germanExamples.tools.prompt],
  python: ["Python", "Tell me about his Python experience", "Python", "Hat Ammar Erfahrung mit Python?"],
  ai: ["Applied AI", "Does Ammar have machine learning experience?", "KI-Projekte", "Hat Ammar Erfahrung mit KI?"],
  certificates: ["Certificates", "What certificates does Ammar have?", "Zertifikate", "Welche Zertifikate hat Ammar?"],
  lidar: ["LiDAR thesis", "Explain LiDAR semantic segmentation", "LiDAR-Masterarbeit", germanExamples.lidar.prompt],
  camera: ["Camera localization", "Explain camera-based localization", "Kameralokalisierung", germanExamples.camera.prompt],
  slam: ["Visual SLAM", "Explain visual SLAM", "Visual SLAM", germanExamples.slam.prompt],
  web: ["Web development", "Does Ammar have web development experience?", "Webentwicklung", "Hat Ammar Erfahrung mit Webentwicklung?"],
};

function question(key, de = false) {
  const [label, prompt, germanLabel, germanPrompt] = questions[key];
  return de ? { label: germanLabel, prompt: germanPrompt } : { label, prompt };
}

export function getStarterSets({ updates = [] } = {}) {
  const certificates = updates.some(entry => entry.kind === "certificate");
  return [
    ["experience", "skills", "testing"],
    ["robotics", "embedded", "research"],
    ["tools", "python", certificates ? "certificates" : "ai"],
  ].map(keys => keys.map(key => question(key)));
}

// Broad answers can cite several projects. Offer the actual case studies
// instead of treating the first citation as the visitor's chosen project.
const byTopic = new Map([
  ["robotics", ["lidar", "camera", "slam"]],
  ["computer vision", ["camera", "lidar", "slam"]],
  ["Python", ["camera", "ai", "web"]],
  ["C++", ["tools", "embedded", "testing"]],
  ["applied AI", ["lidar", "web", "research"]],
  ["web development", ["ai", "skills", "python"]],
  ["embedded software", ["tools", "testing", "robotics"]],
  ["software engineering", ["tools", "testing", "embedded"]],
]);

const bySource = new Map([
  ["/about", ["experience", "skills", "research"]],
  ["/about#experience", ["embedded", "testing", "tools"]],
  ["/about#skills", ["python", "tools", "robotics"]],
  ["/about#education", ["lidar", "camera", "slam"]],
  ["/about#languages", ["experience", "skills", "research"]],
  ["/about#additional-projects", ["camera", "lidar", "robotics"]],
  ["/about#publications", ["lidar", "research", "camera"]],
  ["/research", ["lidar", "camera", "slam"]],
  ["/projects", ["tools", "testing", "robotics"]],
  [cvSource.to, ["experience", "skills", "research"]],
  ["/projects/developer-tools", ["testing", "embedded", "python"]],
  ["/projects/test-automation", ["tools", "embedded", "skills"]],
  ["/projects/embedded-systems", ["testing", "tools", "robotics"]],
  ["/projects/lidar-segmentation", ["camera", "slam", "research"]],
  ["/projects/camera-localization", ["lidar", "slam", "python"]],
  ["/projects/thermal-vision", ["camera", "lidar", "research"]],
  ["/projects/study-assistant", ["web", "ai", "skills"]],
  ["/projects/portfolio-assistant", ["ai", "web", "skills"]],
  ["/projects/esp32-dashboard", ["embedded", "tools", "skills"]],
  ["/projects/autonomous-flight", ["robotics", "embedded", "slam"]],
  ["/projects/smart-home", ["embedded", "ai", "skills"]],
]);

function projectPrompts(project, inContext) {
  return [
    { label: "Explore " + project.tags[0], prompt: inContext ? "Explain this project" : "Explain " + project.name },
    { label: "His contribution", prompt: inContext ? "What was his contribution?" : `What was his contribution to ${project.name}?` },
    { label: "Evidence & limitations", prompt: inContext ? "Show evidence and limitations" : "Show evidence and limitations for " + project.name },
  ];
}

const canonical = text => normalizeQuestion(text).replace(/[?!. ]+$/, "");

export function getPrompts({ projectId = null, messages = [], updates = [] } = {}) {
  const current = projects.find(p => p.id === projectId);
  const last = messages[messages.length - 1];
  if (!last) return current ? projectPrompts(current, true) : getStarterSets({ updates })[0];
  if (last.status !== "complete" || !last.question || !last.sources?.length) return [];
  const q = canonical(last.question);
  if (localGuardAnswer(q) || isContactQuestion(q)) return [];
  const paths = last.sources.map(s => s.to);
  const first = paths[0];
  if (paths.includes("/contact") && !first.endsWith("#evidence")) return [];
  if (current && last.projectId !== current.id) return projectPrompts(current, true);

  const de = isGerman(q);
  const topic = first.replace(/#(?:contribution|evidence)$/, "");
  const project = projects.find(p => topic === "/projects/" + p.id);
  const broad = byTopic.get(last.publicTopic || simpleTopic(q));
  const followUps = [];
  const completed = messages.filter(message => message.status === "complete");
  if (project && !de && !broad) {
    const [overview, role, evidence] = projectPrompts(project, current === project);
    // “What has he done in test automation?” can already cover the same
    // contribution as a differently worded project shortcut.
    const visited = new Set(completed.map(message => message.sources?.[0]?.to));
    if (!visited.has(topic)) followUps.push(overview);
    if (!visited.has(topic + "#contribution")) followUps.push(role);
    if (!visited.has(topic + "#evidence")) followUps.push(evidence);
  }
  const related = broad || bySource.get(topic) || [];
  if (topic === "/about#skills" && updates.some(entry => entry.kind === "certificate")) {
    followUps.push(question("certificates", de));
  }
  followUps.push(...related.map(key => question(key, de)));
  const asked = new Set(completed.filter(m => m.question && (!m.projectId || m.projectId === projectId))
    .map(m => canonical(m.question)));
  return followUps.filter(item => !asked.has(canonical(item.prompt))).slice(0, 3);
}
