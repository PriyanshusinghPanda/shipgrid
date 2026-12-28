const test = require("node:test");
const assert = require("node:assert");
const { normalizeName, nameProblem, ownedByAnotherUser } = require("../services/siteNames");

test("names are normalized to lowercase", () => {
  assert.equal(normalizeName("  My-Site "), "my-site");
});

test("valid subdomain names pass; bad ones are rejected", () => {
  assert.equal(nameProblem("my-site-2"), null);
  for (const bad of ["", "-x", "x-", "a_b", "a.b", "has space", "x".repeat(64)]) {
    assert.ok(nameProblem(bad), `expected "${bad}" to be rejected`);
  }
});

test("reserved names are rejected", () => {
  assert.match(nameProblem("api"), /reserved/);
  assert.match(nameProblem("admin"), /reserved/);
});

test("a name owned by another user cannot be taken over", () => {
  assert.equal(ownedByAnotherUser(null, "u1"), false);
  assert.equal(ownedByAnotherUser({ userId: "u1" }, "u1"), false);
  assert.equal(ownedByAnotherUser({ userId: "u1" }, "u2"), true);
});
