"""
domains/inventario/service.py — Lógica de negocio del dominio Inventario.

Reglas de negocio implementadas aquí:
  - RN-005: Valida que el ID_Proveedor exista antes de crear/editar un producto.
  - Validación de duplicados: bloquea nombres de producto repetidos.

POR QUÉ el servicio hace el JOIN manualmente en vez de usar lazy loading:
  - Evitar el problema N+1 queries: si tuviéramos 100 productos y accediéramos
    a .proveedor en cada uno dentro de un loop, SQLAlchemy haría 100 SELECTs
    adicionales. Haciendo el JOIN en una sola query es O(1) viajes a la BD.
"""
from sqlalchemy.orm  import Session
from sqlalchemy      import func
from app.domains.inventario.models   import Producto
from app.domains.inventario.schemas  import ProductoCreate, ProductoUpdate, ProductoResponse
from app.domains.proveedores.models  import Proveedor
from app.shared.exceptions           import (
    ProductoNoEncontrado, ProveedorNoEncontrado, ProductoDuplicado
)


def _enrich(producto: Producto) -> ProductoResponse:
    """Construye el schema de respuesta enriquecido con el nombre del proveedor."""
    data = ProductoResponse.model_validate(producto)
    data.Nombre_Proveedor = (
        producto.proveedor.Nombre_Proveedor if producto.proveedor else None
    )
    return data


def get_all(db: Session) -> list[ProductoResponse]:
    # JOIN explícito en una sola query — evita N+1
    productos = (
        db.query(Producto)
        .join(Proveedor, Producto.ID_Proveedor == Proveedor.ID_Proveedor)
        .order_by(Producto.ID_Producto)
        .all()
    )
    return [_enrich(p) for p in productos]


def get_by_id(db: Session, id_producto: int) -> ProductoResponse:
    producto = (
        db.query(Producto)
        .filter(Producto.ID_Producto == id_producto)
        .first()
    )
    if not producto:
        raise ProductoNoEncontrado(id_producto)
    return _enrich(producto)


def _get_orm(db: Session, id_producto: int) -> Producto:
    """Retorna el objeto ORM raw (para operaciones de escritura)."""
    p = db.query(Producto).filter(Producto.ID_Producto == id_producto).first()
    if not p:
        raise ProductoNoEncontrado(id_producto)
    return p


def _validate_proveedor(db: Session, id_proveedor: int) -> None:
    """RN-005: Fuerza que el proveedor exista antes de asignarlo."""
    existe = db.query(Proveedor).filter(
        Proveedor.ID_Proveedor == id_proveedor
    ).first()
    if not existe:
        raise ProveedorNoEncontrado(id_proveedor)


def _validate_nombre_unico(db: Session, nombre: str, exclude_id: int | None = None) -> None:
    """Bloquea registros duplicados por nombre (case-insensitive)."""
    q = db.query(Producto).filter(
        func.upper(Producto.Nombre_Producto) == nombre.upper()
    )
    if exclude_id:
        q = q.filter(Producto.ID_Producto != exclude_id)
    if q.first():
        raise ProductoDuplicado(nombre)


def create(db: Session, data: ProductoCreate) -> ProductoResponse:
    _validate_proveedor(db, data.ID_Proveedor)   # RN-005
    _validate_nombre_unico(db, data.Nombre_Producto)

    nuevo = Producto(
        Nombre_Producto=data.Nombre_Producto,
        Categoria=data.Categoria,
        Precio=data.Precio,
        Stock=data.Stock,
        ID_Proveedor=data.ID_Proveedor,
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return _enrich(nuevo)


def update(db: Session, id_producto: int, data: ProductoUpdate) -> ProductoResponse:
    _validate_proveedor(db, data.ID_Proveedor)          # RN-005
    _validate_nombre_unico(db, data.Nombre_Producto, exclude_id=id_producto)

    producto = _get_orm(db, id_producto)
    producto.Nombre_Producto = data.Nombre_Producto
    producto.Categoria       = data.Categoria
    producto.Precio          = data.Precio
    producto.Stock           = data.Stock
    producto.ID_Proveedor    = data.ID_Proveedor
    db.commit()
    db.refresh(producto)
    return _enrich(producto)


def delete(db: Session, id_producto: int) -> dict:
    producto = _get_orm(db, id_producto)
    nombre = producto.Nombre_Producto
    db.delete(producto)
    db.commit()
    return {"message": f"Producto '{nombre}' eliminado correctamente."}


def get_bajo_stock(db: Session, umbral: int = 3) -> list[ProductoResponse]:
    """Retorna productos con stock <= umbral. Alimenta las alertas del Dashboard."""
    productos = (
        db.query(Producto)
        .filter(Producto.Stock <= umbral)
        .order_by(Producto.Stock)
        .all()
    )
    return [_enrich(p) for p in productos]