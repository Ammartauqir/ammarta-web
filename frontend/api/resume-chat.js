const { createHmac } = require("node:crypto");
const { once } = require("node:events");

const BOT = "https://ammartauqir-virtual-resume.hf.space/api/resume-chat";
const PROJECT_IDS = new Set([
  "developer-tools", "test-automation", "embedded-systems", "lidar-segmentation",
  "thermal-vision", "camera-localization", "study-assistant", "portfolio-assistant",
  "esp32-dashboard", "autonomous-flight", "smart-home",
]);
const MAX_BODY = 16000;

function enabled() {
  return process.env.RESUME_AI_ENABLED === "true" && (process.env.RESUME_PROXY_TOKEN || "").length >= 32;
}

function valid(input) {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      Object.keys(input).sort().join(",") !== "history,projectId,question") return false;
  const { question, projectId, history } = input;
  return typeof question === "string" && question.trim().length > 0 && question.length <= 600 &&
    (projectId === null || PROJECT_IDS.has(projectId)) &&
    Array.isArray(history) && history.length <= 6 && history.length % 2 === 0 &&
    history.every((m, i) => m && Object.keys(m).sort().join(",") === "content,role" &&
      m.role === (i % 2 === 0 ? "user" : "assistant") && typeof m.content === "string" &&
      m.content.length > 0 && m.content.length <= (i % 2 === 0 ? 600 : 1800));
}

function json(res, status, value) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(value));
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "GET") return json(res, 200, { enabled: enabled() });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { error: "method" });
  }
  if (!enabled()) return json(res, 503, { error: "disabled" });

  // Browsers must submit same-origin JSON; no CORS or public proxy credentials.
  const allowedOrigins = ["https://ammarta.com", "https://www.ammarta.com"];
  if (process.env.VERCEL_URL) allowedOrigins.push("https://" + process.env.VERCEL_URL);
  if (!allowedOrigins.includes(req.headers.origin)) return json(res, 403, { error: "origin" });
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
    return json(res, 415, { error: "invalid" });
  }
  if (Number(req.headers["content-length"]) > MAX_BODY) return json(res, 413, { error: "invalid" });
  let input;
  try {
    input = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!valid(input) || Buffer.byteLength(JSON.stringify(input)) > MAX_BODY) throw new Error();
  } catch {
    return json(res, 400, { error: "invalid" });
  }

  const secret = process.env.RESUME_PROXY_TOKEN;
  // Vercel provides this forwarded IP. When missing, all unknown clients share a quota.
  // Never transmit the raw IP or log conversation content.
  const ip = String(req.headers["x-forwarded-for"] || "unknown").slice(0, 256);
  const clientId = createHmac("sha256", secret).update(ip).digest("hex");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 42000);
  const close = () => controller.abort();
  res.once("close", close);
  let reader;
  try {
    const upstream = await fetch(BOT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + secret },
      body: JSON.stringify({ ...input, clientId }),
      redirect: "error", signal: controller.signal,
    });
    if (!upstream.ok || !upstream.body ||
        !upstream.headers.get("content-type")?.startsWith("application/x-ndjson")) {
      return json(res, upstream.status === 429 ? 429 : 503, { error: "unavailable" });
    }
    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.setHeader("X-Accel-Buffering", "no");
    res.statusCode = 200;
    reader = upstream.body.getReader();
    let bytes = 0;
    while (!controller.signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 128000) throw new Error("Response too large");
      if (!res.write(Buffer.from(value))) {
        await once(res, "drain", { signal: controller.signal });
      }
    }
    if (!res.destroyed) res.end();
  } catch {
    if (!res.destroyed && !res.headersSent) json(res, 503, { error: "unavailable" });
    else if (!res.destroyed) res.end(); // Client recognizes an incomplete stream.
  } finally {
    controller.abort();
    clearTimeout(timer);
    res.off("close", close);
    if (reader) await reader.cancel().catch(() => {});
  }
}

module.exports = handler;
module.exports.valid = valid;
