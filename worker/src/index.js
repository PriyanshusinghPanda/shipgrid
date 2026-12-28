// Serves deployed sites: <name>.shipgrid.tech/<path> -> R2 object <name>/dist/<path>.
// Runs on Cloudflare's edge, so sites stay up even when the build cluster is down.

const RESERVED = new Set(["api", "app", "www", "admin", "dash", "dashboard", "status", "health"]);

const TYPES = {
  html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", mjs: "text/javascript",
  json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg",
  jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", ico: "image/x-icon",
  txt: "text/plain; charset=utf-8", woff: "font/woff", woff2: "font/woff2", map: "application/json",
};

export function siteName(hostname, siteDomain) {
  const host = hostname.toLowerCase();
  const suffix = `.${siteDomain}`;
  if (!host.endsWith(suffix)) return null;
  const name = host.slice(0, -suffix.length);
  return name && !name.includes(".") && !RESERVED.has(name) ? name : null;
}

export function objectKeys(name, pathname) {
  let path = decodeURIComponent(pathname).replace(/^\/+/, "");
  if (path.split("/").includes("..")) return [];
  if (path === "" || path.endsWith("/")) path += "index.html";
  const keys = [`${name}/dist/${path}`];
  // Single-page apps: unknown paths without a file extension fall back to index.html.
  if (!/\.[a-z0-9]+$/i.test(path)) keys.push(`${name}/dist/index.html`);
  return keys;
}

function contentType(key) {
  return TYPES[key.split(".").pop().toLowerCase()] || "application/octet-stream";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const name = siteName(url.hostname, env.SITE_DOMAIN || "shipgrid.tech");
    if (!name) return new Response("Not found", { status: 404 });
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }
    for (const key of objectKeys(name, url.pathname)) {
      const object = await env.SITES.get(key);
      if (!object) continue;
      return new Response(request.method === "HEAD" ? null : object.body, {
        headers: {
          "content-type": contentType(key),
          "cache-control": key.endsWith(".html") ? "no-cache" : "public, max-age=3600",
          etag: object.httpEtag,
        },
      });
    }
    return new Response(`No site deployed at ${name}`, { status: 404 });
  },
};
