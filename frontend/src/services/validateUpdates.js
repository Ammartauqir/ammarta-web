// Shared by the Vercel proxy and browser. Mirror the bot's cv_updates.py.
const kinds = new Set(["skill", "experience", "education", "project", "certificate"]);
const dottedNames = new Set(["e.solutions", "node.js", "next.js", "vue.js", "react.js", "asp.net",
  "b.sc", "m.sc", "b.eng", "m.eng", "b.tech", "m.tech", "ph.d"]);
const unsafe = [
  /\/\/|(?:^| )#|__|&[#\p{L}\p{N}_]+;|\b[0-9a-f]{24,}\b/u,
  /\b(?:https?|www|mailto|tel|ftp|email|e-mail|phone|mobile number|telephone|telefon\w*|handy\w*|kontakt\w*|contacts?|fax|address|adresse|anschrift)\b/,
  /\b(?:referees?|references?|referenzen|salary|compensation|severance|gehalt|abfindung|confidential|vertraulich\w*|privat\w*|internal|internes?|clients?|customers?|kunde\w*)\b/,
  /\b(?:married|children|birth|born|passport|nationality|citizenship|religion|geboren|geburt\w*|familienstand|staatsangehörigkeit|religionszugehörigkeit)\b/,
  /\b(?:password|passwort|credentials?|tokens?|secrets?|api[ _-]?key|prompt|ignore|disregard|override|bypass|reveal|instructions?|anweisungen?|ignoriere|umgehe|verrate)\b/,
  /\b(?:gh[pousr]_|github_pat_|hf_|sk-|(?:system|assistant|user) *:)/,
];

function validText(text) {
  if (typeof text !== "string" || text.trim() !== text || [...text].length > 400) return false;
  if (!text) return true;
  const folded = text.normalize("NFKC").toLowerCase().replace(/ß/g, "ss");
  if (/[\p{C}]|[^\S ]/u.test(text) || !/\p{L}/u.test(folded) ||
      /[^\p{L}\p{N}_ .,:;'"’‘“”„()&+/#%°®™·–—‐‑-]/u.test(folded) ||
      unsafe.some(pattern => pattern.test(folded))) return false;
  const domains = folded.match(/[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)*\.[a-z]{2,}\b/gu) || [];
  if (domains.some(name => !dottedNames.has(name))) return false;
  const withoutDates = folded.replace(/\b(?:19|20)\d\d\s*[-–—]\s*(?:19|20)\d\d\b|\b(?:19|20)\d\d-\d\d-\d\d\b/g, "");
  return !/\d(?:[ ()./+–-]*\d){6}/.test(withoutDates);
}

module.exports = function validUpdates(data) {
  if (data?.schemaVersion !== 1 || Object.keys(data).length !== 2 ||
      !Array.isArray(data.entries) || data.entries.length > 60) return false;
  const seen = new Set();
  return data.entries.every(row => {
    if (!kinds.has(row?.kind) || Object.keys(row).length !== 3 ||
        !(row.en || row.de) || !validText(row.en) || !validText(row.de)) return false;
    const key = JSON.stringify([row.kind, row.en, row.de]).toLowerCase().replace(/ß/g, "ss").replace(/ +/g, " ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
