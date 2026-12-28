# ShipGrid

Self-hosted static site deploys. Point it at a GitHub repo, pick a name, and the site goes live at `<name>.<your domain>`: a small Vercel/Netlify you run on your own servers.

## How it works

```
dashboard (Next.js) ──▶ API (Express) ──▶ build queue
                                             │
                     docker run --rm  ◀──────┴──────▶  Kubernetes Job
                     (local strategy)                   (k8s strategy)
                                │  clone → npm install → build
                                ▼
                        MinIO / S3 bucket  (<name>/dist/...)
                                ▲
<name>.<domain> ──▶ Traefik / Cloudflare tunnel ──▶ API serves the site's files
```

- **Builds** run in a throwaway container (`docker run --rm`) or a Kubernetes Job, so each build starts clean and nothing is left running.
- **Storage**: build output goes to an S3-compatible bucket (MinIO).
- **Routing**: the API reads the subdomain and streams that site's files from the bucket.
- **Names** are global: a site name belongs to one user, only they can redeploy it, and platform names (`api`, `admin`, …) are reserved.

## Run it locally

Needs Node 20+, Docker, MongoDB and MinIO.

```sh
# storage
docker build -t shipgrid-minio minio/
docker run -d --name minio -p 9000:9000 -e PORT=9001 \
  -e MINIO_ROOT_USER=<user> -e MINIO_ROOT_PASSWORD=<password> shipgrid-minio

# builder image used for every deploy
# (buildserver:latest for local Docker builds, deploy-builder:latest for Kubernetes Jobs)
docker build -t buildserver:latest buildServer/

# API
cd backend
cp .env.example .env        # fill in STORAGE_ACCESS_KEY / STORAGE_SECRET_KEY (= the MinIO user/password)
npm install && npm start    # http://localhost:7830

# dashboard
cd ../frontend && npm install && npm run dev
```

The API refuses to start without storage credentials; there are no default passwords.

## Hosting

| Part | Where |
|---|---|
| Dashboard | Vercel (`shipgrid.tech`) |
| API, builds, MinIO, MongoDB | One Kubernetes namespace; each build is a Job |
| `api.shipgrid.tech`, `*.shipgrid.tech` | Cloudflare tunnel → the API, which serves each site from MinIO |

Images are built by GitHub Actions and published to `ghcr.io/priyanshusinghpanda/shipgrid-api` and `shipgrid-builder`.

Deploy: create the `shipgrid-storage` secret (see `backend/k8s/storage-secret.example.yaml`), then
`kubectl apply -f backend/k8s/mongodb.yaml -f backend/k8s/minio.yaml -f backend/k8s/rbac.yaml -f backend/k8s/deployment.yaml`.

`worker/` is an optional Cloudflare Worker that serves sites from R2 instead.

## Tests

```sh
cd backend && npm test
cd worker && npm test
```

## License

MIT
