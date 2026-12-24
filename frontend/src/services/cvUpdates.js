import validUpdates from "./validateUpdates";

const endpoint = "/api/resume-updates";
export const cvSource = { label: "Approved CV updates", to: endpoint + "?view=public" };

// Load once with the app, independently of messages and of the AI preference.
export async function fetchCvUpdates(signal) {
  try {
    const response = await fetch(endpoint, {
      signal, mode: "same-origin", credentials: "omit", referrerPolicy: "no-referrer",
      cache: "no-store", redirect: "error",
    });
    if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== "application/json") return [];
    const data = await response.json();
    return validUpdates(data) ? data.entries : [];
  } catch {
    return []; // The bundled guide also works offline or before the first sync.
  }
}

// Only a simple list request can route locally by category. Comparisons, fit
// questions and other follow-ups still have their usual AI routing.
const categories = [
  ["certificate", /^(?:certificates?|certifications?|zertifikate?|zertifizierung(?:en)?|(?:what|which) (?:certificates|certifications) (?:does (?:he|ammar)|do you) (?:have|hold)|welche (?:zertifikate|zertifizierungen) hat (?:er|ammar))$/],
  ["certificate", /^(?:does (?:he|ammar) (?:have|hold)|has (?:he|ammar) earned) (?:any )?(?:certificates|certifications)$/],
  ["skill", /^(?:(?:technical |professional )?skills|tech stack|kenntnisse|fähigkeiten|kompetenzen|(?:what|which) skills (?:does (?:he|ammar)|do you) have|welche (?:skills|fähigkeiten|kenntnisse|kompetenzen) hat (?:er|ammar))$/],
  ["experience", /^(?:(?:work |professional )?experience|career|berufserfahrung|karriere|wie sieht seine berufserfahrung aus)$/],
  ["education", /^(?:education|academic (?:qualifications?|credentials)|degrees?|studium|ausbildung|(?:where|what) did (?:he|ammar|you) study|(?:wo|was) hat (?:er|ammar) studiert|welche ausbildung hat (?:er|ammar))$/],
  ["project", /^(?:projects|selected projects|projekte|what projects has (?:he|ammar) (?:built|worked on)|welche projekte hat (?:er|ammar) (?:gemacht|entwickelt))$/],
];

function categoryFor(q) {
  const subject = q.replace(/[?!. ]+$/, "").replace(/’/g, "'").replace(/^(?:show me|tell me about|list|what are|what is|zeige mir) /, "")
    .replace(/^(?:his|your|ammar's|ammars|seine) /, "");
  return categories.find(([, match]) => match.test(subject))?.[0];
}

// For a named request, require the actual subject to occur in an approved
// record. A generic word such as "experience" is never evidence for a skill.
function namedMatches(q, entries) {
  const subject = q.replace(/[?!. ]+$/, "")
    .replace(/^(?:what is|tell me about|what about|show me|explain|describe|do you (?:know|have)|kennt|kann|hat|does|has|was ist mit|erzähle mir von) /, "")
    .replace(/^(?:he|ammar|er|his|your|ammar's|the) /, "")
    .replace(/^(?:know|have|use|used|worked (?:with|on)|erfahrung mit|eine?) /, "")
    .replace(/^(?:an?|experience (?:with|in)|the project|project|das projekt|projekt) /, "")
    .replace(/ (?:experience|project|projekt|certification|certificate|zertifikat|erfahrung)$/, "");
  if (subject.length < 2 || /^(?:the|ammar|his|that|this|him|he|you|about|with|for|more|in|an|are|has|and|und|von|ein|eine|der|das|die|bei|mit|er)$/.test(subject) ||
      categories.some(([, pattern]) => pattern.test(subject))) return [];
  const match = new RegExp(`(?:^|[^\\p{L}\\p{N}])${subject.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}\\p{N}])`, "iu");
  return entries.filter(row => (!/certific|zertifi/.test(q) || row.kind === "certificate") &&
    (match.test(row.en) || match.test(row.de)));
}

// A later AI follow-up may receive only the fixed category, never user text.
export function updateTopic(q, entries) {
  if (!entries.length) return null;
  const kind = categoryFor(q);
  if (kind) return entries.some(row => row.kind === kind) ? kind : null;
  return namedMatches(q, entries)[0]?.kind;
}

export function cvAnswer(q, entries, german) {
  if (!entries.length) return null;
  const kind = categoryFor(q);
  const employer = /who is ammar|wer ist ammar|tell me about ammar[?!.]*$|what (?:does (?:he|ammar)|do you) do\b|current (?:role|job|employer)|where (?:does (?:he|ammar)|do you) work|who (?:does (?:he|ammar)|do you) work for|wo arbeitet/.test(q);
  const category = employer ? "experience" : kind;
  const rows = category ? entries.filter(row => row.kind === category) : namedMatches(q, entries);
  if (!rows.length) return null;
  const de = german || /wer ist|zertifikat|zertifizierung|fähigkeiten|kenntnisse|kompetenzen|projekte|ausbildung|studium|karriere/.test(q);
  const current = employer && rows.filter(row => /\b(?:present|current|today|heute|aktuell|derzeit)\b/i.test(row.en + " " + row.de));
  const selected = current?.length ? current : rows;
  const text = selected.slice(0, 3).map(row => "• " + (de ? row.de || row.en : row.en || row.de));
  if (employer && !current.length) text.push(de ? "Eine aktuelle Stelle ist in diesen Angaben nicht bestätigt."
    : "These updates do not confirm a current role.");
  const heading = de ? "Neues aus dem Lebenslauf" : "Approved CV updates";
  // Only broad list requests can safely include older, separately cited work.
  const portfolioTopic = !de && ({ skill: "skills", project: "projects", education: "education" })[kind];
  return { portfolioTopic, text: [heading, ...text].join("\n"), sources: [cvSource] };
}
