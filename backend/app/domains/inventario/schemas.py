"""
domains/inventario/schemas.py — Contratos Pydantic del dominio Inventario.
"""
from pydantic import BaseModel, Field, field_validator
from decimal import Decimal


class ProductoBase(BaseModel):
    Nombre_Producto: str     = Field(..., min_length=2, max_length=100, examples=["GALAXY S24 ULTRA"])
    Categoria:       str     = Field(..., min_length=2, max_length=50,  examples=["SMARTPHONE"])
    Precio:          Decimal = Field(..., gt=0, decimal_places=2,       examples=[3500000.00])
    Stock:           int     = Field(..., ge=0,                         examples=[15])
    ID_Proveedor:    int     = Field(..., gt=0,                         examples=[1])

    @field_validator("Nombre_Producto", "Categoria")
    @classmethod
    def to_uppercase(cls, v: str) -> str:
        return v.strip().upper()


class ProductoCreate(ProductoBase):
    """Payload para POST /inventario/productos"""
    pass


class ProductoUpdate(ProductoBase):
    """Payload para PUT /inventario/productos/{id} — todos los campos requeridos."""
    pass


class ProductoResponse(ProductoBase):
    """Respuesta que incluye el ID asignado por la BD y el nombre del proveedor."""
    ID_Producto:     int
    Nombre_Proveedor: str | None = None  # Se enriquece en el servicio (join)

    class Config:
        from_attributes = True