import { Outlet, NavLink } from 'react-router-dom';
import { Users, LayoutDashboard, Package, Receipt, LogOut,ShoppingCart } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

export default function AdminLayout() {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-800 text-white flex flex-col shadow-xl">
        <div className="p-4 flex items-center justify-center bg-blue-900 border-b border-blue-700">
          <img src="/src/assets/Logo_Volcanica_blue.png" alt="Volcánica Logo" className="h-12 bg-white p-1 rounded" />
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <NavLink to="/" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive ? 'bg-yellow-500 text-blue-900 font-bold' : 'hover:bg-blue-700'}`}>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>

          <NavLink to="/pedidos" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive ? 'bg-yellow-500 text-blue-900 font-bold' : 'hover:bg-blue-700'}`}>
            <ShoppingCart size={20} /> Gestión de Pedidos
          </NavLink>

          <NavLink to="/clientes" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive ? 'bg-yellow-500 text-blue-900 font-bold' : 'hover:bg-blue-700'}`}>
            <Users size={20} /> Clientes y Rutas
          </NavLink>

          <NavLink to="/inventario" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive ? 'bg-yellow-500 text-blue-900 font-bold' : 'hover:bg-blue-700'}`}>
            <Package size={20} /> Control de Bidones
          </NavLink>
          
          <NavLink to="/caja" className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive ? 'bg-yellow-500 text-blue-900 font-bold' : 'hover:bg-blue-700'}`}>
            <Receipt size={20} /> Gastos y Caja
          </NavLink>
        </nav>

        <div className="p-4 border-t border-blue-700">
          <button className="flex items-center gap-3 w-full p-3 text-left hover:bg-blue-700 rounded-lg transition-colors">
            <LogOut size={20} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 border-b">
          <h1 className="text-xl font-semibold text-gray-800">Panel de Administración</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600">Jefe de Planta</span>
            <div className="w-8 h-8 bg-blue-800 rounded-full flex items-center justify-center text-white font-bold">
              JP
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto p-8">
          <Outlet /> {/* Aquí se inyectan las vistas según la URL */}
        </div>
      </main>

      <Toaster position="top-right" />
    </div>
  );
}