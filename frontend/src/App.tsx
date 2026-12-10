import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/layout/AdminLayout';
import ClienteManager from './components/ClienteManager';
import InventarioManager from './components/InventarioManager';
import CajaManager from './components/CajaManager';
import PedidoManager from './components/PedidoManager';

function DashboardPlaceholder() {
  return (
    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-yellow-500">
      <h2 className="text-2xl font-bold text-blue-800 mb-2">Resumen Financiero</h2>
      <p className="text-gray-600">Los gráficos y KPIs se implementarán en el HU05.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<DashboardPlaceholder />} />
          <Route path="pedidos" element={<PedidoManager />} /> {/* <-- NUEVA RUTA */}
          <Route path="clientes" element={<ClienteManager />} />
          <Route path="inventario" element={<InventarioManager />} />
          <Route path="caja" element={<CajaManager />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}