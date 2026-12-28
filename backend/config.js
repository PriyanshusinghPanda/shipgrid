// Runtime configuration. Storage credentials have no built-in defaults:
// a missing key fails loudly at startup instead of silently using a
// well-known password that anyone can read on GitHub.

function requireEnv(name, env = process.env) {
  const value = env[name] && env[name].trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        "Set it in backend/.env (see backend/.env.example) or in the Kubernetes secret."
    );
  }
  return value;
}

function storageConfig(env = process.env) {
  return {
    endpoint: env.STORAGE_ENDPOINT || "http://minio:9000",
    accessKey: requireEnv("STORAGE_ACCESS_KEY", env),
    secretKey: requireEnv("STORAGE_SECRET_KEY", env),
    bucketName: env.BUCKET_NAME || "amazon",
  };
}

module.exports = { requireEnv, storageConfig };
