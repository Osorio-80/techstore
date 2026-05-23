"""
domains/proveedores/models.py — Modelo ORM del dominio Proveedor.
"""
from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.database import Base


class Proveedor(Base):
    __tablename__ = "Proveedor"

    ID_Proveedor     = Column(Integer, primary_key=True, index=True, autoincrement=True)
    Nombre_Proveedor = Column(String(100), nullable=False)

    # Relación bidireccional: un proveedor puede tener muchos productos.
    # lazy="select" es el default — carga los productos solo cuando se acceden.
    productos = relationship("Producto", back_populates="proveedor", lazy="select")