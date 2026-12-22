import { streamPortfolioAnswer } from "./resumeChatTransport";
import { answerPortfolioQuestion } from "./portfolioGuide";

test("the local adapter delivers the exact guide text and sources across multiple deltas", async () => {
  const question = "What are his technical skills?";
  const expected = answerPortfolioQuestion(question, null);
  const chunks = [];
  const { sources } = await streamPortfolioAnswer(question, null, {
    signal: new AbortController().signal,
    onDelta: (delta) => chunks.push(delta),
  });
  expect(chunks.length).toBeGreaterThan(1);
  expect(chunks.join("")).toBe(expected.text);
  expect(sources).toEqual(expected.sources);
});

test("cancelling the adapter stops pending delays and further deltas", async () => {
  const controller = new AbortController();
  const onDelta = jest.fn(() => controller.abort());
  await expect(streamPortfolioAnswer("What is his professional experience?", null, {
    signal: controller.signal, onDelta,
  })).rejects.toMatchObject({ name: "AbortError" });
  expect(onDelta).toHaveBeenCalledTimes(1);
});
