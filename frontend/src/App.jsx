import { useState, useEffect } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Truck, TrendingUp,
  AlertTriangle, DollarSign, Plus, Search, Edit2, Trash2,
  X, Check, Bell, User, ShoppingBag, ArrowUpRight,
  Minus, CreditCard, CheckCircle, Box, Tag, BarChart2
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

// ─────────────────────────────────────────────────────────────
// MOCK DATA — Simula la BD hasta conectar el backend FastAPI
// ─────────────────────────────────────────────────────────────
const initialProveedores = [
  { ID_Proveedor: 1, Nombre_Proveedor: "SAMSUNG COLOMBIA" },
  { ID_Proveedor: 2, Nombre_Proveedor: "APPLE LATINOAMERICA" },
  { ID_Proveedor: 3, Nombre_Proveedor: "LENOVO COLOMBIA" },
  { ID_Proveedor: 4, Nombre_Proveedor: "LG ELECTRONICS" },
];

const initialProductos = [
  { ID_Producto: 1, Nombre_Producto: "GALAXY S24 ULTRA",   Categoria: "SMARTPHONE", Precio: 3500000, Stock: 15, ID_Proveedor: 1 },
  { ID_Producto: 2, Nombre_Producto: "IPHONE 15 PRO",      Categoria: "SMARTPHONE", Precio: 4200000, Stock: 8,  ID_Proveedor: 2 },
  { ID_Producto: 3, Nombre_Producto: "LENOVO THINKPAD X1", Categoria: "LAPTOP",     Precio: 5800000, Stock: 3,  ID_Proveedor: 3 },
  { ID_Producto: 4, Nombre_Producto: "LG ULTRAFINE 4K",    Categoria: "MONITOR",    Precio: 2100000, Stock: 0,  ID_Proveedor: 4 },
  { ID_Producto: 5, Nombre_Producto: "GALAXY TAB S9",      Categoria: "TABLET",     Precio: 1800000, Stock: 12, ID_Proveedor: 1 },
  { ID_Producto: 6, Nombre_Producto: "AIRPODS PRO 3",      Categoria: "AUDIO",      Precio: 950000,  Stock: 2,  ID_Proveedor: 2 },
];

const initialVentas = [
  { ID_Venta: 1, Nombre_Producto: "GALAXY S24 ULTRA",   Cantidad_Vendida: 2, Precio: 3500000, Total_Venta: 7000000, fecha: "2025-05-19" },
  { ID_Venta: 2, Nombre_Producto: "IPHONE 15 PRO",      Cantidad_Vendida: 1, Precio: 4200000, Total_Venta: 4200000, fecha: "2025-05-19" },
  { ID_Venta: 3, Nombre_Producto: "LENOVO THINKPAD X1", Cantidad_Vendida: 1, Precio: 5800000, Total_Venta: 5800000, fecha: "2025-05-18" },
  { ID_Venta: 4, Nombre_Producto: "GALAXY TAB S9",      Cantidad_Vendida: 3, Precio: 1800000, Total_Venta: 5400000, fecha: "2025-05-18" },
  { ID_Venta: 5, Nombre_Producto: "AIRPODS PRO 3",      Cantidad_Vendida: 2, Precio: 950000,  Total_Venta: 1900000, fecha: "2025-05-17" },
];

// Datos mockeados para el gráfico de barras semanal
const ventasSemana = [
  { dia: "LUN", ventas: 12.5 }, { dia: "MAR", ventas: 8.9 },
  { dia: "MIÉ", ventas: 15.2 }, { dia: "JUE", ventas: 9.8 },
  { dia: "VIE", ventas: 18.4 }, { dia: "SÁB", ventas: 22.1 },
  { dia: "DOM", ventas: 5.6  },
];

const PIE_COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"];

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
const fmt = (val) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency", currency: "COP", maximumFractionDigits: 0,
  }).format(val);

