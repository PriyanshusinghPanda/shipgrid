#!/bin/bash
set -e

echo "#step-1 \t cloning repo: $REPO_URL"
git clone --depth=1 "$REPO_URL" repo
cd repo 

echo "#step-2 \t installing dependencies"
npm install 

echo "#step-3 \t Building project"
npm run build

echo "#step-4 \t uploading the build server"

# Works with MinIO or any S3-compatible store (e.g. Cloudflare R2).
ACCESS_KEY="${STORAGE_ACCESS_KEY:-$MINIO_ACCESS_KEY}"
SECRET_KEY="${STORAGE_SECRET_KEY:-$MINIO_SECRET_KEY}"
mc alias set store "$STORAGE_URL" "$ACCESS_KEY" "$SECRET_KEY" --api S3v4
mc mb -p "store/$BUCKET_NAME" || echo "Bucket $BUCKET_NAME already exists, skipping creation"
# Always store the output under <site>/dist/, whatever the project's build folder is called.
mc cp -r "./${OUTPUT_DIR:-dist}/" "store/$BUCKET_NAME/$JOB_ID/dist/"

echo "#step-6 \t Cleaning up => exiting"