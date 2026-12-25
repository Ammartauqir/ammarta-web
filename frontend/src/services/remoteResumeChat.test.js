import { readResumeStream, streamResumeAnswer } from "./resumeChatTransport";
import { TextDecoder, TextEncoder } from "util";

beforeAll(() => { global.TextDecoder = TextDecoder; });
const encode = (s) => new TextEncoder().encode(s);
function reader(parts) {
  let index = 0;
  return { read: async () => index < parts.length ? { done: false, value: parts[index++] } : { done: true },
    cancel: jest.fn().mockResolvedValue(undefined) };
}

test("decodes split UTF-8/NDJSON and allowlists source links", async () => {
  const data = encode('{"type":"delta","text":"Grüße"}\n{"type":"done","sources":["experience","project-developer-tools","cv-updates","__proto__","https://evil.invalid"]}\n');
  const r = reader([...data].map((byte) => Uint8Array.of(byte)));
  const onDelta = jest.fn();
  const result = await readResumeStream(r, onDelta);
  expect(onDelta).toHaveBeenCalledWith("Grüße");
  expect(result.sources.map(s => s.to)).toEqual(["/about#experience", "/projects/developer-tools", "/api/resume-updates?view=public"]);
  expect(r.cancel).toHaveBeenCalled();
});

test.each([
  '{"type":"delta","text":"partial"}\n',
  '{"type":"delta","text":"partial"}\n{"type":"error","code":"unavailable"}\n',
  'not-json\n',
  '{"type":"done","sources":[]}\n',
])("rejects incomplete or malformed stream", async (content) => {
  const r = reader([encode(content)]);
  await expect(readResumeStream(r, jest.fn())).rejects.toThrow();
  expect(r.cancel).toHaveBeenCalled();
});

test("aborted reader is cancelled", async () => {
  const controller = new AbortController();
  controller.abort();
  const r = reader([]);
  await expect(readResumeStream(r, jest.fn(), controller.signal)).rejects.toThrow();
  expect(r.cancel).toHaveBeenCalled();
});

test("remote transport never mixes a partial AI answer with local fallback", async () => {
  const original = global.fetch;
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ enabled: true }) })
    .mockResolvedValueOnce({
      ok: true, headers: { get: () => "application/x-ndjson" },
      body: { getReader: () => reader([encode('{"type":"delta","text":"Partial AI"}\n')]) },
    });
  const onMode = jest.fn(), onDelta = jest.fn();
  try {
    await expect(streamResumeAnswer("experience", null, { mode: "ai", history: [], onMode, onDelta })).rejects.toThrow();
    expect(onMode.mock.calls).toEqual([["ai"]]);
    expect(onDelta.mock.calls).toEqual([["Partial AI"]]);
  } finally { global.fetch = original; }
});

test("unavailable remote falls back before any AI text", async () => {
  const original = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({ ok: false });
  const onMode = jest.fn(), onDelta = jest.fn();
  try {
    const result = await streamResumeAnswer("German language", null, { mode: "ai", history: [], onMode, onDelta });
    expect(onMode.mock.calls).toEqual([["ai"], ["local-fallback"]]);
    expect(onDelta).toHaveBeenCalled();
    expect(result.sources.length).toBeGreaterThan(0);
  } finally { global.fetch = original; }
});

test("maps Phase 6 research and additional-project citations to real portfolio sections", async () => {
  const r = reader([encode('{"type":"delta","text":"Research evidence."}\n{"type":"done","sources":["publications","research","additional-projects"]}\n')]);
  const result = await readResumeStream(r, jest.fn());
  expect(result.sources.map(s => s.to)).toEqual([
    "/about#publications", "/research", "/about#additional-projects",
  ]);
});

test.each([429, 503])("HTTP %s before an answer uses local context without a second AI attempt", async status => {
  const original = global.fetch;
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ enabled: true }) })
    .mockResolvedValueOnce({ ok: false, status });
  const chunks = [], onMode = jest.fn();
  try {
    await streamResumeAnswer("Which projects?\n[Portfolio: robotics]", null, {
      mode: "ai", originalQuestion: "Which projects?", localHistory: ["Do you know robotics?"],
      onMode, onDelta: part => chunks.push(part),
    });
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(JSON.parse(global.fetch.mock.calls[1][1].body)).toEqual({
      question: "Which projects?\n[Portfolio: robotics]", projectId: null, history: [],
    });
    expect(onMode).toHaveBeenLastCalledWith("local-fallback");
    expect(chunks.join("")).toContain("potential fields and step size");
  } finally { global.fetch = original; }
});

test("cancel while checking availability prevents both the POST and automatic fallback", async () => {
  const original = global.fetch;
  const controller = new AbortController();
  const onDelta = jest.fn(), onMode = jest.fn();
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ enabled: true }) });
  try {
    const response = streamResumeAnswer("Compare his projects", null, {
      mode: "ai", signal: controller.signal, onDelta, onMode,
    });
    controller.abort();
    await expect(response).rejects.toThrow();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][1].body).toBeUndefined();
    expect(onDelta).not.toHaveBeenCalled();
    expect(onMode.mock.calls).toEqual([["ai"]]);
  } finally { global.fetch = original; }
});

test("disabled service receives no question", async () => {
  const original = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ enabled: false }) });
  const onMode = jest.fn();
  try {
    await streamResumeAnswer("Compare his robotics and research background", null, {
      mode: "ai", onMode, onDelta: jest.fn(),
    });
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][1].body).toBeUndefined();
    expect(onMode).toHaveBeenLastCalledWith("local-fallback");
  } finally { global.fetch = original; }
});
