import { profile, projects } from "../data/portfolio";
import { cvSource } from "./cvUpdates";
import { isGerman, localGuardAnswer, normalizeQuestion } from "./portfolioGuide";

export const portfolioUrl = "https://www.ammarta.com";

// Only route explicit resource requests here. Questions about the content of
// the CV and requests for private details still use the existing chat guards.
export function recruiterRequest(text) {
  const q = normalizeQuestion(text).replace(/[?!. ]+$/, "");
  if (q.length > 150) return null;
  const questions = /\b(?:interview questions|interviewfragen|fragen (?:für|zum) (?:das )?(?:vorstellungs)?gespräch)\b/.test(q);
  const summary = /\b(?:candidate summary|candidate overview|kurzprofil|kandidatenprofil)\b/.test(q);
  const cv = /\b(?:cv|résumé|resume|lebenslauf)(?=$|\s|[,.;!?])/.test(q) &&
    (/\b(?:download|pdf|herunterladen|runterladen|link|where can i (?:get|find)|can i (?:get|have|see)|do you have|show me|wo finde ich|hast du|kann ich)\b/.test(q) ||
      /^(?:(?:his|english|german|public|deutscher|englischer) )?(?:cv|résumé|resume|lebenslauf)(?: (?:en|de|in german|in english|auf deutsch|auf englisch))?$/.test(q));
  if (!(questions || summary || cv || /^(?:(?:his|ammar's) )?linkedin(?: profile)?$/.test(q))) return null;
  if (localGuardAnswer(q)) return null;
  const de = isGerman(q) || /lebenslauf|kurzprofil|interviewfragen|kandidatenprofil|gespräch|german/.test(q);
  return { language: de ? "de" : "en", questions };
}

// Links are selected from public destinations. No conversation, visitor
// details, pasted role, current location or model-provided URL is shared.
const allowed = new Set([
  "/about", "/research", "/research#award", "/projects", "/contact", cvSource.to,
  ...["experience", "skills", "languages", "education", "publications", "additional-projects", "cv"]
    .map(anchor => "/about#" + anchor),
  ...projects.flatMap(p => ["", "#contribution", "#evidence", "#approach", "#question", "#next"]
    .map(hash => "/projects/" + p.id + hash)),
]);

export function publicSources(sources) {
  const seen = new Set();
  return sources.filter(source => {
    if (!allowed.has(source?.to) || seen.has(source.to)) return false;
    seen.add(source.to);
    return true;
  });
}

const interview = {
  "developer-tools": [
    "How did you check that the generated C++ state machines followed the JSON specifications?",
    "Wie haben Sie geprüft, ob die erzeugten C++-Zustandsautomaten den JSON-Spezifikationen entsprachen?",
  ],
  "test-automation": [
    "How did you decide which system tests to schedule in Jenkins, and how did you investigate failures?",
    "Wie haben Sie Systemtests für die regelmäßigen Jenkins-Läufe ausgewählt und Fehler untersucht?",
  ],
  "embedded-systems": [
    "How did you test power management when the infotainment gateway started up or shut down?",
    "Wie haben Sie das Energiemanagement beim Starten und Herunterfahren des Infotainment-Gateways getestet?",
  ],
  "lidar-segmentation": [
    "What did you learn from evaluating your LiDAR segmentation model on different datasets?",
    "Was haben Sie beim Vergleich Ihres LiDAR-Segmentierungsmodells auf verschiedenen Datensätzen gelernt?",
  ],
  "camera-localization": [
    "How did you synchronize the cameras, and what could affect the accuracy of triangulation?",
    "Wie haben Sie die Kameras synchronisiert und was konnte die Genauigkeit der Triangulation beeinträchtigen?",
  ],
  "portfolio-assistant": [
    "How does the résumé assistant decide which questions it can answer locally?",
    "Wie entscheidet der Lebenslaufassistent, welche Fragen er lokal beantworten kann?",
  ],
  "study-assistant": [
    "How does myStudyDreams use profile information to help students plan their applications?",
    "Wie nutzt myStudyDreams die Profilangaben für die Bewerbungsplanung?",
  ],
};

// Accept only IDs that map back to actual portfolio projects. No need for
// either the job description or the text of the last conversation.
export function recruiterBrief(language, sources = [], projectId = null, report = null) {
  const de = language === "de";
  const summary = de
    ? `${profile.shortName} ist Softwareentwickler bei e.solutions in Ingolstadt. Er arbeitet an Embedded-Software für Infotainment, C++-Codegenerierung und Testautomatisierung mit Jenkins. Er hat einen Master in Automation und Robotik von der TU Dortmund und forschte an LiDAR-Segmentierung und kamerabasierter Lokalisierung.`
    : `${profile.shortName} is a software engineer at e.solutions in Ingolstadt. His work spans embedded infotainment software, C++ code generation and automated testing with Jenkins. He holds an M.Sc. in Automation & Robotics from TU Dortmund and has researched LiDAR segmentation and multi-camera localization.`;
  const links = publicSources(report ? report.rows.flatMap(row => row.sources) : sources);
  const ids = new Set([report ? null : projectId, ...links.map(s => s.to.split("#")[0].replace(/^\/projects\//, ""))]);
  const selected = [...ids].map(id => projects.find(p => p.id === id)).filter(Boolean).slice(0, 3);
  if (!selected.length) {
    const research = links.some(s => ["/research", "/research#award", "/about#publications", "/about#education"].includes(s.to));
    const defaults = research ? ["lidar-segmentation", "camera-localization"] :
      ["embedded-systems", "test-automation", "lidar-segmentation"];
    selected.push(...defaults.map(id => projects.find(p => p.id === id)));
  }
  const questions = selected.map(project => interview[project.id]?.[de ? 1 : 0] || (de
    ? `Was war Ihr eigener Beitrag zum Projekt „${project.name}“ und wie haben Sie ihn überprüft?`
    : `What was your own contribution to ${project.name}, and how did you test it?`));
  if (report?.rows.some(row => row.label === "ROS 2" && row.status === "confirm")) {
    questions.unshift(de ? "Mit welchen ROS-Versionen haben Sie gearbeitet und in welchem Umfeld?"
      : "Which ROS versions have you used, and was any of that work in production?");
  } else if (report?.rows.some(row => row.status === "confirm")) {
    questions.unshift(de ? "Welche Anforderungen der Stelle haben Sie bereits im Beruf erfüllt und wie lange?"
      : "Which requirements have you applied in a professional role, and for how long?");
  }
  questions.push(de ? "Was würden Sie heute bei einem ähnlichen Projekt anders machen und warum?"
    : "What would you do differently on a similar project today, and why?");
  return { summary, projects: selected, questions };
}
