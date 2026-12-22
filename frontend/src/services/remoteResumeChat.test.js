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
  const data = encode('{"type":"delta","text":"Grüße"}\n{"type":"done","sources":["experience","project-developer-tools","__proto__","https://evil.invalid"]}\n');
  const r = reader([...data].map((byte) => Uint8Array.of(byte)));
  const onDelta = jest.fn();
  const result = await readResumeStream(r, onDelta);
  expect(onDelta).toHaveBeenCalledWith("Grüße");
  expect(result.sources.map(s => s.to)).toEqual(["/about#experience", "/projects/developer-tools"]);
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
  global.fetch = jest.fn().mockResolvedValue({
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
