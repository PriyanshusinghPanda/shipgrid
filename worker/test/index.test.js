import test from "node:test";
import assert from "node:assert";
import worker, { siteName, objectKeys } from "../src/index.js";

test("site names come from the subdomain", () => {
  assert.equal(siteName("my-site.shipgrid.tech", "shipgrid.tech"), "my-site");
  for (const h of ["shipgrid.tech", "api.shipgrid.tech", "a.b.shipgrid.tech", "evil.com"]) {
    assert.equal(siteName(h, "shipgrid.tech"), null, h);
  }
});

test("paths map to <name>/dist/ with an index.html fallback", () => {
  assert.deepEqual(objectKeys("s", "/"), ["s/dist/index.html"]);
  assert.deepEqual(objectKeys("s", "/app.js"), ["s/dist/app.js"]);
  assert.deepEqual(objectKeys("s", "/about"), ["s/dist/about", "s/dist/index.html"]);
  assert.deepEqual(objectKeys("s", "/../other/dist/x.js"), []);
});

test("serves the file from R2 with a content type", async () => {
  const store = { "s/dist/index.html": "<h1>hi</h1>" };
  const env = { SITES: { get: async (k) => (k in store ? { body: store[k], httpEtag: '"e"' } : null) } };
  const res = await worker.fetch(new Request("https://s.shipgrid.tech/"), env);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
  assert.equal(await res.text(), "<h1>hi</h1>");
  const missing = await worker.fetch(new Request("https://nope.shipgrid.tech/x.js"), env);
  assert.equal(missing.status, 404);
});
