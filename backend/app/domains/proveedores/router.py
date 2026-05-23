"""
domains/proveedores/router.py — Endpoints HTTP del dominio Proveedor.

POR QUÉ APIRouter en vez de incluir rutas en main.py:
  - Modularidad: cada dominio tiene su propio router y se "monta"
    en main.py con un prefijo. Si mañana se extrae como microservicio,
    este archivo se va completo sin tocar nada más.
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database                    import get_db
from app.domains.proveedores         import service
from app.domains.proveedores.schemas import ProveedorCreate, ProveedorUpdate, ProveedorResponse

router = APIRouter(
    prefix="/proveedores",
    tags=["Proveedores"],
)


@router.get("/", response_model=list[ProveedorResponse], summary="Listar todos los proveedores")
def listar_proveedores(db: Session = Depends(get_db)):
    return service.get_all(db)


@router.get("/{id_proveedor}", response_model=ProveedorResponse, summary="Obtener un proveedor por ID")
def obtener_proveedor(id_proveedor: int, db: Session = Depends(get_db)):
    return service.get_by_id(db, id_proveedor)


@router.post("/", response_model=ProveedorResponse, status_code=status.HTTP_201_CREATED, summary="Crear proveedor")
def crear_proveedor(data: ProveedorCreate, db: Session = Depends(get_db)):
    return service.create(db, data)


@router.put("/{id_proveedor}", response_model=ProveedorResponse, summary="Actualizar proveedor")
def actualizar_proveedor(id_proveedor: int, data: ProveedorUpdate, db: Session = Depends(get_db)):
    return service.update(db, id_proveedor, data)


@router.delete("/{id_proveedor}", summary="Eliminar proveedor")
def eliminar_proveedor(id_proveedor: int, db: Session = Depends(get_db)):
    return service.delete(db, id_proveedor)
