import { useState, useEffect } from 'react';
import { Smartphone, Plus, RefreshCw, Wallet, CreditCard, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CajaManager() {
  const [pagos, setPagos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Estado para mostrar/ocultar el formulario
  const [showForm, setShowForm] = useState(false);

  // Estados para el formulario manual
  const [monto, setMonto] = useState('');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [numeroOperacion, setNumeroOperacion] = useState('');
  const [remitente, setRemitente] = useState('');

  const fetchPagos = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/pagos');
      if (res.ok) {
        const data = await res.json();
        setPagos(data);
      }
    } catch (error) {
      toast.error('Error al cargar el historial de pagos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPagos();
  }, []);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('http://localhost:3000/api/pagos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monto: parseFloat(monto),
          metodoPago,
          numeroOperacion,
          remitente,
          origen: 'PANEL_WEB'
        })
      });

      if (res.ok) {
        toast.success('Pago manual registrado');
        setMonto('');
        setNumeroOperacion('');
        setRemitente('');
        setShowForm(false); // Ocultar formulario al guardar con éxito
        fetchPagos();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Error al registrar el pago');
      }
    } catch (error) {
      toast.error('Error de conexión con el servidor');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Cargando transacciones...</div>;

  const totalIngresos = pagos.reduce((acc, pago) => acc + parseFloat(pago.monto), 0);

  return (
    <div className="space-y-6">
      {/* Cabecera Principal */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Wallet className="text-blue-800" /> Control de Caja y Pagos
          </h2>
          <p className="text-sm text-gray-500 mt-1">Monitoreo de transferencias de la App y cobros manuales.</p>
        </div>
        <div className="flex flex-wrap gap-4 items-center justify-end">
          <div className="text-right border-r pr-4 mr-2 border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase">Ingresos Registrados</p>
            <p className="text-2xl font-bold text-green-600">S/ {totalIngresos.toFixed(2)}</p>
          </div>
          <button onClick={fetchPagos} className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium">
            <RefreshCw size={18} />
          </button>
          <button 
            onClick={() => setShowForm(!showForm)} 
            className="flex items-center gap-2 bg-blue-800 text-white px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors font-medium"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? 'Cancelar' : 'Nuevo Ingreso Manual'}
          </button>
        </div>
      </div>

      {/* Formulario Desplegable (Solo se muestra si showForm es true) */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100 animate-fade-in">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            Registrar Ingreso de Excepción
          </h3>
          <form onSubmit={handleManualSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Monto (S/)</label>
              <input type="number" step="0.10" required value={monto} onChange={(e) => setMonto(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Método</label>
              <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia BCP">Transferencia BCP</option>
                <option value="Yape">Yape (Manual)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Remitente</label>
              <input type="text" value={remitente} onChange={(e) => setRemitente(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="Nombre" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">N° Operación</label>
              <input type="text" value={numeroOperacion} onChange={(e) => setNumeroOperacion(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="Opcional" />
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full bg-green-600 text-white font-medium py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50">
              {isSubmitting ? '...' : 'Guardar'}
            </button>
          </form>
        </div>
      )}

      {/* Feed de Pagos en Vivo (Protagonista) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Smartphone size={20} className="text-purple-600" /> Feed de Transacciones
          </h3>
          <span className="text-sm text-gray-500 font-medium">{pagos.length} registros</span>
        </div>
        <div className="overflow-x-auto h-[600px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white sticky top-0 shadow-sm">
              <tr className="text-gray-500 text-sm border-b border-gray-100">
                <th className="p-4 font-medium">Hora</th>
                <th className="p-4 font-medium">Detalle</th>
                <th className="p-4 font-medium text-center">Método</th>
                <th className="p-4 font-medium text-center">Origen</th>
                <th className="p-4 font-medium text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pagos.map((pago: any) => (
                <tr key={pago.id} className="hover:bg-gray-50 transition-colors text-sm text-gray-700">
                  <td className="p-4 font-medium text-gray-500 whitespace-nowrap">
                    {new Date(pago.fechaHora).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-gray-800">{pago.remitente || 'Sin remitente'}</p>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">Op: {pago.numeroOperacion || 'N/A'}</p>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${pago.metodoPago.includes('Yape') ? 'bg-purple-100 text-purple-700' : pago.metodoPago === 'Efectivo' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {pago.metodoPago}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    {pago.origen === 'APP_ANDROID' ? (
                      <span className="flex items-center justify-center gap-1 text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full"><Smartphone size={12}/> Automático</span>
                    ) : (
                      <span className="flex items-center justify-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full"><CreditCard size={12}/> Web</span>
                    )}
                  </td>
                  <td className="p-4 text-right font-bold text-gray-900 text-base">
                    S/ {parseFloat(pago.monto).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}