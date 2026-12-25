const { test } = require("node:test");
const assert = require("node:assert/strict");
const handler = require("../api/resume-updates.js");
const row = {kind: "certificate", en: "Test & Automation, 2026", de: "Test und Automatisierung, 2026"};
const sample = {schemaVersion: 1, entries: [row]};

async function call(url, method="GET") {
  const res = {
    headers: {}, setHeader(name, value) { this.headers[name]=value; },
    end(value) { this.value=value; },
  };
  await handler({method,url,headers:{cookie:"private",authorization:"private","x-forwarded-for":"192.0.2.1"}},res);
  return res;
}
const json = data => new Response(JSON.stringify(data), {headers:{"content-type":"application/json"}});
test("approved JSON and citation use one fixed feed, no visitor data or bearer",async t=>{
  const fetch = t.mock.method(global, "fetch", async ()=>json(sample));
  const result = await call("/api/resume-updates?other=private");
  assert.equal(result.statusCode,200);
  assert.deepEqual(JSON.parse(result.value),sample);
  const page = await call("/api/resume-updates?view=public");
  assert.equal(page.statusCode,200);
  assert.match(page.headers["Content-Type"],/^text\/html/);
  assert.match(page.value,/Test &amp; Automation/);
  assert.match(page.value,/lang="de">Test und Automatisierung/);
  for(const entry of fetch.mock.calls){
    const [url,opts]=entry.arguments;
    assert.equal(url,"https://ammartauqir-virtual-resume.hf.space/api/resume-chat/updates");
    assert.deepEqual(opts.headers,{Accept:"application/json"});
    assert.equal(opts.redirect,"error");
    assert.equal(opts.body,undefined);
  }
});
test("no write methods, private fields, redirects, malformed or oversized data",async t=>{
  const fetch=t.mock.method(global, "fetch", async ()=>json(sample));
  assert.equal((await call("/api/resume-updates","POST")).statusCode,405);
  assert.equal(fetch.mock.callCount(),0);
  for(const answer of [
    ()=>new Response("",{status:302}),
    ()=>new Response("broken"),
    ()=>json({ ...sample, notes:"private" }),
    ()=>json({ ...sample, entries:[{...row,en:"<script>bad</script>"}] }),
    ()=>json({ ...sample, entries:[{...row,de:"test@example.org"}] }),
    ()=>json({...sample,entries:Array(5000).fill(row)}),
    ()=>{throw Error("private diagnostic")},
  ]){
    fetch.mock.mockImplementation(answer);
    const res=await call("/api/resume-updates?view=public");
    assert.equal(res.statusCode,503);
    assert.equal(res.headers["Cache-Control"],"no-store");
    assert.doesNotMatch(res.value,/private|script|example.org/);
  }
});
