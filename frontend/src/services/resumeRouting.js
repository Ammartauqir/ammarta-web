import { projects } from "../data/portfolio";
import { germanExample, isContactQuestion, isLidarSubmissionQuestion, localGuardAnswer, normalizeQuestion } from "./portfolioGuide";
import { updateTopic } from "./cvUpdates";

// Only match whole, predictable requests. A keyword like "robotics" inside a
// job description or comparison is insufficient for a local answer.
const facts = [
  ["about", /^(?:who is ammar(?: tauqir)?|who are you|name|wer ist ammar(?: tauqir)?|what (?:does (?:he|ammar)|do you) do|introduce (?:him|ammar|yourself)|tell me about (?:ammar|him|yourself)|current (?:role|job|employer)|where (?:does (?:he|ammar)|do you) work|who (?:does (?:he|ammar)|do you) work for|wo arbeitet (?:er|ammar))$/],
  ["location", /^(?:where (?:is (?:he|ammar)|are you) (?:based|located)|where (?:does (?:he|ammar)|do you) live|wo (?:wohnt|lebt) (?:er|ammar)|standort)$/],
  ["education", /^(?:education|academic (?:qualifications?|credentials)|qualifications?|degrees?|cv|résumé|resume|(?:where|what) did (?:he|ammar|you) study|what degrees? (?:does (?:he|ammar)|do you) have|(?:wo|was) hat (?:er|ammar) studiert|welche ausbildung hat (?:er|ammar))$/],
  ["languages", /^(?:(?:spoken )?languages?|(?:what|which) languages? (?:does (?:he|ammar)|do you) speak|(?:does (?:he|ammar)|do you) speak (?:english|german|urdu)|welche sprachen spricht (?:er|ammar)|spricht (?:er|ammar) deutsch)$/],
  ["skills", /^(?:(?:technical |professional )?skills|tech stack|what (?:are|is) (?:his|your|ammar's) (?:technical |professional )?(?:skills|tech stack)|welche kenntnisse hat (?:er|ammar))$/],
  ["experience", /^(?:(?:professional |work )?experience|background|career|berufserfahrung|wie sieht seine berufserfahrung aus)$/],
  ["research", /^(?:research(?: background| interests)?|forschung|woran hat (?:er|ammar) geforscht)$/],
  ["awards", /^(?:awards?|prizes?|wi[ -]?vi[ -]?pass|(?:ieee )?comsoc(?: student competition)?|auszeichnungen?|preise?|what awards? (?:has (?:he|ammar)|have you) won|welche (?:auszeichnungen|preise) hat (?:er|ammar)(?: gewonnen)?)$/],
  ["publications", /^(?:publications|papers|publikationen|what publications does (?:he|ammar) have|welche publikationen hat (?:er|ammar))$/],
  ["projects", /^(?:projects|selected projects|projekte|what projects has (?:he|ammar) (?:built|worked on))$/],
  ["robotics", /^(?:robotics|robotik|ros|automation (?:and|&) robotics)$/],
  ["computer vision", /^(?:computer vision|machine vision|perception|bildverarbeitung|sensor fusion|opencv)$/],
  ["embedded software", /^(?:embedded(?: software| systems|-systemen?)?|firmware|automotive|infotainment)$/],
  ["applied AI", /^(?:ai|ki|machine learning|deep learning|artificial intelligence|künstliche intelligenz)$/],
  ["test automation", /^(?:test automation|ci\/cd|testautomatisierung|jenkins|what has he done in test automation)$/],
  ["web development", /^(?:web development|webentwicklung|full[- ]stack|frontend|backend)$/],
  ["software engineering", /^(?:software engineering|software development)$/],
  ["C++", /^c\+\+$/],
  ["Python", /^python$/],
  ["LiDAR segmentation", /^lidar(?: (?:semantic )?segmentation)?$/],
  ["visual SLAM", /^(?:visual )?slam$/],
  ["path planning", /^(?:mobile robot )?path planning$/],
];

export function simpleTopic(q) {
  const subject = q
    .replace(/^(?:please |bitte )/, "")
    .replace(/^(?:what (?:is|are)|what's|tell me about|show me|explain|describe|list|do you know|does (?:he|ammar) (?:know|have)|do you have|(?:kennt|kann) (?:er|ammar)|hat (?:er|ammar) erfahrung mit) /, "")
    .replace(/^(?:his|your|ammar's|the) /, "");
  const field = subject.replace(/^experience (?:with|in) | experience$/, "");
  // Only use a known label as context for a later AI follow-up.
  const projectName = field.replace(/^(?:what was his contribution to|show evidence and limitations for) /, "");
  const project = projects.find(p => p.name.toLowerCase() === projectName);
  return project?.name || facts.find(([, match]) => match.test(subject) || match.test(q) || match.test(field))?.[0];
}

const followUp = /^(?:and|also|what about|how about|which projects|what (?:else|was his contribution|were the limitations)|tell me more|more details|examples|any examples|how (?:did he|so)|why|und|welche projekte|mehr|beispiele|warum|war(?:en)? das)\b|\b(?:that|those|these|it|dazu|dabei|dafür|diese[rmns]?|davon|genannten projekten?)\b/;

// The optional hint is always a fixed public portfolio label. Never copy a
// local visitor's wording or a local response into a request or AI history.
export function routeResumeQuestion(question, projectId, previous, localOnly, updates = []) {
  const q = normalizeQuestion(question).replace(/[?!. ]+$/, "").replace(/’/g, "'");
  if (localOnly || localGuardAnswer(q) || isContactQuestion(q) ||
      /^(?:hi|hello|hey|help|hallo|guten tag|hilfe)$/.test(q)) {
    return { mode: "local" };
  }
  if (projectId && /^(?:explain this project|what was his contribution|show evidence and limitations)$/.test(q)) {
    return { mode: "local", publicTopic: projects.find(p => p.id === projectId)?.name };
  }
  if (isLidarSubmissionQuestion(q) && !/\b(?:compare|contrast|vergleiche|vergleich)\b/.test(q)) {
    return { mode: "local", publicTopic: "LiDAR manuscript at ICRA 2022" };
  }
  const topic = germanExample(q)?.topic || simpleTopic(q) || updateTopic(q, updates);
  if (topic) return { mode: "local", publicTopic: topic };

  const hint = !projectId && previous?.publicTopic && followUp.test(q)
    ? "\n[Portfolio: " + previous.publicTopic + "]" : "";
  return { mode: "ai", requestQuestion: question.length + hint.length <= 600 ? question + hint : question };
}

export function recentAiHistory(messages) {
  const history = [];
  for (const message of messages.slice(-3).reverse()) {
    if (message.status !== "complete" || message.answerMode !== "ai") break;
    history.unshift(
      { role: "user", content: message.requestQuestion },
      { role: "assistant", content: message.text.slice(0, 1800) },
    );
  }
  return history;
}
