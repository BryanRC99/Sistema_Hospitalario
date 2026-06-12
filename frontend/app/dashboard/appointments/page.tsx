'use client';

import React, { useState, useEffect } from 'react';
import { 
  AppointmentService, 
  Appointment, 
  AppointmentListItem 
} from '../../../src/services/appointments';
import AppointmentFormModal from '../../../src/components/appointments/AppointmentFormModal';
import AppointmentDetailsModal from '../../../src/components/appointments/AppointmentDetailsModal';
import { Search, Plus, Trash2, Edit3, Eye, Calendar, Clock, Stethoscope, User, CheckCircle2, XCircle } from 'lucide-react';

export default function AppointmentListPage() {
  const [appointments, setAppointments] = useState<AppointmentListItem[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<AppointmentListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appointmentToEdit, setAppointmentToEdit] = useState<Appointment | null>(null);
  
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Función reutilizable para refrescar la lista de citas (Post-Creación / Post-Edición / Post-Cancelación)
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const data = await AppointmentService.getAll();
      setAppointments(data);
      setFilteredAppointments(data);
    } catch (error) {
      console.error('Error al cargar las citas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // FILTRADO SEGURO: Sincronizado exactamente con las llaves calculadas de tu AppointmentListSerializer
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = appointments.filter(a => {
      const patient = a.patient_full_name?.toLowerCase() || "";
      const doctor = a.doctor_full_name?.toLowerCase() || "";
      const specialty = a.specialty_name?.toLowerCase() || "";
      const status = a.status?.toLowerCase() || "";

      return (
        patient.includes(term) ||
        doctor.includes(term) ||
        specialty.includes(term) ||
        status.includes(term)
      );
    });
    setFilteredAppointments(filtered);
  }, [searchTerm, appointments]);

  const handleEditClick = async (appItem: AppointmentListItem) => {
    try {
      const fullData = await AppointmentService.getById(appItem.id);
      setAppointmentToEdit(fullData);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error al cargar la cita para edición:", error);
      alert("No se pudieron recuperar los datos completos de la cita.");
    }
  };

  const handleViewDetails = async (appItem: AppointmentListItem) => {
    try {
      // Seteo inicial rápido con datos del listado para no mostrar una pantalla vacía
      setSelectedAppointment(appItem as unknown as Appointment);
      setIsDetailsOpen(true);
      
      // Consulta en profundidad al AppointmentDetailSerializer para traer la ficha completa
      const fullData = await AppointmentService.getById(appItem.id);
      if (fullData) setSelectedAppointment(fullData);
    } catch (error) {
      console.error("Error al obtener detalle de cita:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm(`¿Estás seguro de cancelar esta cita médica?`)) {
      try {
        await AppointmentService.delete(id);
        // Volver a pedir los datos al servidor para asegurar consistencia de estados y contadores KPI
        await fetchAppointments();
      } catch (error) {
        alert('Hubo un error al cancelar la cita.');
      }
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50/50">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Agenda Médica</h1>
          <p className="text-sm text-slate-500">Gestión de consultas, especialistas y seguimiento de pacientes.</p>
        </div>
        <button 
          onClick={() => { setAppointmentToEdit(null); setIsModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all"
        >
          <Plus size={18} /> Agendar Consulta
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-lg"><Calendar size={22} /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Citas Totales</p>
            <p className="text-lg font-bold text-slate-800">{appointments.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg"><CheckCircle2 size={22} /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Confirmadas</p>
            <p className="text-lg font-bold text-slate-800">{appointments.filter(a => a.status === 'CONFIRMED').length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><Clock size={22} /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pendientes</p>
            <p className="text-lg font-bold text-slate-800">{appointments.filter(a => a.status === 'PENDING').length}</p>
          </div>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Filtrar por paciente, médico, especialidad o estado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500/20 text-sm"
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
            <tr>
              <th className="p-4">Paciente</th>
              <th className="p-4">Médico / Especialidad</th>
              <th className="p-4">Fecha y Hora</th>
              <th className="p-4">Estado</th>
              <th className="p-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {loading ? (
              [...Array(3)].map((_, i) => <tr key={i} className="animate-pulse h-16 bg-slate-50" />)
            ) : filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-400 font-medium">
                  No se encontraron citas programadas con esos criterios.
                </td>
              </tr>
            ) : (
              filteredAppointments.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  {/* Corregido: Renderiza la llave unificada de paciente */}
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-2">
                    <User size={14} className="text-slate-400"/> {app.patient_full_name}
                  </td>
                  {/* Corregido: Renderiza la llave unificada de doctor */}
                  <td className="p-4">
                    <div className="font-semibold text-slate-700">{app.doctor_full_name}</div>
                    <div className="text-[11px] text-teal-600 flex items-center gap-1">
                      <Stethoscope size={11} /> {app.specialty_name || 'Consulta General'}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-slate-600">{app.appointment_date}</div>
                    <div className="text-[11px] text-slate-400">
                      {app.start_time?.substring(0,5)} - {app.end_time?.substring(0,5)} hrs
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                      app.status === 'CONFIRMED' ? 'bg-teal-50 text-teal-700 border border-teal-200' :
                      app.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      app.status === 'CANCELLED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                      'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => handleViewDetails(app)} className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg" title="Ver detalles"><Eye size={16} /></button>
                      <button onClick={() => handleEditClick(app)} className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg" title="Editar cita"><Edit3 size={16} /></button>
                      <button onClick={() => handleDelete(app.id)} className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg" title="Cancelar cita"><XCircle size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modales integrados con el callback onSuccess para refrescar la grilla de inmediato */}
      <AppointmentFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchAppointments} 
        appointmentToEdit={appointmentToEdit} 
      />
      
      <AppointmentDetailsModal 
        isOpen={isDetailsOpen} 
        onClose={() => setIsDetailsOpen(false)} 
        appointment={selectedAppointment} 
      />
    </div>
  );
}