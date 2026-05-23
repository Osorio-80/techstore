"""
domains/ventas/models.py — Modelo ORM del dominio Venta.
"""
from sqlalchemy import Column, Integer, DECIMAL, Date, ForeignKey, func
from sqlalchemy.orm import relationship
from app.database import Base


class Venta(Base):
    __tablename__ = "Venta"

    ID_Venta         = Column(Integer, primary_key=True, index=True, autoincrement=True)
    ID_Producto      = Column(Integer, ForeignKey("Producto.ID_Producto"), nullable=False)
    Cantidad_Vendida = Column(Integer, nullable=False)
    Precio           = Column(DECIMAL(10, 2), nullable=False)   # Snapshot del precio en el momento
    Total_Venta      = Column(DECIMAL(10, 2), nullable=False)   # RN-004: Cantidad × Precio
    Fecha            = Column(Date, nullable=False, server_default=func.getdate())

    # Relación con Producto para poder traer el nombre en las respuestas
    producto = relationship("Producto", back_populates="ventas")