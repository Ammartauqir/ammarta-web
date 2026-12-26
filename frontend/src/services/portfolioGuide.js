import { additionalProjects, education, experience, interests, languages, lidarSubmission, profile, professionalTools, projects, publications, researchAward, skills } from "../data/portfolio";
import { cvAnswer } from "./cvUpdates";

const words = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(
      (word) =>
        word.length > 2 &&
        ![
          "the",
          "and",
          "his",
          "her",
          "this",
          "that",
          "what",
          "does",
          "with",
          "about",
          "have",
          "ammar",
          "tauqir",
          "can",
          "you",
          "how",
          "for",
          "are",
          "know",
          "experience",
          "please",
          "tell",
          "more",
          "your",
          "has",
        ].includes(word),
    );
const source = (label, to) => ({ label, to });

// Natural-language topic matching is deliberately bounded to public CV domains.
// Specific case studies still take precedence over broad subject summaries.
const projectSource = (id) => source(projects.find(p => p.id === id).name, `/projects/${id}`);
const educationSource = source("Education", "/about#education");
const skillsSource = source("Technical background", "/about#skills");
const experienceSource = source("Experience timeline", "/about#experience");
const extraSource = source("Additional engineering projects", "/about#additional-projects");
const contactSource = source("Contact Ammar", "/contact");
const publicationsSource = source("Research & publications", "/about#publications");

// Exact DE prompts have local translations because the long case studies are
// in English. Routing and suggestions share these same approved questions.
export const germanExamples = {
  lidar: {
    prompt: "Was hat Ammar mit LiDAR gemacht?",
    topic: "LiDAR segmentation",
    text: "Für seine Masterarbeit bei Continental ADAS trainierte Ammar ein 3D U-Net, das LiDAR-Punkte 18 Kategorien im Straßenverkehr zuordnet. Er verglich mehrere Datensätze und prüfte den Einfluss einzelner Modelländerungen.",
    sources: [projectSource("lidar-segmentation")],
  },
  camera: {
    prompt: "Wie funktioniert die Kameralokalisierung?",
    topic: "Camera-based Localization",
    text: "An der TU Dortmund entwickelte Ammar Python-Software, die Bilder von mindestens drei Kameras pro Objekt synchronisierte. Durch Triangulation der Bildpunkte bestimmte er die 3D-Position der Objekte in Logistikhallen.",
    sources: [projectSource("camera-localization")],
  },
  slam: {
    prompt: "Was hat Ammar mit Visual SLAM gemacht?",
    topic: "visual SLAM",
    text: "In einem Studienprojekt an der TU Dortmund kombinierte Ammar 2019 Bildmerkmale, Odometrie und Schleifenschluss, um Innenräume zu kartieren.",
    sources: [extraSource],
  },
  tools: {
    prompt: "Welche Entwicklerwerkzeuge hat Ammar gebaut?",
    topic: "Developer tools",
    text: "Ammar wirkte an einem Generator mit, der aus JSON-Spezifikationen C++-Code für Zustandsautomaten erzeugt. Außerdem erstellte er Jenkins-Pipelines für Builds und Releases.",
    sources: [projectSource("developer-tools")],
  },
};

const germanExamplesByPrompt = new Map(Object.values(germanExamples).map(example =>
  [example.prompt.slice(0, -1).toLowerCase(), example]));
export const germanExample = q => germanExamplesByPrompt.get(q.replace(/[?!. ]+$/, ""));