// ─────────────────────────────────────────────────────────────
// TOAST — Retroalimentación visual de acciones (3 seg)
// ─────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const bg = { success: "bg-emerald-500", error: "bg-red-500", warning: "bg-amber-500" };
  const Icon = { success: Check, error: X, warning: AlertTriangle }[type];

  return (
    <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 ${bg[type]} text-white px-4 py-3 rounded-xl shadow-xl`}>
      <Icon size={16} />
      <span className="text-sm font-medium max-w-xs">{message}</span>
      <button onClick={onClose} className="ml-1 opacity-70 hover:opacity-100"><X size={14} /></button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard",   label: "Dashboard",        icon: LayoutDashboard },
  { id: "pos",         label: "Punto de Venta",   icon: ShoppingCart },
  { id: "inventario",  label: "Inventario",        icon: Package },
  { id: "proveedores", label: "Proveedores",       icon: Truck },
];

function Sidebar({ view, onNav }) {
  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-slate-900 flex flex-col z-30">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <Box size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">TechStore</p>
            <p className="text-slate-400 text-xs mt-0.5">Panel de Gestión</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-slate-600 text-xs font-semibold uppercase tracking-widest px-3 pb-2">Módulos</p>
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNav(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
              view === id
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/40"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </nav>

      {/* User badge */}
      <div className="px-3 py-4 border-t border-slate-700/60">
        <div className="flex items-center gap-3 px-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <User size={14} className="text-white" />
          </div>
          <div>
            <p className="text-white text-xs font-semibold">Administrador</p>
            <p className="text-slate-500 text-xs">admin@techstore.co</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────
// TOPBAR
// ─────────────────────────────────────────────────────────────
function Topbar({ title, subtitle, alertas }) {
  return (
    <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-slate-800 font-bold text-lg leading-none">{title}</h2>
        <p className="text-slate-400 text-sm mt-0.5">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        {alertas > 0 && (
          <div className="hidden md:flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-full">
            <AlertTriangle size={13} /> {alertas} alertas de stock
          </div>
        )}
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors">
          <Bell size={17} className="text-slate-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
        </button>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────
function KPICard({ icon: Icon, label, value, sub, colorClass, bgClass }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-slate-500 text-xs font-semibold uppercase tracking-wide">{label}</span>
        <div className={`w-10 h-10 ${bgClass} rounded-xl flex items-center justify-center`}>
          <Icon size={18} className={colorClass} />
        </div>
      </div>
      <div>
        <p className="text-slate-800 text-2xl font-bold leading-none">{value}</p>
        {sub && <p className="text-slate-400 text-xs mt-1.5 flex items-center gap-1"><ArrowUpRight size={11} className="text-emerald-500" />{sub}</p>}
      </div>
    </div>
  );
}

function Dashboard({ productos, ventas }) {
  const today = new Date().toISOString().split("T")[0];
  const ventasHoy = ventas.filter(v => v.fecha === today || v.fecha === "2025-05-19");
  const totalHoy  = ventasHoy.reduce((s, v) => s + v.Total_Venta, 0);
  const totalAll  = ventas.reduce((s, v) => s + v.Total_Venta, 0);
  const bajoStock = productos.filter(p => p.Stock > 0 && p.Stock <= 3).length;
  const sinStock  = productos.filter(p => p.Stock === 0).length;

  // Datos para el pie chart derivados de productos reales
  const catMap = productos.reduce((acc, p) => { acc[p.Categoria] = (acc[p.Categoria] || 0) + 1; return acc; }, {});
  const pieData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-lg text-xs">
          <p className="font-semibold text-slate-700">{payload[0].payload.dia ?? payload[0].payload.name}</p>
          <p className="text-indigo-600 font-bold">${payload[0].value}M COP</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={DollarSign} label="Ventas de Hoy"    value={fmt(totalHoy)}       sub="+12.5% vs ayer"        bgClass="bg-indigo-50"  colorClass="text-indigo-600" />
        <KPICard icon={Package}    label="Total Productos"  value={productos.length}     sub={`${productos.filter(p=>p.Stock>0).length} con stock`} bgClass="bg-emerald-50" colorClass="text-emerald-600" />
        <KPICard icon={AlertTriangle} label="Bajo Stock"   value={bajoStock + sinStock} sub={`${sinStock} sin stock`} bgClass="bg-amber-50"   colorClass="text-amber-600" />
        <KPICard icon={TrendingUp} label="Ingresos Totales" value={fmt(totalAll)}        sub="Historial completo"     bgClass="bg-violet-50"  colorClass="text-violet-600" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-4">
        {/* Bar Chart — Ventas semanales */}
        <div className="col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-slate-700 font-semibold text-sm">Ventas de la Semana</h3>
              <p className="text-slate-400 text-xs">Millones de COP</p>
            </div>
            <span className="text-xs bg-indigo-50 text-indigo-600 font-semibold px-3 py-1 rounded-full">Esta semana</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ventasSemana} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="dia" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc" }} />
              <Bar dataKey="ventas" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart — Distribución de categorías */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="text-slate-700 font-semibold text-sm mb-1">Stock por Categoría</h3>
          <p className="text-slate-400 text-xs mb-3">Distribución actual</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value" strokeWidth={0}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, fontSize: 11, border: "1px solid #e2e8f0" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {pieData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-slate-600 flex-1 truncate">{d.name}</span>
                <span className="font-bold text-slate-700">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-slate-700 font-semibold text-sm">Últimas Transacciones</h3>
          <span className="text-xs text-indigo-600 font-semibold cursor-pointer hover:underline">Ver historial →</span>
        </div>
        {ventas.length === 0 ? (
          <div className="py-14 text-center">
            <BarChart2 size={36} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400 text-sm font-medium">Aún no hay ventas registradas</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                {["ID Venta", "Producto", "Cantidad", "Precio Unit.", "Total"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {ventas.slice(0, 6).map(v => (
                <tr key={v.ID_Venta} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5 text-slate-400 font-mono text-xs">#{String(v.ID_Venta).padStart(4, "0")}</td>
                  <td className="px-5 py-3.5 text-slate-700 font-semibold">{v.Nombre_Producto}</td>
                  <td className="px-5 py-3.5 text-slate-500">{v.Cantidad_Vendida} uds.</td>
                  <td className="px-5 py-3.5 text-slate-500">{fmt(v.Precio)}</td>
                  <td className="px-5 py-3.5">
                    <span className="text-indigo-600 font-bold">{fmt(v.Total_Venta)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PUNTO DE VENTA (POS)
// Implementa: RN-001, RN-002, RN-003, RN-004
// ─────────────────────────────────────────────────────────────
function POS({ productos, onVenta, showToast }) {
  const [search, setSearch] = useState("");
  const [cart, setCart]     = useState([]);
  const [success, setSuccess] = useState(false);

  const filtered = productos.filter(p =>
    p.Nombre_Producto.toLowerCase().includes(search.toLowerCase()) ||
    p.Categoria.toLowerCase().includes(search.toLowerCase())
  );

  // RN-001 + RN-002: Valida que el producto exista y tenga stock antes de agregar
  const addToCart = (p) => {
    if (p.Stock <= 0) {
      showToast("⛔ RN-002: Stock insuficiente. Venta bloqueada.", "error");
      return;
    }
    setCart(prev => {
      const found = prev.find(c => c.ID_Producto === p.ID_Producto);
      if (found) {
        if (found.cantidad >= p.Stock) { showToast("Stock máximo alcanzado para este producto.", "warning"); return prev; }
        return prev.map(c => c.ID_Producto === p.ID_Producto ? { ...c, cantidad: c.cantidad + 1 } : c);
      }
      return [...prev, { ...p, cantidad: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(c => {
      if (c.ID_Producto !== id) return c;
      const nq = c.cantidad + delta;
      if (nq <= 0) return null;
      if (nq > c.Stock) { showToast("Cantidad supera el stock disponible.", "warning"); return c; }
      return { ...c, cantidad: nq };
    }).filter(Boolean));
  };

  // RN-004: Total exacto = Cantidad × Precio por ítem
  const total = cart.reduce((s, c) => s + c.Precio * c.cantidad, 0);

  // RN-003: Descuento de inventario lo maneja el padre (onVenta)
  const confirmar = () => {
    if (!cart.length) { showToast("Agrega productos al carrito primero.", "warning"); return; }
    onVenta(cart);
    setCart([]);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2800);
  };

  if (success) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="text-center animate-pulse">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={42} className="text-emerald-500" />
          </div>
          <h3 className="text-slate-800 text-xl font-bold">¡Venta Registrada!</h3>
          <p className="text-slate-500 text-sm mt-1">Inventario actualizado automáticamente — RN-003 ✓</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-5 gap-5 h-full">
      {/* Panel izquierdo — buscador + grilla de productos */}
      <div className="col-span-3 space-y-4">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o categoría..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
          {filtered.map(p => (
            <button
              key={p.ID_Producto}
              onClick={() => addToCart(p)}
              disabled={p.Stock === 0}
              className={`bg-white rounded-xl p-4 border text-left transition-all duration-150 ${
                p.Stock === 0
                  ? "border-red-100 bg-red-50/40 opacity-60 cursor-not-allowed"
                  : "border-slate-100 hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5"
              }`}
            >
              <div className="flex items-start justify-between mb-2.5">
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">{p.Categoria}</span>
                {p.Stock === 0
                  ? <span className="text-xs text-red-500 font-bold">SIN STOCK</span>
                  : p.Stock <= 3
                    ? <span className="text-xs text-amber-500 font-semibold">{p.Stock} uds ⚠</span>
                    : <span className="text-xs text-emerald-600 font-semibold">{p.Stock} uds</span>
                }
              </div>
              <p className="text-slate-700 text-sm font-bold leading-snug">{p.Nombre_Producto}</p>
              <p className="text-indigo-600 font-extrabold text-sm mt-1.5">{fmt(p.Precio)}</p>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-2 py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200">
              <Search size={32} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">Sin resultados para "{search}"</p>
            </div>
          )}
        </div>
      </div>

      {/* Panel derecho — carrito */}
      <div className="col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col max-h-[620px]">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <ShoppingBag size={16} className="text-indigo-600" />
          <h3 className="font-bold text-slate-700 text-sm">Carrito</h3>
          {cart.length > 0 && (
            <span className="ml-auto text-xs bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full">
              {cart.reduce((s, c) => s + c.cantidad, 0)} ítems
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {cart.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBag size={36} className="text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm font-medium">Carrito vacío</p>
              <p className="text-slate-300 text-xs mt-1">Selecciona productos a la izquierda</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.ID_Producto} className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-700 truncate leading-snug">{item.Nombre_Producto}</p>
                  <p className="text-xs text-indigo-500 font-semibold mt-0.5">{fmt(item.Precio)}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => updateQty(item.ID_Producto, -1)} className="w-6 h-6 rounded-lg bg-slate-200 hover:bg-slate-300 flex items-center justify-center">
                    <Minus size={9} className="text-slate-600" />
                  </button>
                  <span className="w-7 text-center text-xs font-extrabold text-slate-800">{item.cantidad}</span>
                  <button onClick={() => updateQty(item.ID_Producto, 1)} className="w-6 h-6 rounded-lg bg-slate-200 hover:bg-slate-300 flex items-center justify-center">
                    <Plus size={9} className="text-slate-600" />
                  </button>
                </div>
                <button onClick={() => setCart(c => c.filter(x => x.ID_Producto !== item.ID_Producto))} className="text-slate-300 hover:text-red-400 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-700">{fmt(total)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800">TOTAL</span>
            <span className="text-lg font-extrabold text-indigo-600">{fmt(total)}</span>
          </div>
          {/* RN-004: El total se calcula como Cantidad × Precio en tiempo real */}
          <p className="text-slate-400 text-xs">RN-004 ✓ Total = Σ(Cantidad × Precio)</p>
          <button
            onClick={confirmar}
            disabled={!cart.length}
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all text-sm shadow-md shadow-indigo-200"
          >
            <CreditCard size={16} /> Confirmar Venta
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// INVENTARIO — CRUD completo
// Implementa: RN-005 (proveedor obligatorio)
// ─────────────────────────────────────────────────────────────
const EMPTY_P = { Nombre_Producto: "", Categoria: "", Precio: "", Stock: "", ID_Proveedor: "" };

function Inventario({ productos, proveedores, onAdd, onEdit, onDelete, showToast }) {
  const [search, setSearch] = useState("");
  const [modal,  setModal]  = useState(null);
  const [form,   setForm]   = useState(EMPTY_P);

  const filtered = productos.filter(p =>
    p.Nombre_Producto.toLowerCase().includes(search.toLowerCase()) ||
    p.Categoria.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd  = () => { setForm(EMPTY_P); setModal({ mode: "add" }); };
  const openEdit = (p) => { setForm({ ...p }); setModal({ mode: "edit", id: p.ID_Producto }); };

  const setField = (key, raw) => {
    // Campos de texto → uppercase automático (requerimiento UX)
    const v = ["Nombre_Producto", "Categoria"].includes(key) ? raw.toUpperCase() : raw;
    setForm(f => ({ ...f, [key]: v }));
  };

  const save = () => {
    if (!form.Nombre_Producto || !form.Categoria || form.Precio === "" || form.Stock === "") {
      showToast("Completa todos los campos.", "warning"); return;
    }
    // RN-005: Proveedor NO puede ser nulo
    if (!form.ID_Proveedor) {
      showToast("⛔ RN-005: Debes seleccionar un proveedor.", "error"); return;
    }
    const data = {
      ...form, Nombre_Producto: form.Nombre_Producto.toUpperCase(),
      Categoria: form.Categoria.toUpperCase(),
      Precio: parseFloat(form.Precio),
      Stock: parseInt(form.Stock),
      ID_Proveedor: parseInt(form.ID_Proveedor),
    };
    if (modal.mode === "add") { onAdd(data); showToast("Producto registrado exitosamente.", "success"); }
    else { onEdit({ ...data, ID_Producto: modal.id }); showToast("Producto actualizado.", "success"); }
    setModal(null);
  };

  const provNombre = (id) => proveedores.find(p => p.ID_Proveedor === id)?.Nombre_Proveedor ?? "—";

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar producto por nombre o categoría..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          />
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all">
          <Plus size={16} /> Nuevo Producto
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Package size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 font-semibold">Sin productos para mostrar</p>
            <p className="text-slate-400 text-sm mt-1">Agrega tu primer producto con el botón de arriba</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {["#", "Nombre", "Categoría", "Precio", "Stock", "Proveedor", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(p => (
                <tr key={p.ID_Producto} className="hover:bg-slate-50/70 transition-colors group">
                  <td className="px-4 py-3.5 text-xs text-slate-400 font-mono">#{p.ID_Producto}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-700">{p.Nombre_Producto}</td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">{p.Categoria}</span>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-700">{fmt(p.Precio)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full ${
                      p.Stock === 0 ? "bg-red-100 text-red-600"
                      : p.Stock <= 3 ? "bg-amber-100 text-amber-700"
                      : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {p.Stock === 0 ? "SIN STOCK" : `${p.Stock} uds`}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500 max-w-36 truncate">{provNombre(p.ID_Proveedor)}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => { onDelete(p.ID_Producto); showToast("Producto eliminado.", "success"); }} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-800">{modal.mode === "add" ? "Registrar Producto" : "Editar Producto"}</h3>
                <p className="text-xs text-slate-400 mt-0.5">Los campos de texto se guardan en MAYÚSCULAS</p>
              </div>
              <button onClick={() => setModal(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X size={17} /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1.5 block tracking-wide">NOMBRE DEL PRODUCTO *</label>
                <input value={form.Nombre_Producto} onChange={e => setField("Nombre_Producto", e.target.value)}
                  placeholder="Ej. GALAXY S24 ULTRA"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 mb-1.5 block tracking-wide">CATEGORÍA *</label>
                  <input value={form.Categoria} onChange={e => setField("Categoria", e.target.value)}
                    placeholder="Ej. SMARTPHONE"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 mb-1.5 block tracking-wide">STOCK *</label>
                  <input type="number" min="0" value={form.Stock} onChange={e => setField("Stock", e.target.value)}
                    placeholder="0"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1.5 block tracking-wide">PRECIO (COP) *</label>
                <input type="number" min="0" step="0.01" value={form.Precio} onChange={e => setField("Precio", e.target.value)}
                  placeholder="3500000"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1.5 block tracking-wide">PROVEEDOR * — RN-005</label>
                <select value={form.ID_Proveedor} onChange={e => setField("ID_Proveedor", e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                  <option value="">Selecciona un proveedor</option>
                  {proveedores.map(pr => (
                    <option key={pr.ID_Proveedor} value={pr.ID_Proveedor}>{pr.Nombre_Proveedor}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 hover:bg-slate-50 font-medium transition-colors">
                Cancelar
              </button>
              <button onClick={save} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm">
                {modal.mode === "add" ? "Registrar" : "Guardar Cambios"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PROVEEDORES — CRUD básico
// ─────────────────────────────────────────────────────────────
function Proveedores({ proveedores, onAdd, onDelete, showToast }) {
  const [nombre, setNombre]     = useState("");
  const [showForm, setShowForm] = useState(false);

  const save = () => {
    if (!nombre.trim()) { showToast("Ingresa el nombre del proveedor.", "warning"); return; }
    onAdd({ Nombre_Proveedor: nombre.trim().toUpperCase() });
    setNombre("");
    setShowForm(false);
    showToast("Proveedor registrado.", "success");
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex justify-end">
        <button onClick={() => setShowForm(s => !s)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95 shadow-sm">
          <Plus size={16} /> Nuevo Proveedor
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border-2 border-indigo-200 p-5 flex items-end gap-3 shadow-sm">
          <div className="flex-1">
            <label className="text-xs font-bold text-slate-500 mb-1.5 block tracking-wide">NOMBRE DEL PROVEEDOR</label>
            <input
              value={nombre}
              onChange={e => setNombre(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === "Enter" && save()}
              placeholder="Ej. SAMSUNG COLOMBIA"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              autoFocus
            />
          </div>
          <button onClick={save} className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">Guardar</button>
          <button onClick={() => setShowForm(false)} className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400"><X size={16} /></button>
        </div>
      )}

      {proveedores.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-slate-200">
          <Truck size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-semibold">Aún no hay proveedores registrados</p>
          <p className="text-slate-400 text-sm mt-1">Agrega tu primer proveedor con el botón de arriba</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {proveedores.map(pr => (
            <div key={pr.ID_Proveedor} className="bg-white rounded-xl border border-slate-100 px-5 py-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center">
                  <Truck size={19} className="text-indigo-600" />
                </div>
                <div>
                  <p className="text-slate-800 font-bold text-sm">{pr.Nombre_Proveedor}</p>
                  <p className="text-slate-400 text-xs mt-0.5">ID #{String(pr.ID_Proveedor).padStart(3, "0")}</p>
                </div>
              </div>
              <button
                onClick={() => { onDelete(pr.ID_Proveedor); showToast("Proveedor eliminado.", "success"); }}
                className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// APP PRINCIPAL — Orchestrator de estado global
// ─────────────────────────────────────────────────────────────
const PAGE_META = {
  dashboard:   { title: "Dashboard",        subtitle: "Resumen general de operaciones del día" },
  pos:         { title: "Punto de Venta",   subtitle: "Registra ventas y actualiza el inventario en tiempo real" },
  inventario:  { title: "Inventario",        subtitle: "Gestión completa de productos — CRUD con reglas de negocio" },
  proveedores: { title: "Proveedores",       subtitle: "Administra tu red de proveedores (RN-005)" },
};

export default function App() {
  const [view,        setView]        = useState("dashboard");
  const [productos,   setProductos]   = useState(initialProductos);
  const [ventas,      setVentas]      = useState(initialVentas);
  const [proveedores, setProveedores] = useState(initialProveedores);
  const [toast,       setToast]       = useState(null);

  const showToast = (message, type = "success") => setToast({ message, type });

  // RN-003: Al confirmar venta → descontar stock + registrar en historial
  const handleVenta = (cart) => {
    const nuevas = cart.map((item, i) => ({
      ID_Venta: ventas.length + i + 1,
      Nombre_Producto: item.Nombre_Producto,
      Cantidad_Vendida: item.cantidad,
      Precio: item.Precio,
      // RN-004: Total_Venta = Cantidad × Precio
      Total_Venta: item.Precio * item.cantidad,
      fecha: new Date().toISOString().split("T")[0],
    }));
    setVentas(v => [...nuevas, ...v]);
    // RN-003: Descuento inmediato del inventario
    setProductos(ps => ps.map(p => {
      const enCarrito = cart.find(c => c.ID_Producto === p.ID_Producto);
      return enCarrito ? { ...p, Stock: p.Stock - enCarrito.cantidad } : p;
    }));
    showToast(`Venta registrada — ${fmt(cart.reduce((s,c) => s + c.Precio * c.cantidad, 0))}`, "success");
  };

  const alertas = productos.filter(p => p.Stock <= 3).length;

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <Sidebar view={view} onNav={setView} />

      <main className="ml-64 flex-1 flex flex-col min-h-screen overflow-hidden">
        <Topbar {...PAGE_META[view]} alertas={alertas} />

        <div className="flex-1 p-8 overflow-y-auto">
          {view === "dashboard" && (
            <Dashboard productos={productos} ventas={ventas} />
          )}
          {view === "pos" && (
            <POS productos={productos} onVenta={handleVenta} showToast={showToast} />
          )}
          {view === "inventario" && (
            <Inventario
              productos={productos}
              proveedores={proveedores}
              onAdd={p  => setProductos(ps => [...ps, { ...p, ID_Producto: Date.now() }])}
              onEdit={p => setProductos(ps => ps.map(x => x.ID_Producto === p.ID_Producto ? p : x))}
              onDelete={id => setProductos(ps => ps.filter(p => p.ID_Producto !== id))}
              showToast={showToast}
            />
          )}
          {view === "proveedores" && (
            <Proveedores
              proveedores={proveedores}
              onAdd={p  => setProveedores(ps => [...ps, { ...p, ID_Proveedor: Date.now() }])}
              onDelete={id => setProveedores(ps => ps.filter(p => p.ID_Proveedor !== id))}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}