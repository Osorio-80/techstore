"""
domains/ventas/router.py — Endpoints HTTP del dominio Ventas.
"""
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database                import get_db
from app.domains.ventas          import service
from app.domains.ventas.schemas  import VentaCreate, VentaResponse, VentaCarritoResponse

router = APIRouter(
    prefix="/ventas",
    tags=["Ventas"],
)


@router.post(
    "/",
    response_model=VentaCarritoResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar venta (carrito completo) — RN-001, RN-002, RN-003, RN-004",
    description=(
        "Procesa todos los ítems del carrito en una transacción atómica. "
        "Valida existencia (RN-001), stock (RN-002), "
        "descuenta inventario (RN-003) y calcula el total exacto (RN-004)."
    ),
)
def registrar_venta(data: VentaCreate, db: Session = Depends(get_db)):
    return service.registrar_carrito(db, data)


@router.get(
    "/",
    response_model=list[VentaResponse],
    summary="Historial de ventas",
)
def listar_ventas(
    limit: int = Query(default=50, ge=1, le=200, description="Máximo de registros a retornar"),
    db: Session = Depends(get_db),
):
    return service.get_all(db, limit)


@router.get(
    "/{id_venta}",
    response_model=VentaResponse,
    summary="Obtener detalle de una venta por ID",
)
def obtener_venta(id_venta: int, db: Session = Depends(get_db)):
    return service.get_by_id(db, id_venta)