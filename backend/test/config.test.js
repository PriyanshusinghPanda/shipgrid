const test = require("node:test");
const assert = require("node:assert");
const { requireEnv, storageConfig } = require("../config");

test("storage keys come from the environment", () => {
  const cfg = storageConfig({ STORAGE_ACCESS_KEY: "k", STORAGE_SECRET_KEY: "s" });
  assert.equal(cfg.accessKey, "k");
  assert.equal(cfg.secretKey, "s");
});

test("missing storage keys fail loudly instead of defaulting to admin/password", () => {
  assert.throws(() => storageConfig({}), /STORAGE_ACCESS_KEY/);
  assert.throws(() => storageConfig({ STORAGE_ACCESS_KEY: "k" }), /STORAGE_SECRET_KEY/);
  assert.throws(() => requireEnv("X", { X: "   " }), /Missing required/);
});
