'use client';

import React, { useState, useEffect } from 'react';
import { PatientService, PatientListItem } from '../../../src/services/patients';
import PatientFormModal from '../../../src/components/patients/PatientFormModal';
import PatientDetailsModal from '../../../src/components/patients/PatientDetailsModal';
import { Search, UserPlus, SlidersHorizontal, Trash2, Edit3, Eye, UserCheck, Users, ShieldAlert } from 'lucide-react';

export default function PatientsListPage() {
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<PatientListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // ESTADOS DEL MODAL FORMULARIO (CREAR / EDITAR)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [patientToEdit, setPatientToEdit] = useState<any | null>(null);
  
  // ESTADOS PARA EL MODAL DE DETALLE
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientListItem | null>(null);

  // Manejador para consultar y abrir la edición profunda
  const handleEditClick = async (patientItem: PatientListItem) => {
    try {
      // Consultamos el expediente completo al servicio por ID para no perder campos en el backend
      const fullPatientData = await PatientService.getById(patientItem.id);
      setPatientToEdit(fullPatientData);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error al cargar los datos clínicos para edición:", error);
      alert("No se pudieron recuperar los datos completos del paciente.");
    }
  };

  // Manejador para ver la ficha clínica detallada
  const handleViewDetails = async (patientItem: PatientListItem) => {
    try {
      // Seteamos inmediatamente los datos que ya tenemos en la tabla para evitar lag visual
      setSelectedPatient(patientItem);
      setIsDetailsOpen(true);

      // Consultamos al servicio seguro los campos detallados
      const fullPatientData = await PatientService.getById(patientItem.id);

      if (fullPatientData) {
        setSelectedPatient(prev => ({
          ...prev,
          ...fullPatientData
        }));
      }
    } catch (error) {
      console.error("Error al obtener el expediente completo desde el servicio:", error);
    }
  };

  // Cargar datos desde el Backend de Django al montar
  useEffect(() => {
    async function loadPatients() {
      try {
        setLoading(true);
        const data = await PatientService.getAll();
        setPatients(data);
        setFilteredPatients(data);
      } catch (error) {
        console.error('Error al cargar pacientes:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPatients();
  }, []);

  // Motor de búsqueda local fluido
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = patients.filter(p => 
      p.full_name.toLowerCase().includes(term) ||
      p.medical_record_number.toLowerCase().includes(term) ||
      (p.national_id && p.national_id.includes(term))
    );
    setFilteredPatients(filtered);
  }, [searchTerm, patients]);

  // Manejo de eliminación (Soft-Delete)
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de que deseas dar de baja al paciente ${name}?`)) {
      try {
        await PatientService.delete(id);
        setPatients(prev => prev.filter(p => p.id !== id));
        alert('Paciente dado de baja correctamente.');
      } catch (error) {
        alert('Hubo un error al eliminar al paciente.');
      }
    }
  };

  // Mapeo estilizado de géneros
  const renderGenderBadge = (gender: string) => {
    const styles: Record<string, string> = {
      'MALE': 'bg-blue-50 text-blue-700 border-blue-200',
      'FEMALE': 'bg-pink-50 text-pink-700 border-pink-200',
      'OTHER': 'bg-purple-50 text-purple-700 border-purple-200',
      'UNKNOWN': 'bg-slate-50 text-slate-500 border-slate-200',
    };

    const labels: Record<string, string> = { 
      'MALE': 'Masculino', 
      'FEMALE': 'Femenino', 
      'OTHER': 'Otro', 
      'UNKNOWN': 'Sin especificar' 
    };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles[gender] || styles['UNKNOWN']}`}>
        {labels[gender] || 'Sin especificar'}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50/50">
      
      {/* HEADER DE LA SECCIÓN */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Módulo de Pacientes</h1>
          <p className="text-sm text-slate-500">Gestiona las historias clínicas, datos demográficos y seguros del hospital.</p>
        </div>
        <button 
          onClick={() => {
            setPatientToEdit(null); // Asegura limpiar cualquier edición previa
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all shadow-blue-500/10"
        >
          <UserPlus size={18} />
          Registrar Nuevo Paciente
        </button>
      </div>

      {/* TARJETAS DE INDICADORES RÁPIDOS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Users size={22} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase">Total Registrados</p>
            <p className="text-xl font-bold text-slate-800">{patients.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><UserCheck size={22} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase">Pacientes Activos</p>
            <p className="text-xl font-bold text-slate-800">{patients.filter(p => p.is_active).length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><ShieldAlert size={22} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase">Resultados de Búsqueda</p>
            <p className="text-xl font-bold text-slate-800">{filteredPatients.length}</p>
          </div>
        </div>
      </div>

      {/* BARRA DE CONTROLES: BÚSQUEDA Y FILTROS */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Buscar por Nombre, Historia Clínica o Cédula/DNI..."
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

      {/* TABLA DE PACIENTES */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm shadow-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="p-4">Hist. Clínica / DNI</th>
                <th className="p-4">Paciente</th>
                <th className="p-4">Género</th>
                <th className="p-4">Sangre</th>
                <th className="p-4">Contacto</th>
                <th className="p-4">Aseguradora</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              
              {/* ESTADO DE CARGA (SKELETON) */}
              {loading && 
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="p-4">
                        <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                      </td>
                    ))}
                  </tr>
                ))
              }

              {/* LISTA VACÍA */}
              {!loading && filteredPatients.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-slate-400">
                    No se encontraron pacientes registrados o que coincidan con la búsqueda.
                  </td>
                </tr>
              )}

              {/* RENDER DE FILAS */}
              {!loading && filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-slate-50/80 transition-all">
                  <td className="p-4">
                    <div className="font-semibold text-slate-900">{patient.medical_record_number}</div>
                    <div className="text-xs text-slate-400">{patient.national_id || 'Sin Documento'}</div>
                  </td>
                  <td className="p-4 font-medium text-slate-800">{patient.full_name}</td>
                  <td className="p-4">{renderGenderBadge(patient.gender)}</td>
                  <td className="p-4">
                    <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-xs">
                      {patient.blood_type || 'N/R'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="text-xs font-medium text-slate-700">{patient.phone || 'Sin Teléfono'}</div>
                    <div className="text-xs text-slate-400">{patient.email || 'Sin Email'}</div>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-medium text-slate-600">
                      {patient.insurance_provider_name || 'Particular / Ninguno'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button 
                        title="Ver Ficha Clínica"
                        onClick={() => handleViewDetails(patient)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        title="Editar Datos" 
                        onClick={() => handleEditClick(patient)}
                        className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        title="Dar de Baja" 
                        onClick={() => handleDelete(patient.id, patient.full_name)}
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
      <PatientFormModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setPatientToEdit(null);
        }}
        patientService={PatientService}
        patientToEdit={patientToEdit}
        onSuccess={(savedPatient) => {
          if (patientToEdit) {
            // Si estábamos editando, mutamos la lista reemplazando al paciente antiguo con el modificado
            const updatedList = patients.map(p => p.id === savedPatient.id ? savedPatient : p);
            setPatients(updatedList);
          } else {
            // Si es un paciente nuevo, lo inyectamos al principio del array
            setPatients([savedPatient, ...patients]);
          }
          alert(patientToEdit ? "Cambios guardados con éxito" : "Paciente registrado exitosamente");
        }}
      />

      {/* DETALLES DE FICHA CLÍNICA */}
      <PatientDetailsModal 
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedPatient(null);
        }}
        patient={selectedPatient}
      />

    </div>
  );
}