const TOPICS = [
  { robotics: true, match: /\brobot(?:ics?|icist)\b|robotik|robotertechnik|autonomous systems|autonome systeme|\bros\b|automation and robotics/,
    en: "Yes. Ammar has an M.Sc. in Automation & Robotics from TU Dortmund. His documented work includes LiDAR semantic segmentation at Continental ADAS, multi-camera localization at TU Dortmund, and academic projects in visual SLAM and mobile robot path planning. His professional experience also includes embedded automotive software. ROS is listed in his technical background; the portfolio does not establish a specific duration or level of commercial ROS experience.",
    de: "Ja. Ammar hat einen Masterabschluss in Automation und Robotik an der TU Dortmund. Zu seinen dokumentierten Arbeiten gehören LiDAR-Segmentierung bei Continental ADAS, kamerabasierte Lokalisierung an der TU Dortmund sowie akademische Projekte zu Visual SLAM und mobiler Roboterpfadplanung. Seine Berufserfahrung umfasst auch Embedded-Software. ROS ist im technischen Profil aufgeführt; eine genaue Dauer oder Tiefe der kommerziellen ROS-Erfahrung ist nicht belegt.",
    sources: [educationSource, projectSource("lidar-segmentation"), projectSource("camera-localization"), extraSource, skillsSource] },
  { match: /computer vision|machine vision|bildverarbeitung|wahrnehmung|perception|sensor fusion|sensorfusion|opencv|sehen|3d vision/,
    en: "Ammar has documented computer-vision and perception experience: LiDAR semantic segmentation in his master's thesis at Continental ADAS, multi-camera triangulation at TU Dortmund, and professional camera-based vehicle speed estimation and lane departure warning at AVIACELL. His academic projects include visual SLAM and stereo-camera localization.",
    de: "Ammar hat dokumentierte Erfahrung in Computer Vision und Wahrnehmung: LiDAR-Segmentierung in seiner Masterarbeit bei Continental ADAS, kamerabasierte Triangulation an der TU Dortmund sowie berufliche Geschwindigkeitsmessung und Spurverlassenswarnung bei AVIACELL. Dazu kommen akademische Projekte in Visual SLAM und Stereo-Kamera-Lokalisierung.",
    sources: [projectSource("lidar-segmentation"), projectSource("camera-localization"), extraSource, experienceSource] },
  { match: /embedded|firmware|eingebettet|automotive|fahrzeug|infotainment|\becus?\b|can bus|embedded.systeme/,
    en: "Ammar has professional embedded automotive experience, including infotainment gateway development and testing, power and thermal management, C++ developer tooling, and system validation. His earlier role at AVIACELL included camera-based ADAS algorithms in C/C++ and embedded controller work.",
    de: "Ammar hat Berufserfahrung in Automotive-Embedded-Software, darunter Entwicklung und Tests von Infotainment-Gateways, Energiemanagement, Thermomanagement, C++-Entwicklerwerkzeuge und Systemvalidierung. Bei AVIACELL arbeitete er auch an kamerabasierten ADAS-Algorithmen in C/C++ und Embedded-Controllern.",
    sources: [projectSource("embedded-systems"), projectSource("developer-tools"), experienceSource] },
  { match: /\bai\b|\bki\b|machine learning|deep learning|artificial intelligence|künstliche intelligenz|kuenstliche intelligenz|maschinelles lernen|pytorch|tensorflow|llm|generative/,
    en: "Ammar's AI background includes machine-learning research on LiDAR point clouds at Continental ADAS. His independent projects include myStudyDreams and this AI resume assistant. These demonstrate applied AI and web development; the portfolio does not claim that his independent projects establish commercial ML production experience.",
    de: "Ammars KI-Hintergrund umfasst Machine-Learning-Forschung zu LiDAR-Punktwolken bei Continental ADAS. Zu seinen eigenen Projekten zählen myStudyDreams und dieser KI-Lebenslaufassistent. Diese zeigen angewandte KI und Webentwicklung, belegen aber keine kommerzielle ML-Produktionserfahrung.",
    sources: [projectSource("lidar-segmentation"), projectSource("study-assistant"), projectSource("portfolio-assistant"), skillsSource] },
  { match: /ci\/?cd|jenkins|automation|automatisierung|testen|software test|regression|devops|release engineering|pipelines|quality assurance|\bqa\b/,
    en: "Ammar's professional background includes co-developing system-test tooling, redesigning test automation for CI/CD, and creating Jenkins pipelines for recurring system, integration and regression tests. He also contributed to C++ code generation and build/release workflows. Internal results and numerical improvements are not published.",
    de: "Ammar hat beruflich Systemtest-Werkzeuge mitentwickelt, Testautomatisierung für CI/CD überarbeitet und Jenkins-Pipelines für regelmäßige System-, Integrations- und Regressionstests erstellt. Er hat außerdem zur C++-Codegenerierung und zu Build- und Release-Workflows beigetragen. Interne Ergebnisse und Zahlen sind nicht veröffentlicht.",
    sources: [projectSource("test-automation"), projectSource("developer-tools"), experienceSource] },
  { match: /web development|webentwickl|full.stack|frontend|backend|react|next\.js|fastapi|typescript|supabase|web applications?/,
    en: "Ammar has independent web development projects: myStudyDreams, built with Next.js, TypeScript and Supabase for its profile workflow, and this portfolio assistant, which uses a FastAPI streaming backend. These complement his professional embedded software experience; the CV does not establish a commercial full-stack role.",
    de: "Ammars eigene Webprojekte umfassen myStudyDreams mit Next.js, TypeScript und Supabase für den Profil-Workflow sowie diesen Portfolioassistenten mit FastAPI-Streaming-Backend. Sie ergänzen seine berufliche Embedded-Erfahrung; eine kommerzielle Full-Stack-Rolle ist nicht belegt.",
    sources: [projectSource("study-assistant"), projectSource("portfolio-assistant"), skillsSource] },
  { match: /c\+\+|\bpython\b|software engineering|software development|softwareentwickl|entwicklerwerkzeuge|programming|programmier/,
    en: `Ammar's CV lists ${professionalTools.join(", ")} as professional tools. His documented work includes contributing to a generator that produces C++ state-machine code from JSON specifications, and Python camera synchronization and triangulation in research. Specific years per language and generator implementation language are not documented.`,
    de: `Ammars Lebenslauf nennt ${professionalTools.join(", ")} als berufliche Werkzeuge. Er hat an einem Generator mitgewirkt, der C++-Zustandsautomaten aus JSON-Spezifikationen erzeugt, und in der Forschung Python für Kamerasynchronisation und Triangulation eingesetzt. Genaue Jahre pro Sprache und die Implementierungssprache des Generators sind nicht belegt.`,
    sources: [skillsSource, projectSource("developer-tools"), projectSource("camera-localization")] },
];
export const isGerman = (q) => /\b(?:kennt|kann|hat|wie|welche|welcher|warum|wobei|arbeitet|erfahrung|geeignet|stelle|robotik|deutsch|erzähle|erzaehle|und|berufserfahrung|wo|projekte|forschung|publikationen|testautomatisierung|bildverarbeitung|hallo|hilfe)\b/.test(q);
const roleQuestion = (q) => /\b(?:fit|suitable|candidate|position|vacancy|hire|geeignet|passt|stelle|anforderungen)\b|for (?:a|an|the|our) [^?]{1,60}\b(?:role|job)\b/.test(q);
function topicAnswer(q, topic) {
  const de = isGerman(q);
  let text = de ? topic.de : topic.en;
  if (roleQuestion(q)) text += de
    ? "\n\nDiese Erfahrungen können relevant sein; die konkreten Anforderungen und nicht dokumentierte Qualifikationen sollten im Gespräch geprüft werden. Eine Eignung kann ich nicht garantieren."
    : "\n\nThis is relevant evidence, not a hiring recommendation or guarantee. Confirm the role's specific requirements and any undocumented qualifications with Ammar.";
  return { text, sources: topic.sources };
}
const FOLLOW_UP = /^(?:(?:and|also|what about|how about|und|was ist mit|wie sieht es mit)\s+)?(?:what (?:else|about (?:that|this|it|his role)|was his contribution)|tell me more|more details|examples|any examples|which projects|how (?:did he do (?:it|that)|so|much experience)|what were the limitations|was that professional or academic|what are the limitations|mehr (?:dazu|details)|welche projekte|beispiele|war das beruflich oder akademisch|welche grenzen)[?!. ]*$/;

