"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, HeartPulse, ShieldPlus, MapPin, FileText, Calendar, IdCard, Briefcase, Heart } from 'lucide-react';

interface PatientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: any | null; 
}

export default function PatientDetailsModal({ isOpen, onClose, patient }: PatientDetailsModalProps) {
  if (!patient) return null;

  // Formateador de fechas interno seguro
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'No registrada';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Mapeo de género institucionalizado
  const genderLabels: Record<string, string> = {
    'MALE': 'Masculino',
    'FEMALE': 'Femenino',
    'OTHER': 'Otro',
    'UNKNOWN': 'Sin especificar'
  };

  // Obtener iniciales de manera segura previniendo errores de undefined
  const firstNameLetter = patient.first_name ? patient.first_name[0] : (patient.full_name ? patient.full_name[0] : 'P');
  const lastNameLetter = patient.last_name ? patient.last_name[0] : '';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose} 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40" 
          />
          
          {/* Contenedor del Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 py-6 px-4 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 15 }} 
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-4xl flex flex-col max-h-full pointer-events-auto overflow-hidden border border-slate-100"
            >
              
              {/* Header */}
              <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600 font-bold text-sm uppercase">
                    {firstNameLetter}{lastNameLetter}
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block -mb-0.5">Expediente Médico</span>
                    <h2 className="text-sm font-bold text-slate-800">Ficha Integral del Paciente</h2>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Cuerpo de la Información (Scrollable) */}
              <div className="p-5 overflow-y-auto flex-1 bg-slate-50/30 space-y-4">
                
                {/* Banner de Identificación Principal */}
                <div className="bg-gradient-to-r from-teal-600 to-emerald-700 rounded-xl p-4 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-white/20 text-teal-50 px-2 py-0.5 rounded uppercase tracking-wider">
                        HC: {patient.medical_record_number}
                      </span>
                      <span className="text-[10px] font-mono text-teal-100/70">
                        ID: {patient.id}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold tracking-tight">
                      {patient.full_name || `${patient.first_name || ''} ${patient.last_name || ''}`}
                    </h3>
                    <p className="text-xs text-teal-100/90 flex items-center gap-1">
                      <IdCard size={13} className="opacity-80" /> Doc. Identidad: <span className="font-medium">{patient.national_id || 'No provisto'}</span>
                    </p>
                  </div>
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 pt-2 sm:pt-0 border-t border-white/10 sm:border-0">
                    <span className="text-[10px] text-teal-200 uppercase tracking-wider font-medium hidden sm:inline">Estado</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${patient.is_active ? 'bg-emerald-500 text-white shadow-sm' : 'bg-slate-500 text-white'}`}>
                      {patient.is_active ? '● Activo' : '○ Inactivo'}
                    </span>
                  </div>
                </div>

                {/* Grid de Secciones */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Bloque 1: Perfil Demográfico */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <HeartPulse size={14} className="text-teal-600"/> Demografía y Datos Vitales
                    </h4>
                    <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-xs">
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Género</span>
                        <span className="font-semibold text-slate-700">{genderLabels[patient.gender] || 'Sin especificar'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Grupo Sanguíneo</span>
                        <span className="inline-block font-bold text-[10px] bg-rose-50 text-rose-700 border border-rose-100 px-1.5 py-0.5 rounded mt-0.5">
                          {patient.blood_type || 'No Registrado'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Fecha de Nacimiento</span>
                        <span className="font-medium text-slate-700 flex items-center gap-1 mt-0.5">
                          <Calendar size={12} className="text-slate-400"/> {formatDate(patient.birth_date)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Estado Civil</span>
                        <span className="font-medium text-slate-700 capitalize">{patient.marital_status || 'No especificado'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Nacionalidad</span>
                        <span className="font-medium text-slate-700">{patient.nationality || 'No registrada'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Ocupación / Oficio</span>
                        <span className="font-medium text-slate-700 flex items-center gap-1">
                          <Briefcase size={12} className="text-slate-400"/> {patient.occupation || 'No registrada'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bloque 2: Ubicación y Contacto */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <MapPin size={14} className="text-emerald-600"/> Ubicación y Contacto
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Dirección Domiciliaria</span>
                        <span className="font-medium text-slate-600 text-[11px] leading-tight block">{patient.address || 'Sin dirección registrada'}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] font-medium text-slate-400 block">Ciudad</span>
                          <span className="font-medium text-slate-700">{patient.city || 'No provista'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-medium text-slate-400 block">Provincia / Región</span>
                          <span className="font-medium text-slate-700">{patient.province || 'No provista'}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-50">
                        <div>
                          <span className="text-[10px] font-medium text-slate-400 block">Teléfono Principal</span>
                          <span className="font-bold text-teal-600">{patient.phone || 'No provisto'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-medium text-slate-400 block">Correo Electrónico</span>
                          <span className="font-medium text-slate-600 break-all block">{patient.email || 'Sin correo'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bloque 3: Contacto de Emergencia */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <Phone size={14} className="text-amber-600"/> Contacto de Emergencia
                    </h4>
                    {patient.emergency_contact_name ? (
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="text-[10px] font-medium text-slate-400 block">Nombre del Familiar</span>
                          <span className="font-semibold text-slate-800">{patient.emergency_contact_name}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[10px] font-medium text-slate-400 block">Parentesco</span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded mt-0.5">
                              <Heart size={10}/> {patient.emergency_contact_relation || 'No aclarado'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-medium text-slate-400 block">Teléfono</span>
                            <span className="font-bold text-slate-700 block mt-0.5">{patient.emergency_contact_phone || 'No provisto'}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                        <p className="text-[11px] text-slate-400 italic">No se han registrado contactos de emergencia.</p>
                      </div>
                    )}
                  </div>

                  {/* Bloque 4: Datos de Aseguramiento */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <ShieldPlus size={14} className="text-teal-600"/> Cobertura de Seguro
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Entidad Aseguradora</span>
                        <span className={`inline-block text-xs font-bold ${patient.insurance_provider_name ? 'text-slate-800' : 'text-slate-500 italic bg-slate-100 px-2 py-0.5 rounded'}`}>
                          {patient.insurance_provider_name || 'Particular / Ninguno'}
                        </span>
                      </div>
                      {(patient.insurance_provider_name || patient.insurance_number) && (
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-50">
                          <div>
                            <span className="text-[10px] font-medium text-slate-400 block">Nº Póliza / Código</span>
                            <span className="font-mono font-bold text-slate-700 text-xs">{patient.insurance_number || 'N/R'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-medium text-slate-400 block">Fecha de Vencimiento</span>
                            <span className="font-medium text-slate-600 block mt-0.5">{formatDate(patient.insurance_expiry_date)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Bloque 5: Alergias y Condiciones Clínicas */}
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                    <FileText size={14} className="text-slate-700"/> Alertas Clínicas y Observaciones
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50/60 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Alergias Conocidas</span>
                      {patient.allergies ? (
                        <p className="text-xs font-bold text-rose-600 bg-rose-50/60 p-1.5 rounded border border-rose-100/70">{patient.allergies}</p>
                      ) : (
                        <p className="text-[11px] text-emerald-700 bg-emerald-50/40 p-1.5 rounded border border-emerald-100/60 font-medium">✓ Ninguna alergia relevante reportada.</p>
                      )}
                    </div>
                    <div className="bg-slate-50/60 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Condiciones Crónicas</span>
                      {patient.chronic_conditions ? (
                        <p className="text-xs text-amber-800 bg-amber-50/60 p-1.5 rounded border border-amber-100/70 font-semibold">{patient.chronic_conditions}</p>
                      ) : (
                        <p className="text-[11px] text-slate-400 bg-white/80 p-1.5 rounded border border-slate-200/50 italic">No declara patologías crónicas.</p>
                      )}
                    </div>
                    <div className="md:col-span-2 bg-slate-50/60 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Notas Internas</span>
                      <p className="text-xs text-slate-600 bg-white p-2.5 rounded border border-slate-200/60 whitespace-pre-wrap leading-normal">
                        {patient.notes || 'Sin anotaciones clínicas adicionales en este registro.'}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
                      
              {/* Footer */}
              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-end shrink-0">
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="px-4 py-1.5 text-xs font-bold text-slate-600 bg-slate-200/80 hover:bg-slate-200 rounded-xl transition-all shadow-sm"
                >
                  Cerrar Expediente
                </button>
              </div>

            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}