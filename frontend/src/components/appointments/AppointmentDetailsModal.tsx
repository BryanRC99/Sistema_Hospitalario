'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, Stethoscope, User, CheckCircle, ShieldAlert, Layers } from 'lucide-react';
import { Appointment } from '../../../src/services/appointments';

interface AppointmentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
}

export default function AppointmentDetailsModal({ isOpen, onClose, appointment }: AppointmentDetailsModalProps) {
  
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1"><CheckCircle size={12}/> COMPLETADA</span>;
      case 'CONFIRMED':
        return <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200 flex items-center gap-1"><CheckCircle size={12}/> CONFIRMADA</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1"><ShieldAlert size={12}/> CANCELADA</span>;
      case 'NO_SHOW':
        return <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1"><ShieldAlert size={12}/> PACIENTE NO ASISTIÓ</span>;
      default:
        return <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">PENDIENTE</span>;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && appointment && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50" />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 15 }} 
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-xl flex flex-col max-h-[85vh] pointer-events-auto overflow-hidden border border-slate-100"
            >
              
              {/* HEADER */}
              <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                    <Calendar size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block -mb-0.5">Gestión de Turnos</span>
                    <h2 className="text-sm font-bold text-slate-800">Ficha Informativa de la Cita</h2>
                  </div>
                </div>
                <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                  <X size={16} />
                </button>
              </div>
              
              {/* CUERPO INFORMATIVO */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs bg-slate-50/30 flex-1">
                
                {/* Entidades Relacionales Primarias */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Paciente Beneficiario</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2">
                      <User size={14} className="text-teal-600 shrink-0"/> 
                      {/* Corregido: Renderiza la propiedad de nombre legible resuelta por Django */}
                      <span className="truncate">
                        {appointment.patient_name || "Paciente asignado"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Médico Asignado</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2">
                      <Stethoscope size={14} className="text-teal-600 shrink-0"/> 
                      {/* Corregido: Renderiza el nombre del doctor */}
                      <span className="truncate">
                        {appointment.doctor_name || "Médico asignado"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Planificación y Horario */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fecha Asignada</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2">
                      <Calendar size={14} className="text-slate-400 shrink-0"/>
                      <span>{appointment.appointment_date}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bloque Temporal</span>
                    <div className="font-semibold text-teal-700 flex items-center gap-2">
                      <Clock size={14} className="text-teal-500 shrink-0"/>
                      <span>{appointment.start_time?.substring(0, 5)} hrs - {appointment.end_time?.substring(0, 5)} hrs</span>
                    </div>
                  </div>
                </div>

                {/* Especialidad / Departamento */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Especialidad Médica</span>
                    <div className="text-slate-600 flex items-center gap-2">
                      <Layers size={13} className="text-slate-400"/>
                      <span className="truncate">{appointment.specialty_name || 'General / Consulta Externa'}</span>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Departamento Clínico</span>
                    <div className="text-slate-600 flex items-center gap-2">
                      <Layers size={13} className="text-slate-400"/>
                      {/* Preparado estructuralmente para cuando agregues departamentos en el backend */}
                      <span className="truncate">{appointment.department_name || 'Por definir'}</span>
                    </div>
                  </div>
                </div>

                {/* Motivos Clínicos */}
                <div className="space-y-3 border-t border-slate-100 pt-3">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Motivo Primario de Consulta</span>
                    <div className="p-3 bg-white border border-slate-100 rounded-xl text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
                      {appointment.reason || 'No se registraron motivos de consulta externa en la admisión.'}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Notas Adicionales de Enfermería o Recepción</span>
                    <div className="p-3 bg-white border border-slate-100 rounded-xl text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
                      {appointment.notes || 'Sin anotaciones complementarias.'}
                    </div>
                  </div>

                  {appointment.status === 'CANCELLED' && appointment.cancellation_reason && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Justificativo de Cancelación</span>
                      <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-700 whitespace-pre-wrap leading-relaxed shadow-sm">
                        {appointment.cancellation_reason}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ACCIONES DEL FOOTER */}
              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-between items-center shrink-0">
                <div>
                  {renderStatusBadge(appointment.status)}
                </div>
                <button 
                  onClick={onClose} 
                  className="px-4 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all"
                >
                  Cerrar Ficha
                </button>
              </div>

            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}