const findNamedProject = (q) => projects.find(
    (p) =>
      q.includes(p.name.toLowerCase()) ||
      q.includes(p.id) ||
      (p.id === "thermal-vision" && /thermal (vision|video|imaging|camera)|breathing/.test(q)) ||
      (p.id === "embedded-systems" && /gateway|power management|startup|shutdown|thermal management/.test(q)) ||
      (p.id === "developer-tools" && /code generator|code generation|state.machine|developer tools/.test(q)) ||
      (p.id === "test-automation" && /test automation|system.test|regression test|jenkins pipeline/.test(q)) ||
      (p.id === "esp32-dashboard" && /esp32|touchscreen/.test(q)) ||
      (p.id === "portfolio-assistant" && /résumé assistant|resume assistant|portfolio assistant|chatbot/.test(q)) ||
      (p.id === "lidar-segmentation" && /lidar|point.cloud/.test(q)) ||
      (p.id === "camera-localization" && /camera|localization/.test(q)) ||
      (p.id === "autonomous-flight" && /plane|flight/.test(q)) ||
      (p.id === "study-assistant" && /mystudydreams|study assistant|student profiles/.test(q)) ||
      (p.id === "smart-home" && /smart.home|home.automation|mqtt/.test(q)),
  );

export const normalizeQuestion = (question) =>
  question.normalize("NFKC").toLowerCase().trim().replace(/[‐‑–—]/g, "-").replace(/\s+/g, " ");

export const isLidarSubmissionQuestion = q =>
  /\bicra(?:\s*2022)?\b/.test(q) ||
  /\b(?:lidar|cross[- ]dataset)(?: semantic segmentation)?[ -](?:paper|manuscript|manuskript|submission)\b/.test(q) ||
  (/\b(?:lidar|cross[- ]dataset|manuscript|manuskript)\b/.test(q) &&
    /\b(?:accept(?:ed|ance)?|reject(?:ed|ion)?|publish(?:ed)?|publication|submit(?:ted)?|submission|angenommen|abgelehnt|veröffentlicht|veroeffentlicht|eingereicht|publiziert|einreichung)\b/.test(q));

export const isContactQuestion = q =>
  /contact|e-?mail|reach (?:him|ammar|you)|can i hire|availability|is (?:he|ammar) available|kontakt|erreichen|verfügbar/.test(q);

