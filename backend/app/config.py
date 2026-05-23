"""
config.py — Configuración centralizada con Pydantic Settings.

POR QUÉ: Usar pydantic-settings nos permite leer variables de entorno
o del archivo .env automáticamente, sin hardcodear credenciales en el
código fuente. Principio: Separación de configuración del código (12-Factor App).
"""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # ── Base de Datos ──────────────────────────────────────────
    # Formato: mssql+pyodbc://usuario:pass@servidor/base?driver=...
    # Cambia según tu instancia local de SQL Server.
    DB_SERVER: str = "localhost"
    DB_NAME:   str = "TechStoreDB"
    DB_USER:   str = "sa"
    DB_PASS:   str = "TuPassword123!"
    DB_DRIVER: str = "ODBC+Driver+17+for+SQL+Server"

    @property
    def DATABASE_URL(self) -> str:
        return (
            f"mssql+pyodbc://{self.DB_USER}:{self.DB_PASS}"
            f"@{self.DB_SERVER}/{self.DB_NAME}"
            f"?driver={self.DB_DRIVER}"
        )

    # ── App ────────────────────────────────────────────────────
    DEBUG: bool = True
    APP_NAME: str = "TechStore API"
    API_V1_PREFIX: str = "/api/v1"

    # ── CORS — permite que React (puerto 3000 o 5173) consuma la API ──
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",   # Create React App
        "http://localhost:5173",   # Vite
    ]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """
    lru_cache garantiza una sola instancia de Settings en toda la app
    (patrón Singleton implícito), evitando releer el .env en cada request.
    """
    return Settings()

settings = get_settings()