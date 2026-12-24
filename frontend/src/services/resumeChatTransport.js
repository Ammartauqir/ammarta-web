import { projects } from "../data/portfolio";
import { answerPortfolioQuestion } from "./portfolioGuide";
import { cvSource } from "./cvUpdates";

function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      reject(new DOMException("Response cancelled", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, ms);
    if (signal?.aborted) abort();
    else signal?.addEventListener("abort", abort, { once: true });
  });
}

/**
 * Local-only streaming adapter for the existing deterministic portfolio guide.
 * The answer is computed by the browser-local guide, then progressively revealed.
 * The remote adapter uses this same delta/abort/source contract.
 * No prompts or portfolio data are sent over a network.
 */
export async function streamPortfolioAnswer(question, projectId, { signal, onDelta, localHistory = [], localOnly, updates }) {
  await delay(30, signal);
  const answer = answerPortfolioQuestion(question, projectId, localHistory, localOnly, updates);
  if (typeof answer?.text !== "string" || !answer.text.trim() || !Array.isArray(answer.sources)) {
    throw new Error("Missing portfolio guide answer");
  }

  // Group by Unicode code points to avoid splitting surrogate pairs.
  const characters = Array.from(answer.text);
  for (let offset = 0; offset < characters.length; offset += 24) {
    await delay(8, signal);
    onDelta(characters.slice(offset, offset + 24).join(""));
  }
  return { sources: answer.sources };
}

// Only these public source identifiers can become clickable links.
const sourceMap = {
  "cv-updates": cvSource,
  about: { label: "About Ammar", to: "/about" },
  experience: { label: "Experience", to: "/about#experience" },
  education: { label: "Education", to: "/about#education" },
  skills: { label: "Skills", to: "/about#skills" },
  languages: { label: "Languages", to: "/about#languages" },
  research: { label: "Research interests", to: "/research" },
  publications: { label: "Research & publications", to: "/about#publications" },
  "additional-projects": { label: "Additional engineering projects", to: "/about#additional-projects" },
  contact: { label: "Contact Ammar", to: "/contact" },
  ...Object.fromEntries(projects.map((p) => [`project-${p.id}`, { label: p.name, to: `/projects/${p.id}` }])),
};

export async function fetchAiAvailability(signal) {
  try {
    const response = await fetch("/api/resume-chat", { signal, cache: "no-store" });
    return response.ok && (await response.json()).enabled === true;
  } catch {
    return false;
  }
}

export async function readResumeStream(reader, onDelta, signal) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buffer = "", count = 0, terminal = null, textLength = 0;
  function consume(line) {
    if (!line.trim()) return;
    if (terminal) throw new Error("Unexpected event after completion");
    const e = JSON.parse(line);
    if (e.type === "delta" && typeof e.text === "string" && e.text.length) {
      textLength += e.text.length;
      if (textLength > 6000) throw new Error("Response too large");
      onDelta(e.text);
    } else if (e.type === "done" && Array.isArray(e.sources) && e.sources.length <= 5 && textLength) {
      terminal = { sources: [...new Set(e.sources)].flatMap((key) =>
        typeof key === "string" && Object.prototype.hasOwnProperty.call(sourceMap, key)
          ? [sourceMap[key]] : []) };
    } else {
      throw new Error("Incomplete response");
    }
  }
  try {
    while (true) {
      if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
      const { done, value } = await reader.read();
      if (done) break;
      count += value.byteLength;
      if (count > 128000) throw new Error("Response too large");
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      lines.forEach(consume);
    }
    buffer += decoder.decode();
    consume(buffer);
    if (!terminal) throw new Error("Missing completion");
    return terminal;
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export async function streamResumeAnswer(question, projectId, options) {
  const { signal, mode = "local", history = [], onDelta, onMode = () => {} } = options;
  if (mode !== "ai") return streamPortfolioAnswer(question, projectId, options);
  onMode("ai");
  // Check availability only for a submitted AI question. A disabled endpoint
  // receives no question. Use separate deadlines so a stalled first response
  // falls back without conflating a network timeout with visitor cancellation.
  const remote = new AbortController();
  const cancel = () => remote.abort();
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
  signal?.addEventListener("abort", cancel, { once: true });
  let timer = setTimeout(cancel, 5000);
  let started = false;
  try {
    const enabled = await fetchAiAvailability(remote.signal);
    if (!enabled || remote.signal.aborted) throw new Error("AI unavailable");
    clearTimeout(timer);
    timer = setTimeout(cancel, 46000);
    const res = await fetch("/api/resume-chat", {
      method: "POST", cache: "no-store", signal: remote.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, projectId, history }),
    });
    if (!res.ok || !res.body || !res.headers.get("content-type")?.startsWith("application/x-ndjson")) {
      throw new Error("AI unavailable");
    }
    return await readResumeStream(res.body.getReader(), (delta) => {
      started = true;
      onDelta(delta);
    }, remote.signal);
  } catch (error) {
    // Don't silently mix two different answers or restart after the visitor stops.
    if (started || signal?.aborted) throw error;
    onMode("local-fallback");
    return streamPortfolioAnswer(options.originalQuestion || question, projectId, options);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}