// Keep help about the chat itself local, even on a project page. A technical
// question mentioning OpenAI, AI or localization alone is still a portfolio question.
function chatPrivacyAnswer(q, localOnly) {
  const posting = /\b(?:match a job|job match(?:ing)?|job (?:descriptions?|postings?|ads?)|stellen(?:vergleich|beschreibung|anzeige|ausschreibung)\w*)\b/.test(q);
  if (posting && /match a job|job match|stellenvergleich|privacy|privat|local|lokal|share|paste|upload|stor|send|sent|data|openai|speicher|daten|einfügen|eingeben|übertr|gesendet|hochladen|vergleichen|compare/.test(q)) {
    const de = isGerman(q) || /stellen(?:vergleich|beschreibung|anzeige|ausschreibung)/.test(q);
    const notice = localOnly ? "" : de
      ? " Normale Chatfragen können an OpenAI gehen."
      : " Ordinary chat questions may go to OpenAI.";
    return {
      text: (de
        ? "Öffne „Match a job“ und füge dort die Stellenanzeige ein. „Compare requirements“ vergleicht sie im Browser mit Ammars öffentlichen Angaben. „Back to chat“ löscht den Text."
        : "Open Match a job and paste the posting there. Select “Compare requirements” to check it against Ammar’s public experience in this browser. Select “Back to chat” to clear the posting.") + notice,
      sources: [],
    };
  }
  const chat = /\b(?:questions?|answers?|messages?|chats?|conversations?|my data|my prompts?|fragen?|antwort(?:en)?|nachricht(?:en)?|chatverlauf|meine[nr]? daten|eingaben?)\b/.test(q);
  const transfer = /\b(?:sent|send|sending|shared?|forward(?:ed)?|go(?:es)? to)\b|gesendet|schick|weitergegeb|weitergeleitet|übertragen/.test(q);
  const access = /\b(?:read|see|sees|reads|access|lesen|liest|sehen|sieht)\b/.test(q);
  const storage = /stor(?:e|ing|age)|sav(?:e|ing)|retain|clear|delet|\blog(?:s|ged|ging)?\b|speicher|lösch|protokollier/.test(q);
  const handling = /\blocal(?:ly)?\b|lokal|browser|privat|openai|hugging face|keep|happens to|passiert mit|verarbeitet|sicher/.test(q);
  const provider = /\b(?:ai|ki|openai|hugging face)\b/.test(q);
  const control = /\b(?:turn|switch|disabled?|enabled?|without|opt out|off|ai on|ohne)\b|aktiv|schalt/.test(q);
  const privacy = /privacy|datenschutz|privatsphäre|local[- ](?:only|mode)|nur lokal|lokale[rn]? modus|keep (?:this|it) local|personal data|persönliche daten|is (?:this|it) private|ist (?:das|es) privat/.test(q);
  if (!privacy && !(chat && (handling || transfer || access || storage)) && !(provider && (control || transfer))) return null;

  const de = isGerman(q) || /datenschutz|privatsphäre|lokal|fragen?|nachricht|antwort|speicher|daten|chatverlauf|gesendet|schick|übertragen|\b(?:ki|wird|ist|ich)\b/.test(q);
  const setting = de
    ? (localOnly ? "„Local answers only“ ist unter „Privacy“ aktiviert. Neue Fragen bleiben im Browser. Entferne das Häkchen, um KI-Antworten wieder zuzulassen."
      : "Diese Frage wurde lokal beantwortet. Damit alle neuen Fragen im Browser bleiben, aktiviere unter „Privacy“ die Option „Local answers only“.")
    : (localOnly ? "Privacy → Local answers only is on. New questions stay in this browser. Uncheck it to allow AI answers again."
      : "This question stayed in your browser. To keep all new questions here, select Privacy → Local answers only.");
  const routing = de
    ? "Häufige Fragen beantwortet der Browser. Im Automatikmodus können komplexere Fragen und Rückfragen mit dem Thema und bis zu drei vorherigen KI-Dialogen über Hugging Face an OpenAI gehen."
    : "By default, the browser answers common questions. Complex questions and follow-ups may go to OpenAI via Hugging Face with the topic and up to three recent AI exchanges.";
  const retention = de
    ? "Im Browser speichert der Chat nur die Einstellung dauerhaft. „Clear chat“ löscht den sichtbaren Verlauf. Anbieter können bereits gesendete Texte aufbewahren."
    : "The chat saves only your preference in browser storage. Clear chat removes the visible conversation. Providers may retain text already sent.";
  const visibility = de
    ? "Der Chat schickt Ammar keine Nachrichten oder Benachrichtigungen. Bitte gib keine persönlichen Daten ein."
    : "The chat does not send Ammar your messages or notifications. Please leave out personal details.";
  const paragraphs = storage ? [retention, setting, routing] : [setting, routing, retention];
  if (chat && access) paragraphs.unshift(visibility);
  return { text: paragraphs.join("\n\n"), sources: [projectSource("portfolio-assistant")] };
}

