FROM quay.io/minio/minio:latest

# Credentials are NOT baked into the image. Set MINIO_ROOT_USER and
# MINIO_ROOT_PASSWORD on the host (e.g. `docker run -e ...` or your hosting
# provider's environment settings). They must match the backend's
# STORAGE_ACCESS_KEY / STORAGE_SECRET_KEY.
ENV MINIO_CONSOLE_ADDRESS=":${PORT}"

# Expose API and console ports
EXPOSE 9000

CMD sh -c "minio server /data --console-address :${PORT}"
