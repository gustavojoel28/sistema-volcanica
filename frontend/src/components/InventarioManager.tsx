import { useState, useEffect } from 'react';
import { Package, RefreshCw, AlertTriangle, CheckCircle, Truck, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

export default function InventarioManager() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchEstado = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/jornadas/1/estado');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      } else {
        toast.error('No se encontró una jornada activa');
      }
    } catch (error) {
      toast.error('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstado();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Sincronizando con la flota...</div>;
  if (!data) return <div className="p-8 text-center text-gray-500">No hay datos de ruta disponibles.</div>;

  const { jornada, inventario, historialEntregas } = data;

  return (
    <div className="space-y-6">
      {/* Cabecera del Monitor */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Truck className="text-blue-800" /> Monitor de Ruta en Vivo
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Repartidor: <span className="font-semibold text-gray-700">{jornada.repartidor}</span> | 
            Estado: <span className="text-green-600 font-medium ml-1 flex-inline items-center gap-1">🟢 {jornada.estado}</span>
          </p>
        </div>
        <button onClick={fetchEstado} className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium">
          <RefreshCw size={18} /> Actualizar
        </button>
      </div>

      {/* Tarjetas de Métricas (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100 border-l-4 border-l-blue-800">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Stock Actual (Llenos)</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">{inventario.stockActualLlenos} <span className="text-base font-normal text-gray-500">/ {jornada.stockInicial}</span></h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-blue-800"><Package size={24} /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100 border-l-4 border-l-green-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Vacíos Recuperados</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">{inventario.bidonesVaciosRecuperados}</h3>
            </div>
            <div className="p-3 bg-green-50 rounded-lg text-green-600"><CheckCircle size={24} /></div>
          </div>
        </div>

        <div className={`bg-white p-6 rounded-xl shadow-sm border border-l-4 ${inventario.bidonesFaltantes > 0 ? 'border-red-100 border-l-red-500' : 'border-gray-100 border-l-gray-400'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Merma / Faltantes</p>
              <h3 className={`text-3xl font-bold mt-2 ${inventario.bidonesFaltantes > 0 ? 'text-red-600' : 'text-gray-800'}`}>
                {inventario.bidonesFaltantes}
              </h3>
            </div>
            <div className={`p-3 rounded-lg ${inventario.bidonesFaltantes > 0 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400'}`}>
              <AlertTriangle size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de Historial de Entregas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Transacciones Recientes</h3>
          <span className="text-sm text-gray-500 font-medium">{historialEntregas.length} entregas realizadas</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-gray-500 text-sm border-b border-gray-100">
                <th className="p-4 font-medium">Hora</th>
                <th className="p-4 font-medium">Cliente ID</th>
                <th className="p-4 font-medium text-center">Entregados</th>
                <th className="p-4 font-medium text-center">Recuperados</th>
                <th className="p-4 font-medium">Método</th>
                <th className="p-4 font-medium text-right">Ingreso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {historialEntregas.map((entrega: any) => (
                <tr key={entrega.id} className="hover:bg-gray-50 transition-colors text-sm text-gray-700">
                  <td className="p-4 font-medium">{new Date(entrega.fechaHora).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                  <td className="p-4">#{entrega.clienteId}</td>
                  <td className="p-4 text-center font-bold text-blue-800">{entrega.cantidadEntregada}</td>
                  <td className="p-4 text-center font-bold text-green-600">{entrega.envasesRecuperados}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-semibold">{entrega.metodoPago}</span>
                  </td>
                  <td className="p-4 text-right font-medium flex justify-end items-center gap-1 text-gray-900">
                    <DollarSign size={14} className="text-gray-400" /> {entrega.montoPagado}
                  </td>
                </tr>
              ))}
              {historialEntregas.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">Aún no hay entregas registradas en esta ruta.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}