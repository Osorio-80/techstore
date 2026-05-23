"""
domains/ventas/schemas.py — Contratos Pydantic del dominio Ventas.
"""
from pydantic import BaseModel, Field, model_validator
from decimal  import Decimal
from datetime import date


class VentaItemInput(BaseModel):
    """Un ítem del carrito — un producto y su cantidad."""
    ID_Producto:      int = Field(..., gt=0)
    Cantidad_Vendida: int = Field(..., gt=0, description="Debe ser mayor a 0")


class VentaCreate(BaseModel):
    """
    Payload de entrada para POST /ventas.
    Acepta múltiples ítems (carrito) en una sola request,
    lo que permite procesar todo el carrito del POS en una
    sola transacción atómica.
    """
    items: list[VentaItemInput] = Field(..., min_length=1)


class VentaResponse(BaseModel):
    """Schema de respuesta para una venta registrada."""
    ID_Venta:         int
    ID_Producto:      int
    Nombre_Producto:  str
    Cantidad_Vendida: int
    Precio:           Decimal
    Total_Venta:      Decimal   # RN-004
    Fecha:            date

    class Config:
        from_attributes = True


class VentaCarritoResponse(BaseModel):
    """Respuesta al procesar un carrito completo."""
    message:       str
    ventas:        list[VentaResponse]
    total_general: Decimal