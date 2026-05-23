-- ============================================================
-- TechStore MVP — Script DDL para SQL Server
-- Tipos de datos siguiendo el Diccionario de Datos estricto
-- ============================================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'TechStoreDB')
    CREATE DATABASE TechStoreDB;
GO

USE TechStoreDB;
GO

-- ─────────────────────────────────────────────────────────────
-- TABLA: Proveedor
-- Entidad maestra. Existe antes que Producto (FK dependency).
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Venta',     'U') IS NOT NULL DROP TABLE Venta;
IF OBJECT_ID('Producto',  'U') IS NOT NULL DROP TABLE Producto;
IF OBJECT_ID('Proveedor', 'U') IS NOT NULL DROP TABLE Proveedor;
GO

CREATE TABLE Proveedor (
    ID_Proveedor     INT           IDENTITY(1,1) PRIMARY KEY,
    Nombre_Proveedor VARCHAR(100)  NOT NULL
);
GO

-- ─────────────────────────────────────────────────────────────
-- TABLA: Producto
-- RN-005: ID_Proveedor es NOT NULL — nunca puede existir un
-- producto sin proveedor asociado, garantizado a nivel de BD.
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Producto (
    ID_Producto     INT           IDENTITY(1,1) PRIMARY KEY,
    Nombre_Producto VARCHAR(100)  NOT NULL,
    Categoria       VARCHAR(50)   NOT NULL,
    Precio          DECIMAL(10,2) NOT NULL CHECK (Precio > 0),
    Stock           INT           NOT NULL DEFAULT 0 CHECK (Stock >= 0),
    ID_Proveedor    INT           NOT NULL,  -- RN-005: NOT NULL obligatorio
    CONSTRAINT FK_Producto_Proveedor
        FOREIGN KEY (ID_Proveedor) REFERENCES Proveedor(ID_Proveedor)
);
GO

-- ─────────────────────────────────────────────────────────────
-- TABLA: Venta
-- Precio se guarda como SNAPSHOT del momento de la venta,
-- para preservar el historial aunque el precio cambie luego.
-- Total_Venta = Cantidad_Vendida * Precio (RN-004, nivel BD).
-- ─────────────────────────────────────────────────────────────
CREATE TABLE Venta (
    ID_Venta         INT           IDENTITY(1,1) PRIMARY KEY,
    ID_Producto      INT           NOT NULL,
    Cantidad_Vendida INT           NOT NULL CHECK (Cantidad_Vendida > 0),
    Precio           DECIMAL(10,2) NOT NULL,
    Total_Venta      DECIMAL(10,2) NOT NULL,  -- RN-004: calculado en el servicio
    Fecha            DATE          NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Venta_Producto
        FOREIGN KEY (ID_Producto) REFERENCES Producto(ID_Producto),
    -- Constraint a nivel BD que refuerza RN-004
    CONSTRAINT CK_Total_Venta
        CHECK (Total_Venta = Cantidad_Vendida * Precio)
);
GO

-- ─────────────────────────────────────────────────────────────
-- ÍNDICES: Para acelerar las consultas más frecuentes
-- ─────────────────────────────────────────────────────────────
CREATE INDEX IX_Producto_Proveedor ON Producto(ID_Proveedor);
CREATE INDEX IX_Venta_Producto     ON Venta(ID_Producto);
CREATE INDEX IX_Venta_Fecha        ON Venta(Fecha DESC);
GO

-- ─────────────────────────────────────────────────────────────
-- MOCK DATA — Datos de prueba listos para sustentación
-- ─────────────────────────────────────────────────────────────
SET IDENTITY_INSERT Proveedor ON;
INSERT INTO Proveedor (ID_Proveedor, Nombre_Proveedor) VALUES
    (1, 'SAMSUNG COLOMBIA'),
    (2, 'APPLE LATINOAMERICA'),
    (3, 'LENOVO COLOMBIA'),
    (4, 'LG ELECTRONICS'),
    (5, 'SONY COLOMBIA');
SET IDENTITY_INSERT Proveedor OFF;
GO

SET IDENTITY_INSERT Producto ON;
INSERT INTO Producto (ID_Producto, Nombre_Producto, Categoria, Precio, Stock, ID_Proveedor) VALUES
    (1, 'GALAXY S24 ULTRA',   'SMARTPHONE', 3500000.00, 15, 1),
    (2, 'IPHONE 15 PRO',      'SMARTPHONE', 4200000.00, 8,  2),
    (3, 'LENOVO THINKPAD X1', 'LAPTOP',     5800000.00, 3,  3),
    (4, 'LG ULTRAFINE 4K',    'MONITOR',    2100000.00, 0,  4),
    (5, 'GALAXY TAB S9',      'TABLET',     1800000.00, 12, 1),
    (6, 'AIRPODS PRO 3',      'AUDIO',      950000.00,  2,  2),
    (7, 'SONY WH-1000XM5',    'AUDIO',      1200000.00, 7,  5),
    (8, 'MACBOOK AIR M3',     'LAPTOP',     6900000.00, 5,  2);
SET IDENTITY_INSERT Producto OFF;
GO

SET IDENTITY_INSERT Venta ON;
INSERT INTO Venta (ID_Venta, ID_Producto, Cantidad_Vendida, Precio, Total_Venta, Fecha) VALUES
    (1, 1, 2, 3500000.00, 7000000.00, '2025-05-19'),
    (2, 2, 1, 4200000.00, 4200000.00, '2025-05-19'),
    (3, 3, 1, 5800000.00, 5800000.00, '2025-05-18'),
    (4, 5, 3, 1800000.00, 5400000.00, '2025-05-18'),
    (5, 6, 2, 950000.00,  1900000.00, '2025-05-17'),
    (6, 8, 1, 6900000.00, 6900000.00, '2025-05-16'),
    (7, 7, 2, 1200000.00, 2400000.00, '2025-05-15');
SET IDENTITY_INSERT Venta OFF;
GO

-- Verificación post-inserción
SELECT 'Proveedores' AS Tabla, COUNT(*) AS Registros FROM Proveedor
UNION ALL
SELECT 'Productos',  COUNT(*) FROM Producto
UNION ALL
SELECT 'Ventas',     COUNT(*) FROM Venta;
GO
