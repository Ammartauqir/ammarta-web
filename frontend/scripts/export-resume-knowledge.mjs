/**
 * Deterministic public-only export for the separate resume bot.
 * Usage: node scripts/export-resume-knowledge.mjs <portfolio-commit> <output-file>
 * Run against a reviewed commit of this repository, then review the diff before
 * publishing the snapshot to the bot. Never read CV documents or private files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const [commit, output] = process.argv.slice(2);
if (!/^[a-f0-9]{40}$/.test(commit || "") || !output) {
  throw new Error("Specify a reviewed 40-character portfolio commit SHA and output file.");
}
const dataPath = fileURLToPath(new URL("../src/data/portfolio.js", import.meta.url));
// CRA treats portfolio.js as an ES module; importing the trusted local source
// via a data URL avoids changing the site's CommonJS package configuration.
const m = await import("data:text/javascript;base64," + fs.readFileSync(dataPath).toString("base64"));
const fields = (obj, keys) => Object.fromEntries(keys.map(k => [k, obj[k]]));
const facts = {
  about: {
    name: m.profile.name, location: m.profile.location,
    focus: m.professionalFocus.map(p => fields(p, ["title", "detail", "project"])),
  },
  experience: m.experience.map(p => fields(p, ["date", "role", "place", "detail"])),
  education: m.education.map(p => fields(p, ["date", "degree", "institution"])),
  skills: { professionalTools: m.professionalTools, background: m.skills.map(p => fields(p, ["area", "tools"])),
    note: "The professional tools are CV-listed professional experience. The earlier CV-listed tools are historical exposure; no mastery ratings, per-tool years, or project-specific use are claimed." },
  languages: m.languages,
  research: [
    { title: m.researchAward.competition,
      text: `Ammar was on the ${m.researchAward.team} team that won first prize in the ${m.researchAward.year} ${m.researchAward.competition} for ${m.researchAward.project}.` },
    ...m.interests.map(p => fields(p, ["title", "text"])),
  ],
  publications: m.publications,
  "additional-projects": m.additionalProjects.map(p => fields(p, ["title", "date", "context", "detail"])),
  contact: "Refer to the published contact page; do not infer availability, commitments or private contact details.",
};
for (const project of m.projects) {
  facts["project-" + project.id] = fields(project, ["name", "title", "summary", "contribution", "evidence", "type", "year", "tags", "approach"]);
}
facts["project-lidar-segmentation"].submission = m.lidarSubmission;
const pack = { schemaVersion: 2, version: "2026-12-26-lidar-thesis", portfolioCommit: commit, facts };
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(pack, null, 2) + "\n");
