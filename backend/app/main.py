"""
main.py — Punto de entrada de la aplicación TechStore API.

POR QUÉ esta estructura de main.py:
  - Centraliza la configuración de la app (CORS, routers, eventos).
  - Cada dominio expone su propio router que se "monta" aquí con
    include_router(). Si un dominio crece y necesita extraerse a un
    microservicio propio, se des-monta en esta línea y listo.
  - El evento lifespan (startup/shutdown) es el lugar correcto en
    FastAPI moderno para verificar la conexión a la BD, no en un
    @app.on_event deprecated.
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config   import settings
from app.database import verify_connection

# ── Routers de cada dominio de negocio ──────────────────────────────────────
from app.domains.proveedores.router import router as proveedores_router
from app.domains.inventario.router  import router as inventario_router
from app.domains.ventas.router      import router as ventas_router
from app.domains.dashboard.router   import router as dashboard_router


# ── Lifespan: se ejecuta al iniciar y al apagar la aplicación ───────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- STARTUP ---
    print(f"\n🚀 Iniciando {settings.APP_NAME}...")
    if verify_connection():
        print("✅ Conexión a SQL Server establecida correctamente.")
    else:
        print("❌ ADVERTENCIA: No se pudo conectar a SQL Server. Verifica el .env")
    yield
    # --- SHUTDOWN ---
    print(f"\n🛑 {settings.APP_NAME} apagado correctamente.")


# ── Instancia principal de FastAPI ───────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "API RESTful para el sistema de gestión de una tienda tecnológica. "
        "Implementa las reglas de negocio RN-001 al RN-005 en la capa de servicio."
    ),
    version="1.0.0",
    docs_url="/docs",       # Swagger UI interactivo en http://localhost:8000/docs
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── CORS — permite que el frontend React consuma esta API ────────────────────
# POR QUÉ: Los navegadores bloquean requests cross-origin por seguridad.
# Este middleware agrega los headers necesarios para permitirlas.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Registro de routers con prefijo global de versión ───────────────────────
# Versionar la API (/api/v1) permite lanzar una /api/v2 en el futuro
# sin romper clientes que ya consumen v1.
PREFIX = settings.API_V1_PREFIX

app.include_router(dashboard_router,   prefix=PREFIX)
app.include_router(proveedores_router, prefix=PREFIX)
app.include_router(inventario_router,  prefix=PREFIX)
app.include_router(ventas_router,      prefix=PREFIX)


# ── Health check — endpoint raíz ────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {
        "app":     settings.APP_NAME,
        "version": "1.0.0",
        "status":  "online",
        "docs":    "/docs",
    }

@app.get("/health", tags=["Health"])
def health():
    db_ok = verify_connection()
    return {
        "api":      "ok",
        "database": "ok" if db_ok else "error",
    }