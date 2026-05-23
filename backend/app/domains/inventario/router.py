"""
domains/inventario/router.py — Endpoints HTTP del dominio Inventario.
"""
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database                   import get_db
from app.domains.inventario         import service
from app.domains.inventario.schemas import ProductoCreate, ProductoUpdate, ProductoResponse

router = APIRouter(
    prefix="/inventario/productos",
    tags=["Inventario"],
)


@router.get(
    "/",
    response_model=list[ProductoResponse],
    summary="Listar todos los productos",
)
def listar_productos(db: Session = Depends(get_db)):
    return service.get_all(db)


@router.get(
    "/bajo-stock",
    response_model=list[ProductoResponse],
    summary="Productos con stock crítico (alertas)",
)
def productos_bajo_stock(
    umbral: int = Query(default=3, ge=0, description="Umbral mínimo de stock"),
    db: Session = Depends(get_db),
):
    return service.get_bajo_stock(db, umbral)


@router.get(
    "/{id_producto}",
    response_model=ProductoResponse,
    summary="Obtener producto por ID",
)
def obtener_producto(id_producto: int, db: Session = Depends(get_db)):
    return service.get_by_id(db, id_producto)


@router.post(
    "/",
    response_model=ProductoResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar nuevo producto (RN-005 activo)",
)
def crear_producto(data: ProductoCreate, db: Session = Depends(get_db)):
    return service.create(db, data)


@router.put(
    "/{id_producto}",
    response_model=ProductoResponse,
    summary="Actualizar producto existente",
)
def actualizar_producto(
    id_producto: int,
    data: ProductoUpdate,
    db: Session = Depends(get_db),
):
    return service.update(db, id_producto, data)


@router.delete(
    "/{id_producto}",
    summary="Eliminar producto",
)
def eliminar_producto(id_producto: int, db: Session = Depends(get_db)):
    return service.delete(db, id_producto)