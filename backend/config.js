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

// Domains. Sites are served at <name>.<siteDomain>; the API lives at apiHost.
// Defaults target shipgrid.tech; override per environment.
function domainConfig(env = process.env) {
  const siteDomain = (env.DEPLOY_DOMAIN || "shipgrid.tech").toLowerCase();
  const apiHost = (env.API_HOST || `api.${siteDomain}`).toLowerCase();
  const corsOrigins = env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
    : [`https://${siteDomain}`, `https://www.${siteDomain}`, "http://localhost:3000"];
  return { siteDomain, apiHost, corsOrigins };
}

// The site name a request is for, or null for platform hosts (API, apex,
// localhost) and hosts outside the site domain.
function siteNameFromHost(hostname, { siteDomain, apiHost }) {
  const host = String(hostname || "").toLowerCase();
  if (!host || host === apiHost || host === siteDomain || host === "localhost" || host === "127.0.0.1") {
    return null;
  }
  const suffix = `.${siteDomain}`;
  if (!host.endsWith(suffix)) return null;
  const name = host.slice(0, -suffix.length);
  return name && !name.includes(".") ? name : null;
}

module.exports.domainConfig = domainConfig;
module.exports.siteNameFromHost = siteNameFromHost;
