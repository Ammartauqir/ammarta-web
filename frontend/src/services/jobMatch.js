import { education, languages, professionalTools, projects, skills } from "../data/portfolio";
import { cvSource } from "./cvUpdates";
import validUpdates from "./validateUpdates";

export const JOB_LIMIT = 12000;

// A posting pasted in ordinary chat should enter the local comparison editor.
// Simple recruiter questions, including "Is he a fit for a robotics role?", stay in chat.
export function looksLikeJob(text) {
  if (typeof text !== "string") return false;
  const input = text.trim();
  if (input.length > 600) return true;
  if (/^(?:job|role|position|stelle|rolle|job title|jobtitel)\s*:/i.test(input)) return true;
  if (/(?:^|[\s:])(?:job description|role description|job posting|job ad|job requirements|stellenbeschreibung|stellenanzeige|stellenausschreibung|anforderungsprofil|jd)\s*[:\n-]/i.test(input)) return true;
  if (/\b(?:we(?:'re| are) (?:looking|hiring|seeking)|we (?:seek|require)|you (?:will|must|bring)|wir (?:suchen|erwarten)|du bringst|sie bringen|[mwdf]\/[wdf]\/[wdf])\b/i.test(input)) return true;
  if (/(?:^|\n|[. ])(?:responsibilities|requirements|qualifications|must[- ]haves?|nice to have|your (?:profile|tasks)|what you(?:'ll| will) do|(?:dein|ihr) profil|(?:deine|ihre) aufgaben|aufgaben|anforderungen|qualifikationen|das bringst du mit)\s*[:\n-]/i.test(input)) return true;
  if (/\?\s*$/.test(input) || /^(?:tell me|describe|compare|explain|show me|erkläre|vergleiche|zeige mir|does|do you|is he|can he|what|which|why|how|hat er|kennt er|ist er|wie|welche)\b/i.test(input)) return false;
  return /\b(?:required|mandatory|erforderlich|vorausgesetzt|zwingend)\b/i.test(input) ||
    /\b(?:senior|junior|staff|lead|principal|sr\.?|jr\.?)\s+.{0,65}(?:engineer|developer|entwickler|ingenieur|architect)\b/i.test(input) ||
    /(?:engineer|developer|entwickler|ingenieur)\s+(?:for|with|at|für|mit|bei)\s/i.test(input) ||
    /(?:^|\n)\s*[-•*]\s*\S/.test(input) ||
    /(?:engineer|developer|entwickler\w*|ingenieur\w*)\s*[:\n\-–—]/i.test(input) ||
    /\d\+?\s*(?:years?|jahre?n?)\b/i.test(input) ||
    input.split(/\n|[,;•]/).filter(s => s.trim()).length >= 3;
}

const about = (label, anchor) => ({ label, to: "/about#" + anchor });
const timeline = about("Experience", "experience");
const background = about("Technical background", "skills");
const extra = about("Additional projects", "additional-projects");
const degrees = about("Education", "education");
const spoken = about("Languages", "languages");
const contact = { label: "Contact Ammar", to: "/contact" };
const project = id => ({ label: projects.find(p => p.id === id).name, to: "/projects/" + id });
const embedded = project("embedded-systems");
const tests = project("test-automation");
const vision = project("camera-localization");
const lidar = project("lidar-segmentation");
const study = project("study-assistant");
const bot = project("portfolio-assistant");

// Every link and sentence comes from the approved public portfolio. A keyword
// identifies a subject to look up. It never supplies evidence about the person.
const topic = (label, pattern, sources, en, de, status = "evidence") => ({ label, pattern, sources, en, de, status });
const catalog = [
  topic("C/C++", /\bc\s*\/\s*c\+\+|\bc\+\+(?![a-z+])|\bc\b(?=[- ]*(?:$|[.,/;:)\n]|programming|language|und\b|and\b|kenntnisse|entwicklung|development|experience|required))/i, [timeline],
    "At AVIACELL, Ammar implemented camera-based speed estimation and lane departure warnings in C/C++.",
    "Bei AVIACELL entwickelte Ammar in C/C++ kamerabasierte Verfahren zur Geschwindigkeitsmessung und Spurverlassenswarnung."),
  topic("Python", /\bpython(?:3)?\b/i, [vision],
    "At TU Dortmund he used Python to synchronize multiple cameras and triangulate object positions.",
    "An der TU Dortmund synchronisierte er mit Python mehrere Kameras und bestimmte Objektpositionen durch Triangulation."),
  topic(["Embedded systems", "Embedded-Systeme"], /\b(?:embedded|firmware|infotainment|ecus?|steuergeräte?\w*|eingebettete\w*)\b/i, [embedded],
    "He developed and tested infotainment gateway software, including power management.",
    "Er entwickelte und testete Software für ein Infotainment-Gateway einschließlich des Energiemanagements."),
  topic("Automotive", /\b(?:automotive|adas|fahrzeug\w*|automobil\w*)\b/i, [timeline],
    "His roles include driver-assistance algorithms at AVIACELL and infotainment software at e.solutions.",
    "Er arbeitete an Fahrerassistenzalgorithmen bei AVIACELL und an Infotainment-Software bei e.solutions."),
  topic("CAN", /\bCAN\b|\b[Cc][Aa][Nn][- ]?[Bb]us\b/, [timeline],
    "His AVIACELL role included CAN simulation and embedded controllers.",
    "Bei AVIACELL arbeitete er mit CAN-Simulation und Embedded-Controllern."),
  topic("CI/CD", /\b(?:ci\s*[/&-]?\s*cd|continuous (?:integration|delivery|deployment)|jenkins|build pipelines?|release pipelines?)\b/i, [tests, project("developer-tools")],
    "He built Jenkins pipelines for recurring tests, builds and releases.",
    "Er erstellte Jenkins-Pipelines für regelmäßige Tests, Builds und Releases."),
  topic(["Test automation", "Testautomatisierung"], /\b(?:test[- ]?automation|automated test\w*|qa|quality assurance|testing|(?:system|integration|regression|software)[- ]?tests?|testautomatisierung|qualitätssicherung)\b/i, [tests],
    "He co-developed system-test tooling and scheduled system, integration and regression tests in Jenkins.",
    "Er entwickelte Systemtestwerkzeuge mit und plante System-, Integrations- und Regressionstests in Jenkins."),
  topic(["Robotics", "Robotik"], /\b(?:robotics?|robots?|robotik\w*|roboter\w*)\b/i, [degrees, extra],
    `His ${education[0].degree} at TU Dortmund complements academic work on visual SLAM and robot path planning.`,
    "Er hat einen Master in Automation und Robotik von der TU Dortmund und arbeitete im Studium an Visual SLAM und Roboterpfadplanung."),
  topic(["Computer vision", "Bildverarbeitung"], /\b(?:computer vision|machine vision|image processing|bildverarbeitung|kamerabasierte\w*|multi[- ]?camera|object locali[sz]ation)\b/i, [vision, timeline],
    "He worked on multi-camera localization at TU Dortmund and camera-based driver assistance at AVIACELL.",
    "Er arbeitete an Mehrkamera-Lokalisierung an der TU Dortmund und kamerabasierter Fahrerassistenz bei AVIACELL."),
  topic(["LiDAR and perception", "LiDAR und Wahrnehmung"], /\b(?:lidar|perception|point clouds?|punktwolken?|wahrnehmung|semantic segmentation)\b/i, [lidar],
    "His Continental ADAS internship and thesis involved evaluating LiDAR segmentation across datasets.",
    "Bei Continental ADAS untersuchte er in Praktikum und Masterarbeit die LiDAR-Segmentierung über mehrere Datensätze hinweg."),
  topic("SLAM", /\bslam\b/i, [extra],
    "A TU Dortmund project used image keypoints, odometry and loop closure to map indoor spaces.",
    "Ein Studienprojekt an der TU Dortmund kombinierte Bildmerkmale, Odometrie und Schleifenschluss zur Kartierung von Innenräumen."),
  topic(["Path planning", "Pfadplanung"], /\b(?:(?:path|motion) planning|(?:pfad|bewegungs|roboterpfad)planung)\b/i, [extra],
    "His bachelor’s thesis addressed obstacle avoidance for a mobile robot.",
    "In der Bachelorarbeit untersuchte er die Hindernisvermeidung für einen mobilen Roboter."),
  topic("ROS 2", /\b(?:ros[- ]?2|robot operating system 2)\b/i, [background],
    "ROS is listed in his background. The version and commercial use need confirmation.",
    "ROS ist im technischen Profil aufgeführt. Version und beruflicher Einsatz sind zu klären.", "confirm"),
  topic("ROS", /\b(?:ros|robot operating system)\b(?![- ]?2)/i, [background],
    "The technical profile lists ROS. Ask about the project, version and scope.",
    "Das technische Profil nennt ROS. Projekt, Version und Umfang sind zu klären.", "related"),
  topic(["Machine learning", "Maschinelles Lernen"], /\b(?:ml|machine learning|deep learning|maschinelle\w* lernen|neural networks?|neuronale\w* netze?)\b/i, [lidar],
    "He trained and evaluated a 3D U-Net during his Continental ADAS thesis.",
    "In seiner Masterarbeit bei Continental ADAS trainierte und evaluierte er ein 3D U-Net."),
  topic(["Applied AI", "Angewandte KI"], /\b(?:ai|ki|llms?|artificial intelligence|künstliche intelligenz|openai|gradio|chatbots?)\b/i, [bot],
    "He built an independent Python résumé assistant with the OpenAI API.",
    "Als eigenes Projekt entwickelte er einen Python-Lebenslaufassistenten mit der OpenAI API."),
  topic(["Web development", "Webentwicklung"], /\b(?:full[- ]?stack|front[- ]?end|web development|webentwicklung|next\.?js|typescript|supabase)\b/i, [study],
    "His independent myStudyDreams app uses Next.js, TypeScript and Supabase for its profile workflow.",
    "Seine eigene Anwendung myStudyDreams nutzt Next.js, TypeScript und Supabase für die Profilverwaltung."),
  topic("Backend", /\b(?:fastapi|back[- ]?end|api development|api-entwicklung)\b/i, [bot],
    "This independent project uses an authenticated FastAPI endpoint in Docker.",
    "Dieses eigene Projekt nutzt einen authentifizierten FastAPI-Endpunkt in Docker."),
  topic("DevOps", /\b(?:devops|site reliability|sre)\b/i, [project("developer-tools")],
    "He built Jenkins delivery pipelines. Production infrastructure ownership needs confirmation.",
    "Er erstellte Jenkins-Pipelines für Builds und Releases. Die Verantwortung für Produktivinfrastruktur ist zu klären.", "related"),
  topic("Kubernetes", /\b(?:kubernetes|k8s)\b/i, [background],
    "Docker is documented as a professional tool. Kubernetes experience needs separate confirmation.",
    "Docker ist als berufliches Werkzeug belegt. Erfahrung mit Kubernetes ist gesondert zu klären.", "confirm"),
  topic("AUTOSAR", /\bautosar\b/i, [embedded],
    "He has worked on gateway software. Confirm any AUTOSAR work separately.",
    "Er arbeitete an Gateway-Software. Die Arbeit mit AUTOSAR ist gesondert zu klären.", "confirm"),
  topic("ISO 26262", /\biso[- ]?26262\b/i, [embedded],
    "He tested device behavior. A role under ISO 26262 needs confirmation.",
    "Er testete das Geräteverhalten. Eine Tätigkeit nach ISO 26262 ist zu klären.", "confirm"),
  topic(["German", "Deutsch"], /\b(?:german|deutsch\w*)\b/i, [spoken],
    `His public language profile lists ${languages[1].replace(" · ", " as ")}.`, "Laut Sprachprofil hat er ein B1-Zertifikat in Deutsch."),
  topic(["English", "Englisch"], /\b(?:english|englisch\w*)\b/i, [spoken],
    "His public profile lists business-fluent English.", "Sein Profil nennt verhandlungssicheres Englisch."),
];

// Fixed names are the only unverified requirements we can display. Unknown
// free text (which might be a client name, email or instruction) stays out.
function exact(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "iu");
}
const otherTools = [...new Set(skills.flatMap(group => group.tools).concat(professionalTools))]
  .filter(name => !catalog.some(entry => entry.pattern.test(name)))
  .map(name => professionalTools.includes(name)
    ? topic(name, exact(name), [background], `His CV lists ${name} as a professional tool.`,
      `Sein Lebenslauf nennt ${name} als beruflich eingesetztes Werkzeug.`)
    : topic(name, exact(name), [background], `His technical background lists ${name}. Ask about recent practical use.`,
      `Sein technisches Profil nennt ${name}. Der aktuelle Praxiseinsatz ist zu klären.`, "related"));
const checkSeparately = [
  "AWS", "Azure", "GCP", "Terraform", "Ansible", "GitLab CI", "GitHub Actions", "MLOps",
  "Java", "JavaScript", "C#", "Rust", "Golang", "Qt", "CUDA", "TensorRT", "Yocto", "QNX", "RTOS",
  "HIL", "CANoe", "CANalyzer", "ASPICE", "Automotive SPICE", "MISRA", "ISTQB", "ISO 21434", "Scrum",
].map(name => topic(name, exact(name), [contact],
  `The public profile does not establish experience with ${name}.`,
  `Das öffentliche Profil belegt keine Erfahrung mit ${name}.`, "confirm"));

// A newly approved skill or certificate can be recognized by its public
// name. Do not equate an incidental mention in a project with proficiency.
function approvedTopics(updates) {
  if (!validUpdates({ schemaVersion: 1, entries: updates })) return [];
  return updates.filter(row => row.kind === "skill" || row.kind === "certificate").flatMap(row => {
    const names = [row.en, row.de].map(value => value.split(" · ")[0]).map(
      name => name.length >= 2 && name.length <= 60 ? name : "");
    const labels = names.filter(Boolean);
    if (!labels.length) return [];
    const patterns = labels.map(exact);
    const pattern = { test: text => patterns.some(p => p.test(text)) };
    return [topic([names[0] || names[1], names[1] || names[0]], pattern, [cvSource],
      row.en || row.de, row.de || row.en, row.kind === "skill" ? "related" : "evidence")];
  });
}

const german = /\b(?:wir|unser\w*|dein\w*|ihr\w*|und|oder|für|mit|kenntnisse\w*|berufserfahrung|erfahrung\w*|aufgaben|anforderungen|entwickler\w*|softwareentwickler\w*|ingenieur\w*|zertifikat\w*|stelle\w*|jahre?n?|erforderlich|mindestens|robotik|testautomatisierung|bildverarbeitung|deutsch\w*|englisch\w*)\b/i;
const explicitLevel = /\b(?:a[12]|b[12]|c[12]|fluent\w*|native|business fluent|fließend\w*|verhandlungssicher\w*|muttersprach\w*|sehr gut\w*|advanced|proficien\w*)\b/i;
const duration = /\b(?:\d+|one|two|three|four|five|ten|mehrere\w*|ein|zwei|drei|vier|fünf|zehn)\+?[- ]*(?:years?|yrs?|months?|jahre?\w*|monate?\w*|jährig\w*)\b|(?:mehr|lang)jährig/i;
const precise = /\b(?:expert\w*|mastery|advanced|proficien\w*|senior|certified|certification|zertifizier\w*|fundierte\w*|tiefgehende\w*|ausgezeichnete\w*)\b/i;
const commercial = /\b(?:production|commercial|professional(?:ly)?|industry experience|berufserfahrung|berufliche\w*|produktiv\w*|industrielle\w*|kommerziell\w*)\b/i;
const isNegated = line => /\b(?:without|no|neither|kein\w*|ohne)\b|\b(?:not|nicht)\b(?! (?:only|nur)\b)/i.test(line);
function qualifier(entry, clause) {
  if (duration.test(clause)) return ["Confirm the required duration.", "Die geforderte Dauer ist zu klären."];
  if (entry.sources.includes(spoken)) {
    if (!explicitLevel.test(clause)) return null;
    if (entry.label[0] === "German" && /\b(?:a[12]|b1)\b/i.test(clause) && !/\b(?:b2|c[12]|fluent|native|fließend|verhandlungssicher)\b/i.test(clause)) return null;
    return ["Confirm the requested language level.", "Das geforderte Sprachniveau ist zu klären."];
  }
  if ((entry.label === "C/C++" && /c\+\+\s*\d+/i.test(clause)) || (entry.label === "Python" && /python\s*\d+/i.test(clause))) {
    return ["Confirm the requested version.", "Die geforderte Version ist zu klären."];
  }
  if (precise.test(clause)) return ["Confirm the required qualification or depth.", "Die geforderte Qualifikation oder Tiefe ist zu klären."];
  if (commercial.test(clause) && !entry.sources.some(s => s === timeline || s === tests || s === embedded) &&
      !professionalTools.includes(entry.label)) {
    return ["Confirm professional use.", "Der berufliche Einsatz ist zu klären."];
  }
  return null;
}

// A duration can apply to a list. Carry it forward after “5 years in C++”
// or back from a standalone “5 years minimum”, without moving the skills
// themselves between clauses.
function listClauses(sentence) {
  const clauses = sentence.split(/,|\s+(?=with no\b|ohne\b)|\b(?:and|und)\s+(?=(?:\d|no\b|kein|commercial|beruflich|professional|expert|deutsch|englisch|german|english))/i)
    .map(clause => clause.trim())
    .filter(clause => clause && !isNegated(clause));
  const last = clauses.at(-1) || "";
  const tail = last.replace(duration, "").trim();
  let span = /^(?:at least|minimum|minimum of|at a minimum|experience|of experience|mindestens|erfahrung|berufserfahrung)?\.?$/i.test(tail)
    ? last.match(duration)?.[0] : "";
  return clauses.map(clause => {
    const own = clause.match(duration)?.[0];
    if (own) span = own;
    else if (/\b(?:german|english|deutsch\w*|englisch\w*|optional|preferred|idealerweise|nice to have)\b/i.test(clause)) span = "";
    return !own && span ? clause + " " + span : clause;
  });
}

function requirements(input) {
  return input.normalize("NFKC").replace(/[–—‐‑]/g, "-")
    .replace(/https?:\/\/\S+|(?:^|\s)\S+@\S+/gi, " ")
    .split(/[;\n•!?]+|\.\s+|\b(?:but|aber|jedoch|however)\b/i)
    .filter(sentence => !(/^\s*(?:no|neither|kein\w*)\b/i.test(sentence) && /\b(?:required|necessary|nötig|erforderlich)\s*\.?$/i.test(sentence)))
    .flatMap(listClauses);
}

function interviewQuestion(label, entry, clause, de) {
  if (entry.sources.includes(spoken)) return de
    ? `Für welche Aufgaben nutzen Sie ${label} im Berufsalltag und welches Niveau können Sie nachweisen?`
    : `How do you use ${label} at work, and what level can you document?`;
  if (label === "ROS 2" || label === "ROS") return de
    ? "Welche ROS-Versionen haben Sie genutzt und in welchem Umfeld liefen die Systeme?"
    : "Which ROS versions have you used, and did any of those systems run in production?";
  if (duration.test(clause)) return de
    ? `Wie lange und in welchen Projekten haben Sie mit ${label} gearbeitet?`
    : `How long have you worked with ${label}, and on which projects?`;
  return de
    ? `Welche praktische Erfahrung haben Sie mit dem Thema „${label}“?`
    : `What practical experience do you have with ${label}?`;
}

export function matchJob(text, updates = []) {
  const input = typeof text === "string" ? text.slice(0, JOB_LIMIT) : "";
  const language = german.test(input) ? "de" : "en";
  const de = language === "de";
  const subjects = [...catalog.filter(t => t.status === "evidence"), ...approvedTopics(updates),
    ...catalog.filter(t => t.status !== "evidence"), ...otherTools, ...checkSeparately];
  const found = new Map();
  for (const clause of requirements(input)) {
    for (const entry of subjects) {
      if (!entry.pattern.test(clause)) continue;
      const label = Array.isArray(entry.label) ? entry.label[de ? 1 : 0] : entry.label;
      const key = label.toLowerCase();
      const prior = found.get(key);
      // A repeated requirement must not hide a limitation such as a minimum
      // number of years. Prefer approved facts over generic confirmation rows.
      if (prior && (prior.status === "confirm" || entry.sources.includes(contact))) continue;
      const caution = entry.status !== "confirm" && qualifier(entry, clause);
      if (prior && !caution) continue;
      const status = caution ? "confirm" : entry.status;
      const detail = entry[language] + (caution ? " " + caution[de ? 1 : 0] : "");
      const row = { label, status, detail, sources: entry.sources };
      if (status !== "evidence") row.interview = interviewQuestion(label, entry, clause, de);
      found.set(key, row);
    }
  }
  return { language, rows: [...found.values()] };
}
