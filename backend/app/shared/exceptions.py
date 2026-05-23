"""
shared/exceptions.py — Excepciones de negocio centralizadas.

POR QUÉ: Centralizar las excepciones evita repetir lógica de error en
cada servicio. Cada excepción mapea a un HTTP status code semántico.
Esto facilita que el frontend React pueda reaccionar de forma específica
según el código de error (ej. 404 vs 409 vs 422).
"""
from fastapi import HTTPException, status


class ProductoNoEncontrado(HTTPException):
    """RN-001: El producto no está registrado en el sistema."""
    def __init__(self, id_producto: int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"RN-001: Producto con ID {id_producto} no registrado. Venta bloqueada.",
        )


class StockInsuficiente(HTTPException):
    """RN-002: El stock actual no alcanza para cubrir la venta."""
    def __init__(self, nombre: str, stock_actual: int, cantidad_solicitada: int):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"RN-002: Stock insuficiente para '{nombre}'. "
                f"Disponible: {stock_actual} — Solicitado: {cantidad_solicitada}. "
                f"Venta bloqueada."
            ),
        )


class ProveedorNoEncontrado(HTTPException):
    """RN-005: El proveedor referenciado no existe."""
    def __init__(self, id_proveedor: int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"RN-005: Proveedor con ID {id_proveedor} no encontrado.",
        )


class ProductoDuplicado(HTTPException):
    """Intento de registrar un producto con nombre ya existente."""
    def __init__(self, nombre: str):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Ya existe un producto registrado con el nombre '{nombre}'.",
        )


class VentaNoEncontrada(HTTPException):
    def __init__(self, id_venta: int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Venta con ID {id_venta} no encontrada.",
        )