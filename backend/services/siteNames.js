// Site names become subdomains (<name>.<base domain>), so they are global:
// one name belongs to exactly one user, and only that user can redeploy it.

const RESERVED_NAMES = [
  "api", "app", "backend", "frontend", "dash", "dashboard", "www",
  "minio", "amazon", "mongodb", "postgres", "redis",
  "auth", "login", "admin", "status", "health", "api-deploydash",
];

// A DNS label: lowercase letters, digits and hyphens, 1-63 chars,
// not starting or ending with a hyphen.
const VALID_NAME = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function normalizeName(name) {
  return String(name || "").toLowerCase().trim();
}

// Returns null if the name is usable, otherwise a reason string.
function nameProblem(name) {
  if (!VALID_NAME.test(name)) {
    return "Use 1-63 lowercase letters, digits or hyphens (no leading or trailing hyphen).";
  }
  if (RESERVED_NAMES.includes(name)) return "This name is reserved by the platform.";
  return null;
}

// existing: the project already holding this name (or null).
function ownedByAnotherUser(existing, userId) {
  return Boolean(existing) && String(existing.userId) !== String(userId);
}

module.exports = { RESERVED_NAMES, normalizeName, nameProblem, ownedByAnotherUser };
