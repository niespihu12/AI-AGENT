# syntax=docker/dockerfile:1

# NOTA: pyproject.toml requiere Python >=3.14, pero 3.14 aún está en dev.
# Usar 3.13 (estable) hasta que 3.14 sea GA. Cambiar ARG cuando esté disponible.
ARG PYTHON_VERSION=3.13
FROM ghcr.io/astral-sh/uv:python${PYTHON_VERSION}-bookworm-slim AS base

ENV PYTHONUNBUFFERED=1
ENV UV_COMPILE_BYTECODE=1
ENV UV_LINK_MODE=copy

# Crear usuario no root
ARG UID=10001
RUN adduser \
    --disabled-password \
    --gecos "" \
    --home "/app" \
    --shell "/sbin/nologin" \
    --uid "${UID}" \
    appuser

# Dependencias de sistema necesarias para compilar paquetes nativos
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    python3-dev \
    libssl-dev \
    libffi-dev \
    curl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copiar archivos de dependencias primero para aprovechar cache de Docker
COPY pyproject.toml uv.lock ./
RUN mkdir -p src

# Dar permisos antes de cambiar de usuario
RUN chown -R appuser:appuser /app

# Cambiar a usuario no root
USER appuser

# Instalar dependencias con uv (reproducible con lock file)
RUN uv sync --frozen --no-dev

# Copiar código fuente
COPY --chown=appuser:appuser . .

# Pre-descargar modelos (Silero VAD, noise-cancellation, etc.)
RUN uv run agent.py download-files

# Health check: verifica que el proceso puede iniciar
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD pgrep -f "agent.py" || exit 1

CMD ["uv", "run", "agent.py", "start"]
