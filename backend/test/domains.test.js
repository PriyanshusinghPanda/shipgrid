const test = require("node:test");
const assert = require("node:assert");
const { domainConfig, siteNameFromHost } = require("../config");

const d = domainConfig({});

test("defaults target shipgrid.tech", () => {
  assert.equal(d.siteDomain, "shipgrid.tech");
  assert.equal(d.apiHost, "api.shipgrid.tech");
  assert.ok(d.corsOrigins.includes("https://shipgrid.tech"));
});

test("a site subdomain maps to its site name", () => {
  assert.equal(siteNameFromHost("my-site.shipgrid.tech", d), "my-site");
  assert.equal(siteNameFromHost("My-Site.ShipGrid.tech", d), "my-site");
});

test("platform hosts and foreign hosts are not sites", () => {
  for (const h of ["api.shipgrid.tech", "shipgrid.tech", "localhost", "127.0.0.1", "evil.com", "a.b.shipgrid.tech", "shipgrid.tech.evil.com"]) {
    assert.equal(siteNameFromHost(h, d), null, h);
  }
});

test("domains are configurable per environment", () => {
  const c = domainConfig({ DEPLOY_DOMAIN: "example.org", CORS_ORIGINS: "https://a.org, https://b.org" });
  assert.equal(c.apiHost, "api.example.org");
  assert.deepEqual(c.corsOrigins, ["https://a.org", "https://b.org"]);
  assert.equal(siteNameFromHost("x.example.org", c), "x");
});
