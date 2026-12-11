# --- Front (Vite/React) ---
FROM node:22-bookworm AS frontend
WORKDIR /src
COPY package.json package-lock.json ./
COPY web/package.json web/package-lock.json ./web/
RUN npm ci && npm --prefix web ci
COPY web ./web
COPY images ./images
COPY fonts ./fonts
COPY css ./css
COPY js ./js
COPY videos ./videos
RUN npm --prefix web run build

# --- API Python ---
FROM python:3.12.8-slim-bookworm AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ALLOKO_HOST=0.0.0.0 \
    ALLOKO_PORT=8090 \
    ALLOKO_DB=/data/allokodrone.db \
    ALLOKO_USE_TURSO=0

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY run.py ./
COPY images ./images
COPY css ./css
COPY js ./js
COPY fonts ./fonts
COPY videos ./videos
COPY menu.pdf ./menu.pdf
COPY --from=frontend /src/web/dist ./web/dist

RUN mkdir -p /data /app/data \
    && useradd --create-home --uid 10001 appuser \
    && chown -R appuser:appuser /app /data

USER appuser
EXPOSE 8090
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8090/api/accueil >/dev/null || exit 1

CMD ["uvicorn", "app.asgi_app:app", "--host", "0.0.0.0", "--port", "8090", "--proxy-headers", "--forwarded-allow-ips", "*"]
