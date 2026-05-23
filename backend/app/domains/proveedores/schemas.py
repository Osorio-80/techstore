"""
domains/proveedores/schemas.py — Contratos de entrada/salida con Pydantic.

POR QUÉ separar Models de Schemas:
  - El Model ORM habla con la BD.
  - El Schema Pydantic habla con el cliente HTTP.
  Esto evita exponer accidentalmente columnas sensibles y permite
  transformar/validar datos antes de que lleguen a la BD.
"""
from pydantic import BaseModel, Field, field_validator


class ProveedorBase(BaseModel):
    Nombre_Proveedor: str = Field(..., min_length=2, max_length=100, examples=["SAMSUNG COLOMBIA"])

    @field_validator("Nombre_Proveedor")
    @classmethod
    def to_uppercase(cls, v: str) -> str:
        """Consistencia visual: los nombres siempre se almacenan en mayúsculas."""
        return v.strip().upper()


class ProveedorCreate(ProveedorBase):
    """Schema para POST /proveedores — datos de entrada."""
    pass


class ProveedorUpdate(ProveedorBase):
    """Schema para PUT /proveedores/{id} — todos los campos editables."""
    pass


class ProveedorResponse(ProveedorBase):
    """Schema de respuesta — incluye el ID generado por la BD."""
    ID_Proveedor: int

    class Config:
        from_attributes = True  # Permite crear desde un objeto ORM directamente