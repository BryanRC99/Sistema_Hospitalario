'use client';

import React, { useState, useEffect } from 'react';
import { 
  InsuranceService, 
  InsuranceProvider, 
  InsuranceProviderListItem 
} from '../../../src/services/insurance';
import InsuranceFormModal from '../../../src/components/insurance/InsuranceFormModal';
import InsuranceDetailsModal from '../../../src/components/insurance/InsuranceDetailsModal';
import { Search, Plus, SlidersHorizontal, Trash2, Edit3, Eye, ShieldCheck, Building2, ShieldAlert } from 'lucide-react';

export default function InsuranceListPage() {
  // Estado adaptado al ListSerializer optimizado del backend
  const [providers, setProviders] = useState<InsuranceProviderListItem[]>([]);
  const [filteredProviders, setFilteredProviders] = useState<InsuranceProviderListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // ESTADOS DEL MODAL FORMULARIO (CREAR / EDITAR) - Requieren el esquema de datos completo
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [providerToEdit, setProviderToEdit] = useState<InsuranceProvider | null>(null);
  
  // ESTADOS PARA EL MODAL DE DETALLE - Requiere el esquema de datos completo
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<InsuranceProvider | null>(null);

  // Cargar datos desde el Backend de Django al montar
  useEffect(() => {
    async function loadProviders() {
      try {
        setLoading(true);
        const data = await InsuranceService.getAll();
        setProviders(data);
        setFilteredProviders(data);
      } catch (error) {
        console.error('Error al cargar las aseguradoras:', error);
      } finally {
        setLoading(false);
      }
    }
    loadProviders();
  }, []);

  // Motor de búsqueda local fluido (idéntico al de pacientes)
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = providers.filter(p => 
      p.name.toLowerCase().includes(term) ||
      (p.contact_email && p.contact_email.toLowerCase().includes(term)) ||
      (p.contact_phone && p.contact_phone.includes(term))
    );
    setFilteredProviders(filtered);
  }, [searchTerm, providers]);

  // Manejador para consultar y abrir la edición profunda
  const handleEditClick = async (providerItem: InsuranceProviderListItem) => {
    try {
      // Consultamos el expediente completo al detalle por ID (DetailSerializer)
      const fullProviderData = await InsuranceService.getById(providerItem.id);
      setProviderToEdit(fullProviderData);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error al cargar los datos institucionales para edición:", error);
      alert("No se pudieron recuperar los datos completos de la aseguradora.");
    }
  };

  // Manejador para ver la ficha detallada del convenio (Optimizado y libre de lag)
  const handleViewDetails = async (providerItem: InsuranceProviderListItem) => {
    try {
      // 1. Inyectamos preventivamente la estructura parcial disponible para renderizar instantáneamente el modal
      setSelectedProvider(providerItem as InsuranceProvider);
      setIsDetailsOpen(true);

      // 2. Traemos de inmediato el objeto con las notas completas desde Django
      const fullProviderData = await InsuranceService.getById(providerItem.id);

      if (fullProviderData) {
        // 3. Seteamos la respuesta pura del backend para alimentar el modal de detalle
        setSelectedProvider(fullProviderData);
      }
    } catch (error) {
      console.error("Error al obtener el expediente completo del convenio desde el servicio:", error);
      alert("No se pudo cargar la información detallada de la aseguradora.");
    }
  };

  // Manejo de eliminación (Soft-Delete)
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de que deseas dar de baja a la aseguradora ${name}?`)) {
      try {
        await InsuranceService.delete(id);
        setProviders(prev => prev.filter(p => p.id !== id));
        alert('Aseguradora dada de baja correctamente.');
      } catch (error) {
        alert('Hubo un error al eliminar la aseguradora.');
      }
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50/50">
      
      {/* HEADER DE LA SECCIÓN */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Catálogo de Aseguradoras</h1>
          <p className="text-sm text-slate-500">Gestiona las entidades prestadoras, convenios institucionales y políticas de cobertura.</p>
        </div>
        <button 
          onClick={() => {
            setProviderToEdit(null); // Asegura limpiar cualquier residuo de edición previa
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all shadow-blue-500/10"
        >
          <Plus size={18} />
          Registrar Nuevo Convenio
        </button>
      </div>

      {/* TARJETAS DE INDICADORES RÁPIDOS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Building2 size={22} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase">Total Registradas</p>
            <p className="text-xl font-bold text-slate-800">{providers.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><ShieldCheck size={22} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase">Convenios Activos</p>
            <p className="text-xl font-bold text-slate-800">{providers.filter(p => p.is_active).length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><ShieldAlert size={22} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase">Resultados de Búsqueda</p>
            <p className="text-xl font-bold text-slate-800">{filteredProviders.length}</p>
          </div>
        </div>
      </div>

      {/* BARRA DE CONTROLES: BÚSQUEDA Y FILTROS */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Buscar por Aseguradora, Canales de Validación, Email o Teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
          />
        </div>
        <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-700 transition-all">
          <SlidersHorizontal size={16} />
          Filtros Avanzados
        </button>
      </div>

      {/* TABLA DE ASEGURADORAS */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm shadow-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="p-4">Razón Social</th>
                <th className="p-4">Contacto de Validación</th>
                <th className="p-4">Dirección Matriz</th>
                <th className="p-4">Estado del Convenio</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              
              {/* ESTADO DE CARGA (SKELETON ANIMADO) */}
              {loading && 
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="p-4">
                        <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                      </td>
                    ))}
                  </tr>
                ))
              }

              {/* LISTA VACÍA */}
              {!loading && filteredProviders.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-400">
                    No se encontraron aseguradoras registradas o que coincidan con la búsqueda.
                  </td>
                </tr>
              )}

              {/* RENDER DE FILAS */}
              {!loading && filteredProviders.map((provider) => (
                <tr key={provider.id} className="hover:bg-slate-50/80 transition-all">
                  <td className="p-4 font-bold text-slate-900">{provider.name}</td>
                  <td className="p-4">
                    <div className="text-xs font-medium text-slate-700">{provider.contact_phone || 'Sin Teléfono'}</div>
                    <div className="text-xs text-slate-400">{provider.contact_email || 'Sin Email'}</div>
                  </td>
                  <td className="p-4 text-xs max-w-xs truncate text-slate-500">
                    {provider.address || <span className="italic text-slate-300">No especificada</span>}
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      provider.is_active 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {provider.is_active ? 'Vigente' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button 
                        title="Ver Expediente de Convenio"
                        onClick={() => handleViewDetails(provider)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        title="Editar Datos" 
                        onClick={() => handleEditClick(provider)}
                        className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        title="Dar de Baja" 
                        onClick={() => handleDelete(provider.id, provider.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORMULARIO DINÁMICO (CREAR / EDITAR) */}
      <InsuranceFormModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setProviderToEdit(null);
        }}
        insuranceService={InsuranceService}
        providerToEdit={providerToEdit}
        onSuccess={async (savedProvider) => {
          if (providerToEdit) {
            // Si editamos, actualizamos el registro en la lista local mapeando los tipos de visualización
            const updatedList = providers.map(p => p.id === savedProvider.id ? (savedProvider as unknown as InsuranceProviderListItem) : p);
            setProviders(updatedList);
            alert("Cambios guardados con éxito");
          } else {
            // Si es nuevo, forzamos recarga limpia desde la API para asegurar consistencia estructural
            const freshData = await InsuranceService.getAll();
            setProviders(freshData);
            alert("Aseguradora registrada exitosamente");
          }
          setIsModalOpen(false);
        }}
      />

      {/* DETALLES DE EXPEDIENTE CORPORATIVO */}
      <InsuranceDetailsModal 
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedProvider(null);
        }}
        provider={selectedProvider}
      />

    </div>
  );
}