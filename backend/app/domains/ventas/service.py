"""
domains/ventas/service.py — Lógica de negocio crítica del dominio Ventas.

REGLAS DE NEGOCIO IMPLEMENTADAS (núcleo del sistema):
  ┌─────────┬──────────────────────────────────────────────────────┐
  │ RN-001  │ Bloquear venta si el producto no está registrado.    │
  │ RN-002  │ Validar Stock > 0 antes de vender.                   │
  │ RN-003  │ Descontar stock inmediatamente tras confirmar venta.  │
  │ RN-004  │ Total_Venta = Cantidad_Vendida × Precio (snapshot).  │
  └─────────┴──────────────────────────────────────────────────────┘

POR QUÉ usar una transacción para el carrito completo:
  Si el carrito tiene 3 productos y el 2do falla por stock insuficiente,
  la transacción hace ROLLBACK automático y ninguno se registra ni descuenta.
  Esto garantiza consistencia: nunca habrá una venta parcial en la BD.
  Es el principio ACID — Atomicidad aplicado a reglas de negocio.
"""
from datetime import date
from decimal  import Decimal
from sqlalchemy.orm import Session
from app.domains.ventas.models     import Venta
from app.domains.ventas.schemas    import VentaCreate, VentaResponse, VentaCarritoResponse
from app.domains.inventario.models import Producto
from app.shared.exceptions         import (
    ProductoNoEncontrado, StockInsuficiente
)


def _build_response(venta: Venta) -> VentaResponse:
    return VentaResponse(
        ID_Venta         = venta.ID_Venta,
        ID_Producto      = venta.ID_Producto,
        Nombre_Producto  = venta.producto.Nombre_Producto,
        Cantidad_Vendida = venta.Cantidad_Vendida,
        Precio           = venta.Precio,
        Total_Venta      = venta.Total_Venta,
        Fecha            = venta.Fecha,
    )


def registrar_carrito(db: Session, data: VentaCreate) -> VentaCarritoResponse:
    """
    Procesa todos los ítems del carrito en una única transacción atómica.

    Flujo por ítem:
      1. RN-001 → buscar producto; si no existe: rollback + 404.
      2. RN-002 → verificar stock >= cantidad; si no: rollback + 409.
      3. RN-004 → calcular Total_Venta = Cantidad × Precio (snapshot).
      4. RN-003 → decrementar Stock en el objeto ORM (el commit al final persiste).
      5. Registrar la fila en Venta.
    """
    ventas_creadas: list[Venta] = []

    for item in data.items:
        # ── RN-001: El producto debe existir ──────────────────────────────
        producto = db.query(Producto).filter(
            Producto.ID_Producto == item.ID_Producto
        ).first()
        if not producto:
            db.rollback()
            raise ProductoNoEncontrado(item.ID_Producto)

        # ── RN-002: El stock debe ser suficiente ──────────────────────────
        if producto.Stock < item.Cantidad_Vendida:
            db.rollback()
            raise StockInsuficiente(
                nombre=producto.Nombre_Producto,
                stock_actual=producto.Stock,
                cantidad_solicitada=item.Cantidad_Vendida,
            )

        # ── RN-004: Snapshot del precio + cálculo del total ───────────────
        precio_snapshot = Decimal(str(producto.Precio))
        total_venta     = precio_snapshot * item.Cantidad_Vendida

        # ── RN-003: Descontar stock inmediatamente en la misma transacción ─
        producto.Stock -= item.Cantidad_Vendida

        nueva_venta = Venta(
            ID_Producto      = producto.ID_Producto,
            Cantidad_Vendida = item.Cantidad_Vendida,
            Precio           = precio_snapshot,   # Guardamos el precio del momento
            Total_Venta      = total_venta,        # RN-004
            Fecha            = date.today(),
        )
        db.add(nueva_venta)
        ventas_creadas.append(nueva_venta)

    # Commit único: si algo falló arriba ya hicimos rollback explícito
    db.commit()

    # Refrescar para obtener los IDs generados y las relaciones cargadas
    for v in ventas_creadas:
        db.refresh(v)

    total_general = sum(v.Total_Venta for v in ventas_creadas)

    return VentaCarritoResponse(
        message       = f"Se registraron {len(ventas_creadas)} venta(s) exitosamente.",
        ventas        = [_build_response(v) for v in ventas_creadas],
        total_general = total_general,
    )


def get_all(db: Session, limit: int = 50) -> list[VentaResponse]:
    """Historial de ventas ordenado por más reciente primero."""
    ventas = (
        db.query(Venta)
        .order_by(Venta.Fecha.desc(), Venta.ID_Venta.desc())
        .limit(limit)
        .all()
    )
    return [_build_response(v) for v in ventas]


def get_by_id(db: Session, id_venta: int) -> VentaResponse:
    from app.shared.exceptions import VentaNoEncontrada
    venta = db.query(Venta).filter(Venta.ID_Venta == id_venta).first()
    if not venta:
        raise VentaNoEncontrada(id_venta)
    return _build_response(venta)