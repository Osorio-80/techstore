"""
domains/dashboard/service.py — Métricas agregadas para el Dashboard.

POR QUÉ calcular en el backend y no en el frontend:
  - Un solo query agrupado en la BD es órdenes de magnitud más rápido
    que traer todos los registros al frontend y sumar con JS.
  - Si hay 50.000 ventas, traerlas todas al frontend para sumar sería
    catastrófico en rendimiento y ancho de banda.
"""
from datetime        import date, timedelta
from decimal         import Decimal
from sqlalchemy.orm  import Session
from sqlalchemy      import func, and_
from app.domains.inventario.models import Producto
from app.domains.ventas.models     import Venta
from app.domains.proveedores.models import Proveedor


def get_metricas(db: Session) -> dict:
    hoy = date.today()

    # ── Totales de productos ────────────────────────────────────────────────
    total_productos    = db.query(func.count(Producto.ID_Producto)).scalar() or 0
    productos_con_stock = db.query(func.count(Producto.ID_Producto)).filter(
        Producto.Stock > 0
    ).scalar() or 0
    productos_sin_stock = db.query(func.count(Producto.ID_Producto)).filter(
        Producto.Stock == 0
    ).scalar() or 0
    productos_bajo_stock = db.query(func.count(Producto.ID_Producto)).filter(
        and_(Producto.Stock > 0, Producto.Stock <= 3)
    ).scalar() or 0

    # ── Ventas del día ────────────────────────────────────────────────────
    ventas_hoy = db.query(
        func.count(Venta.ID_Venta),
        func.coalesce(func.sum(Venta.Total_Venta), Decimal("0"))
    ).filter(Venta.Fecha == hoy).one()

    # ── Ventas totales históricas ─────────────────────────────────────────
    ventas_total = db.query(
        func.count(Venta.ID_Venta),
        func.coalesce(func.sum(Venta.Total_Venta), Decimal("0"))
    ).one()

    # ── Ventas de los últimos 7 días (para el gráfico de barras) ─────────
    inicio_semana = hoy - timedelta(days=6)
    ventas_semana_raw = (
        db.query(Venta.Fecha, func.sum(Venta.Total_Venta).label("total"))
        .filter(Venta.Fecha >= inicio_semana)
        .group_by(Venta.Fecha)
        .order_by(Venta.Fecha)
        .all()
    )
    ventas_semana = [
        {"fecha": str(row.Fecha), "total": float(row.total)}
        for row in ventas_semana_raw
    ]

    # ── Distribución de stock por categoría (para el pie chart) ──────────
    categorias_raw = (
        db.query(Producto.Categoria, func.count(Producto.ID_Producto).label("cantidad"))
        .group_by(Producto.Categoria)
        .all()
    )
    categorias = [{"name": row.Categoria, "value": row.cantidad} for row in categorias_raw]

    # ── Últimas 8 ventas para la tabla del dashboard ──────────────────────
    ultimas_ventas = (
        db.query(Venta)
        .order_by(Venta.Fecha.desc(), Venta.ID_Venta.desc())
        .limit(8)
        .all()
    )

    return {
        "kpis": {
            "total_productos":      total_productos,
            "productos_con_stock":  productos_con_stock,
            "productos_sin_stock":  productos_sin_stock,
            "alertas_bajo_stock":   productos_bajo_stock + productos_sin_stock,
            "ventas_hoy_cantidad":  ventas_hoy[0],
            "ventas_hoy_total":     float(ventas_hoy[1]),
            "ventas_historico_cantidad": ventas_total[0],
            "ventas_historico_total":    float(ventas_total[1]),
        },
        "grafico_semana": ventas_semana,
        "grafico_categorias": categorias,
        "ultimas_ventas": [
            {
                "ID_Venta":         v.ID_Venta,
                "Nombre_Producto":  v.producto.Nombre_Producto if v.producto else "—",
                "Cantidad_Vendida": v.Cantidad_Vendida,
                "Precio":           float(v.Precio),
                "Total_Venta":      float(v.Total_Venta),
                "Fecha":            str(v.Fecha),
            }
            for v in ultimas_ventas
        ],
    }