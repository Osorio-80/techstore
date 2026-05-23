# TechStore MVP — Backend FastAPI

## Árbol de directorios

```
backend/
├── .env.example              ← Copia como .env y configura tus credenciales
├── requirements.txt
├── database/
│   └── init.sql              ← DDL SQL Server + Mock Data (ejecutar primero)
└── app/
    ├── __init__.py
    ├── main.py               ← Entrypoint: FastAPI app + routers + CORS
    ├── config.py             ← Pydantic Settings (lee el .env)
    ├── database.py           ← SQLAlchemy engine + get_db() dependency
    ├── shared/
    │   ├── __init__.py
    │   └── exceptions.py     ← Excepciones HTTP de negocio centralizadas
    └── domains/
        ├── __init__.py
        ├── dashboard/
        │   ├── __init__.py
        │   ├── service.py    ← Queries agregadas para KPIs
        │   └── router.py     ← GET /api/v1/dashboard/metricas
        ├── proveedores/
        │   ├── __init__.py
        │   ├── models.py     ← ORM: tabla Proveedor
        │   ├── schemas.py    ← Pydantic: request/response
        │   ├── service.py    ← CRUD lógica
        │   └── router.py     ← /api/v1/proveedores
        ├── inventario/
        │   ├── __init__.py
        │   ├── models.py     ← ORM: tabla Producto (RN-005: FK NOT NULL)
        │   ├── schemas.py
        │   ├── service.py    ← CRUD + validaciones (RN-005, duplicados)
        │   └── router.py     ← /api/v1/inventario/productos
        └── ventas/
            ├── __init__.py
            ├── models.py     ← ORM: tabla Venta
            ├── schemas.py
            ├── service.py    ← RN-001, RN-002, RN-003, RN-004 (transacción atómica)
            └── router.py     ← /api/v1/ventas
```

---

## Setup paso a paso

### 1. Base de Datos — SQL Server

```sql
-- En SQL Server Management Studio (SSMS) o Azure Data Studio:
-- Ejecuta el archivo: database/init.sql
```

Asegúrate de tener instalado **ODBC Driver 17 for SQL Server**:
- Windows: [Descargar aquí](https://aka.ms/odbc17)
- Verifica: `odbcad32.exe` → pestaña "Controladores"

---

### 2. Backend — Python + FastAPI

```bash
# Clona/ubícate en la carpeta backend/
cd backend

# Crea entorno virtual (recomendado)
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac

# Instala dependencias
pip install -r requirements.txt

# Configura las credenciales
cp .env.example .env
# Edita .env con tu servidor y contraseña de SQL Server

# Levanta el servidor
uvicorn app.main:app --reload --port 8000
```

El servidor queda disponible en:
- **API**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs ← Prueba los endpoints aquí
- **ReDoc**: http://localhost:8000/redoc

---

### 3. Conectar el Frontend React

Reemplaza los `useState` iniciales de `App.jsx` con llamadas al backend:

```js
// src/api.js — Helper centralizado
const BASE = "http://localhost:8000/api/v1";

export const api = {
  productos:   () => fetch(`${BASE}/inventario/productos`).then(r => r.json()),
  ventas:      () => fetch(`${BASE}/ventas`).then(r => r.json()),
  proveedores: () => fetch(`${BASE}/proveedores`).then(r => r.json()),
  dashboard:   () => fetch(`${BASE}/dashboard/metricas`).then(r => r.json()),

  // Confirmar venta (carrito completo)
  confirmarVenta: (items) => fetch(`${BASE}/ventas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map(i => ({
        ID_Producto:      i.ID_Producto,
        Cantidad_Vendida: i.cantidad,
      }))
    }),
  }).then(r => r.json()),
};
```

---

## Endpoints disponibles

| Método | Ruta                                | Descripción                          |
|--------|-------------------------------------|--------------------------------------|
| GET    | `/api/v1/dashboard/metricas`        | KPIs + gráficos + últimas ventas     |
| GET    | `/api/v1/proveedores`               | Listar proveedores                   |
| POST   | `/api/v1/proveedores`               | Crear proveedor                      |
| PUT    | `/api/v1/proveedores/{id}`          | Actualizar proveedor                 |
| DELETE | `/api/v1/proveedores/{id}`          | Eliminar proveedor                   |
| GET    | `/api/v1/inventario/productos`      | Listar productos                     |
| GET    | `/api/v1/inventario/productos/bajo-stock` | Alertas de stock crítico       |
| POST   | `/api/v1/inventario/productos`      | Crear producto (RN-005)              |
| PUT    | `/api/v1/inventario/productos/{id}` | Actualizar producto                  |
| DELETE | `/api/v1/inventario/productos/{id}` | Eliminar producto                    |
| GET    | `/api/v1/ventas`                    | Historial de ventas                  |
| POST   | `/api/v1/ventas`                    | Registrar venta (RN-001~004)         |
| GET    | `/api/v1/ventas/{id}`               | Detalle de una venta                 |
| GET    | `/health`                           | Estado del servidor y BD             |

---

## Reglas de negocio — Tabla de trazabilidad

| Regla   | Descripción                              | Capa implementada               |
|---------|------------------------------------------|---------------------------------|
| RN-001  | Bloquear venta si producto no existe     | `ventas/service.py` → HTTP 404  |
| RN-002  | Bloquear venta si stock insuficiente     | `ventas/service.py` → HTTP 409  |
| RN-003  | Descontar stock al confirmar venta       | `ventas/service.py` (transacción atómica) |
| RN-004  | Total_Venta = Cantidad × Precio snapshot | `ventas/service.py` + CHECK BD  |
| RN-005  | Producto requiere proveedor (NOT NULL)   | `inventario/service.py` + FK BD |