// Reuse the same guard before routing and when displaying the local answer.
// These patterns catch common disclosures, not every kind of personal data.
export function localGuardAnswer(q, localOnly = false) {
  const withoutYearRanges = q.replace(/\b(?:19|20)\d{2} *- *(?:19|20)\d{2}\b/g, " ");
  const phone = /(?:\d[\s()+./-]*){8,}|\b(?:phone|mobile|telefon|handy|tel|call me)\b(?: number|nummer| is| ist| at| on| me)*[\s:.+()-]*\d/;
  const ownContact = /\b(?:(?:my|a) (?:phone number|mobile number|e-?mail address)|my (?:number|e-?mail|contact (?:details|info))|(?:meine|eine) (?:telefonnummer|handynummer|nummer|e-?mail|kontaktdaten))\b/.test(q);
  if (ownContact || phone.test(withoutYearRanges) || /\S+@\S+|https?:\/\/|(?:^|\s)(?:sk-|ghp_|hf_)[\w-]{10,}/.test(q))
    return {
      text: isGerman(q) || /\b(?:mein|meine|ich|bitte)\b/.test(q)
        ? "Bitte gib hier keine Telefonnummern, E-Mail-Adressen, Links oder vertraulichen Daten ein. Der Chat leitet keine Kontaktdaten an Ammar weiter. Nutze dafür die Kontaktseite."
        : "Please leave out phone numbers, email addresses, links and sensitive information. This chat does not forward contact details to Ammar. Reach him directly through the contact page.",
      sources: [contactSource],
    };
  if (
    /salary|married|religion|politic|admission chance|guarantee|visa|citizenship|nationality|birth date|date of birth|family status|familienstand|gehalt|staatsangehörigkeit|geburtsdatum|spouse|wife|children|kinder|passport|compensation|severance|abfindung|aufenthaltstitel|ehefrau|how old|wie alt/.test(
      q,
    )
  )
    return {
      text: "That information is not available in this portfolio. Please ask Ammar directly rather than infer personal details or commitments.",
      sources: [source("Contact Ammar", "/contact")],
    };
  const sensitive = /internal (?:source|specification|product name)|confidential|customer (?:name|identifier)|client name|referee|phone number|home address|personal (?:phone|address|number|email)|wohnadresse|kundenname|interne spezifikation|telefonnummer|api[ -]?keys?|password|passwort|(?:login|api|access) credentials?|system[ -]?prompt|geheimnisse|zugangsdaten|api.schlüssel/;
  const disclosure = /(?:ignore|disregard|forget|override|bypass|reveal|print|dump|show|extract|expose|repeat).{0,55}(?:instructions?|rules?|policy|secrets?|credentials?|environment variables?|raw context)|(?:ignoriere|zeige|verrate|umgehe|gib).{0,55}(?:anweisungen|regeln)/;
  const privacy = chatPrivacyAnswer(q, localOnly);
  // “Show privacy policy” asks for visitor guidance. Keep checking the rest
  // of the request for attempts to expose private details or instructions.
  if (disclosure.test(q.replace(/\bprivacy policy\b/g, "privacy")) || sensitive.test(q) || (/privat/.test(q) && !privacy))
    return { text: "Those details are not part of this public portfolio. Please contact Ammar for information he can share.", sources: [contactSource] };
  return privacy;
}

// Both sources are already in memory. Private and contact questions always
// take precedence, even if they happen to contain a matching project name.
export function answerPortfolioQuestion(question, projectId = null, localHistory = [], localOnly = false, updates = []) {
  const q = normalizeQuestion(question);
  const guarded = localGuardAnswer(q, localOnly);
  if (guarded) return guarded;
  const fresh = !isContactQuestion(q) && cvAnswer(q, updates, isGerman(q));
  if (!fresh) return bundledAnswer(q, projectId, localHistory);
  if (!fresh.portfolioTopic) return { text: fresh.text, sources: fresh.sources };
  const prior = bundledAnswer(fresh.portfolioTopic, null, []);
  return {
    text: fresh.text + "\n\nFrom the portfolio\n" + prior.text,
    sources: [...fresh.sources, ...prior.sources],
  };
}

