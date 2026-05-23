"""
database.py — Configuración de SQLAlchemy para SQL Server.

POR QUÉ de cada decisión:
  - engine: único por aplicación (pool de conexiones reutilizable).
  - SessionLocal: fábrica de sesiones. No es la sesión en sí, es el blueprint.
  - get_db(): patrón Repository + Unit of Work. FastAPI lo usa como
    Dependency Injection; asegura que cada request tenga su propia sesión
    y que esta se cierre correctamente (evita connection leaks).
  - pool_pre_ping=True: antes de entregar una conexión del pool, hace un
    SELECT 1 para verificar que SQL Server sigue vivo. Crítico en entornos
    donde la BD puede reiniciarse.
"""
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings


engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,       # Imprime SQL generado en consola (útil para debug)
    pool_pre_ping=True,        # Valida conexiones antes de usarlas
    pool_size=10,              # Conexiones simultáneas máximas en el pool
    max_overflow=20,           # Conexiones extra permitidas si el pool está lleno
)


class Base(DeclarativeBase):
    """
    Base declarativa de SQLAlchemy 2.0. Todos los modelos ORM
    heredan de esta clase para registrarse en el metadata.
    """
    pass


# Fábrica de sesiones — autocommit=False porque manejamos transacciones
# manualmente en los servicios para respetar las reglas de negocio.
SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
)


def get_db():
    """
    Generador que provee una sesión de BD por request HTTP.
    FastAPI lo inyecta automáticamente en los routers via Depends().

    El bloque try/finally garantiza que la sesión se cierre
    incluso si ocurre una excepción durante el procesamiento.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def verify_connection() -> bool:
    """Verifica la conexión a SQL Server al iniciar la aplicación."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception as e:
        print(f"[ERROR] No se pudo conectar a SQL Server: {e}")
        return False