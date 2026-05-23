"""
domains/dashboard/router.py — Endpoint de métricas del Dashboard.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database                  import get_db
from app.domains.dashboard         import service

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/metricas",
    summary="KPIs y datos agregados para el Dashboard principal",
    description=(
        "Retorna en una sola llamada todos los datos que necesita el Dashboard: "
        "KPIs, ventas de la semana, distribución por categoría y últimas transacciones."
    ),
)
def get_metricas(db: Session = Depends(get_db)):
    return service.get_metricas(db)