import { answerPortfolioQuestion } from "./portfolioGuide";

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
 * The answer is computed by the unchanged guide, then progressively revealed.
 * A future remote adapter can implement this same delta/abort/source contract.
 * No prompts or portfolio data are sent over a network.
 */
export async function streamPortfolioAnswer(question, projectId, { signal, onDelta }) {
  await delay(240, signal);
  const answer = answerPortfolioQuestion(question, projectId);
  if (typeof answer?.text !== "string" || !answer.text.trim() || !Array.isArray(answer.sources)) {
    throw new Error("Missing portfolio guide answer");
  }

  // Group by Unicode code points to avoid splitting surrogate pairs.
  const characters = Array.from(answer.text);
  for (let offset = 0; offset < characters.length; offset += 24) {
    await delay(25, signal);
    onDelta(characters.slice(offset, offset + 24).join(""));
  }
  return { sources: answer.sources };
}
