// Fixed, public, read-only feed. No question, cookies, client identifiers or
// proxy credentials go to the Space. Keep the portfolio pages independent.
const validUpdates = require("../src/services/validateUpdates");
const SOURCE = "https://ammartauqir-virtual-resume.hf.space/api/resume-chat/updates";
const LIMIT = 256 * 1024;

async function getUpdates() {
  const response = await fetch(SOURCE, {
    redirect: "error", signal: AbortSignal.timeout(6000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("application/json") ||
      Number(response.headers.get("content-length")) > LIMIT) throw Error("Unavailable");
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > LIMIT) throw Error("Too large");
    chunks.push(chunk);
  }
  const data = JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(Buffer.concat(chunks)));
  if (!validUpdates(data)) throw Error("Invalid updates");
  return data;
}

const labels = {
  experience: "Experience", skill: "Skill", education: "Education",
  project: "Project", certificate: "Certificate",
};
const escapeText = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function evidence(entries) {
  const items = entries.map(({kind, en, de}) =>
    '<article><h2>' + labels[kind] + '</h2>' +
    (en ? '<p>' + escapeText(en) + '</p>' : '') +
    (de && de !== en ? '<p lang="de">' + escapeText(de) + '</p>' : '') +
    '</article>').join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Approved CV updates · Ammar Tauqir</title>
<style>
:root{color-scheme:light dark}body{max-width:42rem;margin:auto;padding:3rem 1.4rem;font:1rem/1.6 system-ui;overflow-wrap:anywhere}
h1{font-size:clamp(1.7rem,5vw,2.4rem);line-height:1.15;letter-spacing:-.04em;margin:2.5rem 0 1rem}
h2{font-size:1rem;margin:0}article{padding:1.5rem 0;border-top:1px solid #8886}
article p{margin:.5rem 0 0}main{margin-top:2rem}a{color:inherit;text-underline-offset:4px}
</style></head><body><a href="/">Ammar Tauqir</a><h1>Approved CV updates</h1>
<p>Ammar reviewed these details for his résumé assistant. They may appear here before he updates the portfolio.</p>
<main>${items || '<p>There are no additional CV updates at present.</p>'}</main></body></html>`;
}

module.exports = async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Robots-Tag", "noindex");
  res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    return res.end();
  }
  const view = new URL(req.url, "https://www.ammarta.com").searchParams.get("view") === "public";
  try {
    const data = await getUpdates();
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, must-revalidate");
    res.setHeader("Content-Type", view ? "text/html; charset=utf-8" : "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(view ? evidence(data.entries) : JSON.stringify(data));
  } catch {
    res.statusCode = 503;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("CV updates are temporarily unavailable.");
  }
};
