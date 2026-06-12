'use client';

import React, { useState, useEffect } from 'react';
import { ClinicalService, MedicalRecord } from '../../../src/services/clinical';
import { AppointmentService, AppointmentListItem } from '../../../src/services/appointments';
import TriageFormModal from '../../../src/components/triage/TriageFormModal';
import TriageDetailsModal from '../../../src/components/triage/TriageDetailsModal';
import { Search, SlidersHorizontal, Eye, Activity, Heart, Thermometer, ShieldAlert } from 'lucide-react';

export default function TriageListPage() {
  const [appointments, setAppointments] = useState<AppointmentListItem[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<AppointmentListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentListItem | null>(null);
  const [recordToEdit, setRecordToEdit] = useState<MedicalRecord | null>(null);
  
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

  // Cargar citas del día de hoy
  const loadTodayData = async () => {
    try {
      setLoading(true);
      const data = await AppointmentService.getTodayAppointments();
      setAppointments(data || []);
      setFilteredAppointments(data || []);
    } catch (error) {
      console.error('Error al cargar las citas para triaje:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTodayData();
  }, []);

  // Buscador inteligente en tiempo real
  useEffect(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) {
      setFilteredAppointments(appointments);
      return;
    }

    const filtered = appointments.filter(a => 
      (a.patient_full_name && a.patient_full_name.toLowerCase().includes(term)) ||
      (a.doctor_full_name && a.doctor_full_name.toLowerCase().includes(term))
    );
    setFilteredAppointments(filtered);
  }, [searchTerm, appointments]);

  // Acción: Presionar el botón para tomar o modificar signos vitales
  const handleTakeTriageClick = async (appointment: AppointmentListItem) => {
    setSelectedAppointment(appointment);
    
    if (appointment.medical_record_id) {
      // Si ya tiene un registro clínico/triaje, lo cargamos para editar sus signos vitales
      try {
        const fullRecordData = await ClinicalService.getById(appointment.medical_record_id);
        setRecordToEdit(fullRecordData);
      } catch (error) {
        console.error("Error al recuperar triaje existente:", error);
        alert("No se pudieron recuperar las constantes vitales previas.");
        return;
      }
    } else {
      // Si es un paciente nuevo de hoy, el formulario vendrá limpio y listo para rellenar
      setRecordToEdit(null);
    }
    setIsModalOpen(true);
  };

  // Acción: Ver la ficha informativa de signos vitales ya guardados
  const handleViewDetails = async (appointment: AppointmentListItem) => {
    if (!appointment.medical_record_id) {
      alert("Este paciente aún no cuenta con un registro de signos vitales capturado.");
      return;
    }

    try {
      setIsDetailsOpen(true);
      const fullRecordData = await ClinicalService.getById(appointment.medical_record_id);
      setSelectedRecord(fullRecordData);
    } catch (error) {
      console.error("Error al obtener el reporte detallado:", error);
      alert("No se pudo cargar el reporte de constantes vitales.");
      setIsDetailsOpen(false);
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50/50">
      {/* Header optimizado sin el botón de creación libre */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Estación de Triaje y Signos Vitales</h1>
          <p className="text-xs text-slate-500 mt-0.5">Listado de citas programadas para hoy. Capture las constantes vitales antes de derivar al paciente con el médico.</p>
        </div>
      </div>

      {/* Tarjetas informativas de control */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Activity size={18} /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pacientes Agendados Hoy</p>
            <p className="text-lg font-black text-slate-800 leading-tight">{appointments.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl"><Heart size={18} /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Evaluados (Listos)</p>
            <p className="text-lg font-black text-slate-800 leading-tight">
              {appointments.filter(a => a.status === 'TRIAGED' || a.medical_record_id).length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4 shadow-sm">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl"><Thermometer size={18} /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-bold">Pendientes de Triaje</p>
            <p className="text-lg font-black text-slate-800 leading-tight">
              {appointments.filter(a => a.status !== 'TRIAGED' && !a.medical_record_id).length}
            </p>
          </div>
        </div>
      </div>

      {/* Buscador */}
      <div className="bg-white p-3 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-3 shadow-sm">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Buscar paciente o médico para triaje rápido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 text-xs transition-all outline-none"
          />
        </div>
        <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 transition-all">
          <SlidersHorizontal size={14} />
          Filtrar por Especialidad
        </button>
      </div>

      {/* Tabla Maestra de Triaje */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="p-3.5">Paciente</th>
                <th className="p-3.5">Médico Destino</th>
                <th className="p-3.5">Hora de Cita</th>
                <th className="p-3.5">Estado de Triaje</th>
                <th className="p-3.5 text-center">Acciones Operativas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
              {loading && 
                ([...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="p-3.5"><div className="h-3.5 bg-slate-100 rounded-lg w-2/3"></div></td>
                    ))}
                  </tr>
                )))
              }

              {!loading && filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-400 italic">
                    No se registran citas médicas programadas para la fecha de hoy.
                  </td>
                </tr>
              )}

              {!loading && filteredAppointments.map((appointment) => {
                const isTriaged = !!appointment.medical_record_id || appointment.status === 'TRIAGED';
                
                return (
                  <tr key={appointment.id} className="hover:bg-slate-50/50 transition-all">
                    <td className="p-3.5 font-bold text-slate-900">{appointment.patient_full_name}</td>
                    <td className="p-3.5 text-slate-700">{appointment.doctor_full_name}</td>
                    <td className="p-3.5 text-blue-600 font-semibold">{appointment.appointment_time}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wide ${
                        isTriaged 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' 
                          : 'bg-amber-50 text-amber-700 border-amber-200/60 animate-pulse'
                      }`}>
                        {isTriaged ? 'Evaluado' : 'Esperando Triaje'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center justify-center gap-2">
                        {isTriaged ? (
                          <>
                            <button 
                              onClick={() => handleViewDetails(appointment)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-[11px] transition-all"
                            >
                              <Eye size={12} /> Ver Signos
                            </button>
                            <button 
                              onClick={() => handleTakeTriageClick(appointment)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg font-bold text-[11px] transition-all"
                            >
                              Modificar
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => handleTakeTriageClick(appointment)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-[11px] shadow-sm shadow-blue-500/10 transition-all"
                          >
                            <Activity size={12} /> Tomar Signos Vitales
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 🛠️ MODAL INTERACTIVO DE TOMA DE CONSTANTES (CORREGIDO)       */}
      {/* ============================================================ */}
      <TriageFormModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setRecordToEdit(null);
          setSelectedAppointment(null);
        }}
        clinicalService={ClinicalService}
        recordToEdit={recordToEdit}
        
        // 👇 CAMBIAMOS EL NOMBRE DEL PROP AQUÍ PARA QUE COINCIDA CON TU MODAL
        selectedAppointment={selectedAppointment} 
        
        onSuccess={() => {
          loadTodayData(); // Recarga las citas para reflejar que cambió de estado
          setIsModalOpen(false);
        }}
      />

      {/* Modal informativo */}
      <TriageDetailsModal 
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedRecord(null);
        }}
        record={selectedRecord}
      />
    </div>
  );
}