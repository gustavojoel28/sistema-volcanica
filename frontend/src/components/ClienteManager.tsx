import { useState, useEffect, type FormEvent } from 'react';
import { Search, Plus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Cliente {
  id: number;
  nombre: string;
  direccion: string;
  telefono: string;
  tipo: string;
}

export default function ClienteManager() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [form, setForm] = useState({ nombre: '', direccion: '', telefono: '', tipo: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchClientes = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/clientes');
      const data = await res.json();
      
      // Validación estricta: solo establecer si es un arreglo
      if (Array.isArray(data)) {
        setClientes(data);
      } else {
        console.error("La API no devolvió un arreglo:", data);
        setClientes([]); 
      }
    } catch (err) {
      toast.error('Error al cargar la base de datos');
      setClientes([]); // Asegurar un arreglo vacío en caso de error de red
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const openModal = (cliente?: Cliente) => {
    if (cliente) {
      setForm({ nombre: cliente.nombre, direccion: cliente.direccion, telefono: cliente.telefono, tipo: cliente.tipo });
      setEditingId(cliente.id);
    } else {
      setForm({ nombre: '', direccion: '', telefono: '', tipo: '' });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!form.nombre || !form.direccion || !form.telefono || !form.tipo) {
      toast.error('Todos los campos son obligatorios');
      return;
    }

    const url = editingId 
      ? `http://localhost:3000/api/clientes/${editingId}` 
      : 'http://localhost:3000/api/clientes';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        toast.success(editingId ? 'Cliente actualizado' : 'Cliente registrado exitosamente');
        setIsModalOpen(false);
        fetchClientes();
      } else {
        toast.error('Error en la operación');
      }
    } catch (error) {
      toast.error('Error de conexión con el servidor');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Estás seguro de dar de baja a este cliente?')) return;
    
    try {
      const res = await fetch(`http://localhost:3000/api/clientes/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        toast.success('Cliente dado de baja');
        fetchClientes();
      } else {
        toast.error('Error al eliminar');
      }
    } catch (error) {
      toast.error('Error de conexión');
    }
  };

  // Aplicar Optional Chaining para proteger el método .toLowerCase() y asegurar el arreglo
  const filteredClientes = (clientes || []).filter(cli => 
    cli?.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Gestión de Clientes</h2>
          <p className="text-sm text-gray-500 mt-1">Administra hogares, empresas y rutas asignadas</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-blue-800 text-white px-5 py-2.5 rounded-lg hover:bg-blue-900 transition-colors font-medium shadow-sm"
        >
          <Plus size={20} /> Nuevo Cliente
        </button>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Buscar cliente por nombre..."
          className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                <th className="p-4 font-semibold">ID</th>
                <th className="p-4 font-semibold">Nombre del Cliente</th>
                <th className="p-4 font-semibold">Dirección de Ruta</th>
                <th className="p-4 font-semibold">Contacto</th>
                <th className="p-4 font-semibold">Tipo</th>
                <th className="p-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClientes?.map(cli => (
                <tr key={cli.id} className="hover:bg-gray-50 transition-colors text-sm text-gray-700">
                  <td className="p-4 font-medium text-gray-900">#{cli.id}</td>
                  <td className="p-4 font-medium">{cli.nombre}</td>
                  <td className="p-4 text-gray-500">{cli.direccion}</td>
                  <td className="p-4">{cli.telefono}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cli.tipo === 'Empresa' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                      {cli.tipo}
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    <button onClick={() => openModal(cli)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(cli.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredClientes?.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No se encontraron clientes registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800">
                {editingId ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre o Razón Social</label>
                <input type="text" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent outline-none"
                  value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección de Entrega</label>
                <input type="text" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent outline-none"
                  value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                  <input type="text" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent outline-none"
                    value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Cliente</label>
                  <select className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent outline-none bg-white"
                    value={form.tipo} onChange={e => setForm({...form, tipo: e.target.value})}>
                    <option value="">Seleccionar...</option>
                    <option value="Hogar">Hogar</option>
                    <option value="Empresa">Empresa</option>
                  </select>
                </div>
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors">
                  Cancelar
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-800 text-white rounded-lg hover:bg-blue-900 font-medium transition-colors shadow-sm">
                  {editingId ? 'Actualizar Datos' : 'Guardar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}