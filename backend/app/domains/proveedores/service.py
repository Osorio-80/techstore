"""
domains/proveedores/service.py — Lógica de negocio del dominio Proveedor.

POR QUÉ una capa de Servicio separada del Router:
  - El Router solo recibe la request HTTP y delega. No contiene lógica.
  - El Servicio solo contiene lógica de negocio. No conoce HTTP.
  - Esto hace el código testeable: puedo testear el servicio sin levantar un servidor.
  Principio SOLID: Single Responsibility Principle.
"""
from sqlalchemy.orm import Session
from app.domains.proveedores.models  import Proveedor
from app.domains.proveedores.schemas import ProveedorCreate, ProveedorUpdate
from app.shared.exceptions           import ProveedorNoEncontrado


def get_all(db: Session) -> list[Proveedor]:
    return db.query(Proveedor).order_by(Proveedor.ID_Proveedor).all()


def get_by_id(db: Session, id_proveedor: int) -> Proveedor:
    proveedor = db.query(Proveedor).filter(
        Proveedor.ID_Proveedor == id_proveedor
    ).first()
    if not proveedor:
        raise ProveedorNoEncontrado(id_proveedor)
    return proveedor


def create(db: Session, data: ProveedorCreate) -> Proveedor:
    nuevo = Proveedor(Nombre_Proveedor=data.Nombre_Proveedor)
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)  # Recarga el objeto para obtener el ID generado por IDENTITY
    return nuevo


def update(db: Session, id_proveedor: int, data: ProveedorUpdate) -> Proveedor:
    proveedor = get_by_id(db, id_proveedor)
    proveedor.Nombre_Proveedor = data.Nombre_Proveedor
    db.commit()
    db.refresh(proveedor)
    return proveedor


def delete(db: Session, id_proveedor: int) -> dict:
    proveedor = get_by_id(db, id_proveedor)
    db.delete(proveedor)
    db.commit()
    return {"message": f"Proveedor '{proveedor.Nombre_Proveedor}' eliminado correctamente."}