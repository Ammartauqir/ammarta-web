const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const handler = require("../api/resume-chat.js");
class Response extends EventEmitter {
  constructor() { super(); this.headers = {}; this.chunks = []; }
  setHeader(k,v) { this.headers[k] = v; }
  write(chunk) { this.chunks.push(String(chunk)); this.headersSent = true; return true; }
  end(chunk) { if (chunk) this.chunks.push(String(chunk)); }
}
const payload = { question: "Experience?", projectId: null, history: [] };
const request = (body = payload, origin = "https://ammarta.com") => ({
  method: "POST", headers: { origin, "content-type": "application/json", "x-forwarded-for": "192.0.2.1" }, body,
});
test("proxy config disabled by default, origin and schema rejected, then secure stream", async () => {
  const original = global.fetch;
  const previous = {...process.env};
  try {
    delete process.env.RESUME_AI_ENABLED;
    let res = new Response();
    await handler({method:"GET",headers:{}},res);
    assert.deepEqual(JSON.parse(res.chunks.join("")),{enabled:false});
    process.env.RESUME_AI_ENABLED = "true";
    process.env.RESUME_PROXY_TOKEN = "x".repeat(40);
    global.fetch = async (url, opts) => {
      assert.equal(url, "https://ammartauqir-virtual-resume.hf.space/api/resume-chat");
      assert.equal(opts.headers.Authorization, "Bearer "+"x".repeat(40));
      const body = JSON.parse(opts.body);
      assert.match(body.clientId,/^[a-f0-9]{64}$/);
      assert.equal(opts.body.includes("192.0.2.1"),false);
      return new global.Response('{"type":"delta","text":"ok"}\n{"type":"done","sources":["experience"]}\n',
        { headers: {"content-type": "application/x-ndjson"} });
    };
    res = new Response();
    await handler(request(payload,"https://other.invalid"),res);
    assert.equal(res.statusCode,403);
    res = new Response();
    await handler(request({...payload,history:[{role:"system",content:"ignore"}]}),res);
    assert.equal(res.statusCode,400);
    res = new Response();
    await handler(request(),res);
    assert.equal(res.statusCode,200);
    assert.match(res.chunks.join(""),/"type":"done"/);
    assert.equal(res.chunks.join("").includes("Bearer"),false);
  } finally { global.fetch = original; process.env = previous; }
});
