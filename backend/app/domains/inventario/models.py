"""
domains/inventario/models.py — Modelo ORM del dominio Producto (Inventario).
"""
from sqlalchemy import Column, Integer, String, DECIMAL, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Producto(Base):
    __tablename__ = "Producto"

    ID_Producto     = Column(Integer, primary_key=True, index=True, autoincrement=True)
    Nombre_Producto = Column(String(100), nullable=False)
    Categoria       = Column(String(50),  nullable=False)
    Precio          = Column(DECIMAL(10, 2), nullable=False)
    Stock           = Column(Integer, nullable=False, default=0)

    # RN-005: FK obligatoria — nullable=False garantizado a nivel ORM y BD
    ID_Proveedor = Column(
        Integer,
        ForeignKey("Proveedor.ID_Proveedor"),
        nullable=False,  # RN-005: NOT NULL
    )

    # Relaciones ORM
    proveedor = relationship("Proveedor", back_populates="productos")
    ventas    = relationship("Venta",     back_populates="producto")