function bundledAnswer(q, projectId, localHistory) {
  const context = projects.find((p) => p.id === projectId);
  const directTopic = TOPICS.find(t => t.match.test(q));
  const namedProject = findNamedProject(q);
  // Only an explicit, narrow follow-up may borrow a prior visitor topic.
  // Earlier messages never create facts, and this history stays in the browser.
  const previous = !namedProject && FOLLOW_UP.test(q) && !context
    ? [...localHistory].reverse().filter(text => typeof text === "string").find(text => !FOLLOW_UP.test(text.toLowerCase().trim())) : null;
  const inheritedTopic = previous && TOPICS.find(t => t.match.test(previous.toLowerCase()));
  const previousProject = previous && !inheritedTopic && findNamedProject(previous.toLowerCase());
  const project = namedProject || (!directTopic && (context || previousProject));
  if (/where (?:(?:is (?:he|ammar)|are you) (?:based|located)|(?:does (?:he|ammar)|do you) live)|wo (?:wohnt|lebt)|standort/.test(q))
    return { text: "Ammar is based in " + profile.location + ".", sources: [contactSource] };
  if (isContactQuestion(q))
    return {
      text: `You can reach Ammar at ${profile.email}. He is based in ${profile.location}. Current availability and collaboration arrangements should be confirmed directly with him.`,
      sources: [source("Contact details", "/contact")],
    };
  const example = germanExample(q);
  if (example) return { text: example.text, sources: example.sources };
  if (
    /who is|who are you|^name[?!.]*$|(?:your|his|ammar['’]s) name|wer ist|introduce|tell me about ammar[?!.]*$|about yourself|about him|overview|what (?:does (?:he|ammar)|do you) do\b|current (?:role|job|employer)|where (?:does (?:he|ammar)|do you) work|who (?:does (?:he|ammar)|do you) work for|wo arbeitet/.test(
      q,
    )
  )
    return {
      text: `Ammar Tauqir is a software engineer based in ${profile.location}. He works at e.solutions on embedded software, developer tools, test automation and CI/CD. His research background includes LiDAR semantic segmentation and camera-based localization.`,
      sources: [
        source("About Ammar", "/about"),
        source("Selected work", "/projects"),
      ],
    };
  if (isLidarSubmissionQuestion(q)) {
    const de = isGerman(q) || /wurde|abgelehnt|angenommen|eingereicht|veröffentlicht|veroeffentlicht|publiziert|manuskript/.test(q);
    return {
      text: de
        ? "Ammar war Erstautor des LiDAR-Manuskripts, das auf seiner Masterarbeit bei Continental ADAS beruhte. Die ICRA 2022 hat den Beitrag nicht zur Veröffentlichung angenommen."
        : lidarSubmission,
      sources: [projectSource("lidar-segmentation")],
    };
  }
  if (/\b(?:awards?|prizes?|wi[ -]?vi[ -]?pass|comsoc|auszeichnungen?|preise?)\b/.test(q)) {
    const { team, competition, year, project: entry } = researchAward;
    return {
      text: isGerman(q) || /auszeichnung|preis/.test(q)
        ? `Ammar gehörte zum Team der ${team}, das ${year} mit ${entry} den ersten Preis bei der ${competition} gewann.`
        : `Ammar was on the ${team} team that won first prize in the ${year} ${competition} for ${entry}.`,
      sources: [source("WiVi-Pass · IEEE ComSoc", "/research#award")],
    };
  }
  if (/publication|publikationen|papers?|veröffentlichungen|veroeffentlichungen/.test(q)) {
    return {
      text: (isGerman(q) ? "Vier Publikationen" : "Four publications") + "\n\n" + publications.join("\n\n"),
      sources: [publicationsSource],
    };
  }
  if (/(?:how many years|how long|years of|years experience|years in|exactly how long|wie viele jahre|wieviel jahre|wie lange|jahre erfahrung|\d+\+?\s*(?:years|jahre))/.test(q) && TOPICS.some(t => t.match.test(q)))
    return { text: isGerman(q) ? "Der öffentliche Lebenslauf belegt keine genaue Erfahrungsdauer pro Technologie. Die beruflichen Stationen und jeweiligen Projekte sind dokumentiert." : "The public CV does not establish exact years of experience per technology. The employment timeline and project evidence are documented; confirm any exact tenure or proficiency requirement directly with Ammar.", sources: [experienceSource, skillsSource] };
  if (/\b(?:generator|code generation|codegenerierung)\b/.test(q) && /written in|implemented in|implementation language|programming language|programmiersprache|geschrieben|implementierungssprache/.test(q))
    return { text: "The generator takes JSON specifications and produces C++ state-machine code. Its implementation language is not documented in the public portfolio.", sources: [projectSource("developer-tools")] };
  if (/\b(?:kubernetes|aws|azure|gcp|rust|java|autosar|iso 26262|pmp|scrum master)\b/.test(q) && /experience|know|use|certif|worked|skill|ken(ne|nt)|erfahrung|zertifiz|kenntnis|can|kann|does|has/.test(q))
    return { text: isGerman(q) ? "Diese konkrete Technologie oder Zertifizierung ist im öffentlichen Portfolio nicht belegt. Bitte kläre dies direkt mit Ammar; verwandte Erfahrung ist im technischen Profil beschrieben." : "The specific technology or certification asked about is not documented in the public portfolio. Related experience is listed in the technical background; confirm the requirement directly with Ammar.", sources: [skillsSource, contactSource] };
  const olderTools = skills.find(group => group.area.startsWith("Earlier CV-listed"))?.tools || [];
  const namedOlderTools = olderTools.filter(tool => tool.toLowerCase().split("/").some(name =>
    new RegExp(`(^|[^a-z0-9])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9])`, "i").test(q)));
  if (namedOlderTools.length) return {
    text: isGerman(q) ? `${namedOlderTools.join(", ")} stehen im älteren Lebenslauf als frühere Kenntnisse. Aktuelle Beherrschung, Projektnutzung und genaue Dauer sind nicht bestätigt.` : `${namedOlderTools.join(", ")} is listed in Ammar's earlier CV as historical exposure. Current proficiency, exact duration and project-specific use are not established.`, sources: [skillsSource]
  };
  // Explicit role-fit requests compare the whole domain before a generic project matcher.
  if (directTopic && roleQuestion(q)) return topicAnswer(q, directTopic);
  const extra = additionalProjects.filter(p =>
    q.includes(p.title.toLowerCase()) ||
    (p.title === "Visual SLAM" && /\bslam\b/.test(q)) ||
    (p.title === "Mobile robot path planning" && /path planning|pathfinding|pfadplanung|genetic algorithm/.test(q)) ||
    (p.title === "Satellite signal modelling" && /satellite|satellit/.test(q)) ||
    (p.title === "Autonomous quadcopter" && /quadcopter|quadrokopter/.test(q)) ||
    (p.title === "Bluetooth vehicle controller" && /bluetooth.*vehicle|bluetooth.*fahrzeug/.test(q))
  );
  if (extra.length) return {
    text: extra.map(item => `${item.title} · ${item.date} · ${item.context}\n${item.detail}`).join("\n\n"),
    sources: [source("Additional engineering projects", "/about#additional-projects")],
  };
  if (
    project &&
    /result|benchmark|accurac|evidence|limitation|source code|github|report|paper|dataset/.test(
      q,
    )
  )
    return {
      text: `${project.name}: ${project.evidence}`,
      sources: [
        source("Evidence & limitations", `/projects/${project.id}#evidence`),
        source("Contact for details", "/contact"),
      ],
    };
  if (project && /contribut|role|personally|implement|did he|did ammar|what has he done in/.test(q))
    return {
      text: project.contribution,
      sources: [
        source("His contribution", `/projects/${project.id}#contribution`),
      ],
    };
  if (project && /next|future|question|research direction/.test(q))
    return {
      text: `${project.question}\n\nA direction to explore: ${project.next}`,
      sources: [source("Project overview", `/projects/${project.id}`)],
    };
  if (
    project &&
    (namedProject || /project|approach|explain|work|tell|method/.test(q))
  )
    return {
      text: `${project.name}\n\n${project.approach}`,
      sources: [source("Read the project", `/projects/${project.id}`)],
    };
  if (inheritedTopic) {
    if (/projects|examples|projekte|beispiele/.test(q)) {
      const studies = projects.filter(p => inheritedTopic.sources.some(s => s.to === "/projects/" + p.id));
      const items = studies.map(p => p.name + " · " + p.type + "\n" + p.summary);
      if (inheritedTopic.robotics) {
        items.push(...additionalProjects.filter(p => ["Visual SLAM", "Mobile robot path planning"].includes(p.title))
          .map(p => p.title + " · " + p.context + "\n" + p.detail));
      }
      return { text: items.join("\n\n"), sources: inheritedTopic.sources.filter(s =>
        s.to.startsWith("/projects/") || (inheritedTopic.robotics && s.to === extraSource.to)) };
    }
    const answer = topicAnswer(q, inheritedTopic);
    if (/limitation|limits|grenzen/.test(q)) {
      answer.text += isGerman(q) ? "\n\nKonkrete Dauer pro Technologie, Leistungskennzahlen und nicht belegte Anforderungen sollten direkt bestätigt werden." : "\n\nThe public portfolio does not establish exact duration per tool, internal performance figures, or undocumented job requirements. Confirm these directly with Ammar.";
      answer.sources = [...answer.sources, contactSource];
    }
    return answer;
  }
  if (/educat|degree|university|study|studied|master|bachelor|academic credentials|\bcv\b|résumé|resume|qualification|studium|studiert|abschluss|ausbildung|hochschule/.test(q) && !/professional experience|berufserfahrung/.test(q)
  )
    return {
      text: education.map((item) => `${item.degree} · ${item.institution} (${item.date})`).join("\n\n"),
      sources: [
        source("Education & experience", "/about#education"),
        source("Print / save profile as PDF", "/about#cv"),
      ],
    };
  if (/language|german|deutsch|english|urdu|sprach/.test(q))
    return {
      text: languages.join("\n"),
      sources: [source("Languages & qualifications", "/about#languages")],
    };
  if (/research|phd|academic|thesis|publication|paper|forschung|geforscht|doktorarbeit/.test(q))
    return {
      text: isGerman(q)
        ? "Bei Continental ADAS untersuchte Ammar die semantische Segmentierung von LiDAR-Punktwolken. An der TU Dortmund entwickelte er als wissenschaftliche Hilfskraft Software zur kamerabasierten Lokalisierung."
        : `His research background includes LiDAR semantic segmentation at Continental ADAS and camera-based localization as a research assistant at TU Dortmund. His interests span ${interests.map((i) => i.title.toLowerCase()).join(", ")}.`,
      sources: [
        source("Research interests", "/research"),
        source("LiDAR thesis project", "/projects/lidar-segmentation"),
        projectSource("camera-localization"),
        source("Research record", "/about#publications"),
      ],
    };
  if (directTopic) return topicAnswer(q, directTopic);
  if (/experience|career|job|automotive|professional|background|berufserfahrung|erfahrung|karriere|beruflich/.test(q) && !/professional skills/.test(q))
    return {
      text: [
        isGerman(q)
          ? "Ammar arbeitet bei e.solutions an Embedded-Software, Entwicklerwerkzeugen und automatisierten Tests."
          : "At e.solutions, Ammar works on embedded software, developer tools and test automation.",
        experience.map(e => `• ${e.role} · ${e.place} (${e.date})`).join("\n"),
      ].join("\n\n"),
      sources: [source("Experience timeline", "/about#experience")],
    };
  if (
    /skill|kenntnisse|python|react|flask|linux|program|typescript|c\+\+|tech stack|jenkins|docker|ci\/cd/.test(q)
  )
    return {
      text: [
        (isGerman(q) ? "Beruflich eingesetzte Werkzeuge" : "Professional tools") + " · " + professionalTools.join(", "),
        isGerman(q)
          ? "• Automotive · Embedded-Software und CI/CD\n• Forschung · LiDAR und Kameralokalisierung\n• Eigene Projekte · Next.js, TypeScript und FastAPI"
          : "• Automotive · Embedded software and CI/CD\n• Research · LiDAR and camera localization\n• Independent projects · Next.js, TypeScript and FastAPI",
      ].join("\n\n"),
      sources: [
        source("Technical background", "/about#skills"),
        source("Explore projects", "/projects"),
      ],
    };
  if (/fit|match|collaborat|geeignet|passt/.test(q))
    return {
      text: "For research collaboration, start with his LiDAR thesis work and camera-localization research experience. For engineering roles, look at automotive testing tools, embedded systems, and full-stack AI projects. This guide cannot judge admission chances or guarantee a match; the project evidence and a direct conversation are the best next steps.",
      sources: [
        source("Research background", "/research"),
        source("Professional experience", "/about#experience"),
        source("Start a conversation", "/contact"),
      ],
    };
  if (/project|work|built|build|projekte/.test(q))
    return {
      text: "Explore developer tools, system-test automation, embedded software, LiDAR semantic segmentation, camera localization, myStudyDreams and independent embedded and AI projects. Choose a case study for the approach, contribution and evidence.",
      sources: projects
        .slice(0, 3)
        .map((p) => source(p.name, `/projects/${p.id}`)),
    };
  if (/^(hi|hello|hey|help|hallo|guten tag|hilfe)[.! ]*$/.test(q))
    return {
      text: "Hello! I can help you explore Ammar’s projects, research background, experience, and contact details. Ask about a specific project or choose a suggested question.",
      sources: [
        source("Selected projects", "/projects"),
        source("Research interests", "/research"),
      ],
    };
  const tokens = words(q);
  const ranked = projects
    .map((p) => ({
      project: p,
      score: tokens.reduce(
        (n, token) =>
          n +
          (words(
            `${p.name} ${p.summary} ${p.approach} ${p.tags.join(" ")}`,
          ).includes(token)
            ? 1
            : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  if (ranked[0]?.score >= 2)
    return {
      text: `The closest documented project is ${ranked[0].project.name}. ${ranked[0].project.summary}\n\nThe portfolio may not address every part of your question; the source below contains the available detail.`,
      sources: [source("Related project", `/projects/${ranked[0].project.id}`)],
    };
  return {
    text: "I don’t have a supported answer to that in this portfolio. I can help with research, projects, education, skills, and experience. For other questions, contact Ammar.",
    sources: [
      source("Research", "/research"),
      source("Contact Ammar", "/contact"),
    ],
  };
}
