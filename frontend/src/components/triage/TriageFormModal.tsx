"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Activity, Heart, Thermometer, Weight, ChevronRight, FileText, User, UserCheck, AlertCircle } from 'lucide-react';
import { MedicalRecord } from '../../services/clinical';
// Importamos la interfaz para el tipado estricto de la cita seleccionada
import { AppointmentListItem } from '../../services/appointments';

interface TriageFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  clinicalService: any;
  recordToEdit: MedicalRecord | null;
  // 🛠️ INYECCIÓN CONSERVADORA: Pasamos la cita seleccionada de la tabla de hoy
  selectedAppointment: AppointmentListItem | null;
  onSuccess: (data: any) => Promise<void> | void;
}

export default function TriageFormModal({ 
  isOpen, 
  onClose, 
  clinicalService, 
  recordToEdit,
  selectedAppointment, 
  onSuccess 
}: TriageFormModalProps) {
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  
  // 🛠️ ESTADO ADICIONAL CONTROLADO PARA EL ADORNO/INTERRUPTOR DEL DOLOR
  const [hasPain, setHasPain] = useState(false);
  
  // Estado inicial estructurado con los campos que requiere el backend ORM Django
  const initialFormState = {
    patient: '',       // UUID de Patients
    doctor: '',        // UUID de Employees
    appointment: '',   // UUID de Appointment
    chief_complaint: '',
    
    // Constantes vitales que viajan en el payload
    blood_pressure: '',
    heart_rate: '',
    temperature: '',
    oxygen_saturation: '',
    weight: '',
    height: '',
    pain_scale: 0,
    notes: ''
  };
  
  const [formData, setFormData] = useState(initialFormState);

  // Sincronizar el estado del formulario cuando se abre o cambia el expediente a evaluar
  useEffect(() => {
    console.log("🔍 ¿Qué está llegando al prop selectedAppointment?:", selectedAppointment);
    if (isOpen) {
      if (recordToEdit) {
        // MODO EDICIÓN
        const vitals = recordToEdit.vital_signs || {};
        setFormData({
          patient: recordToEdit.patient || '',
          doctor: recordToEdit.doctor || '',
          appointment: recordToEdit.appointment || '',
          chief_complaint: recordToEdit.chief_complaint || '',
          blood_pressure: vitals.blood_pressure || '',
          heart_rate: vitals.heart_rate ? String(vitals.heart_rate) : '',
          temperature: vitals.temperature ? String(vitals.temperature) : '',
          oxygen_saturation: vitals.oxygen_saturation ? String(vitals.oxygen_saturation) : '',
          weight: vitals.weight ? String(vitals.weight) : '',
          height: vitals.height ? String(vitals.height) : '',
          pain_scale: vitals.pain_scale ?? 0,
          notes: vitals.notes || ''
        });
        setHasPain((vitals.pain_scale ?? 0) > 0);
      } else if (selectedAppointment) {
        // MODO CREACIÓN ATÓMICA
        // 🔍 Intentar extraer el ID del paciente probando todas las variantes posibles
        const patientId = 
          (selectedAppointment as any).patient_id || 
          (selectedAppointment as any).patient?.id || 
          (selectedAppointment as any).patient || 
          '';

        // 🔍 Intentar extraer el ID del doctor probando todas las variantes posibles
        const doctorId = 
          (selectedAppointment as any).doctor_id || 
          (selectedAppointment as any).doctor?.id || 
          (selectedAppointment as any).doctor || 
          '';

        setFormData({
          ...initialFormState,
          patient: patientId,
          doctor: doctorId,
          appointment: selectedAppointment.id || '',
        });
        setHasPain(false);
      } else {
        setFormData(initialFormState);
        setHasPain(false);
      }
      setModalError('');
    }
  }, [recordToEdit, selectedAppointment, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    
    // Preparar payload estructurado para que el backend parsee correctamente
    const payload = {
      patient: formData.patient,
      doctor: formData.doctor,
      appointment: formData.appointment,
      chief_complaint: formData.chief_complaint,
      vital_signs: {
        blood_pressure: formData.blood_pressure,
        heart_rate: formData.heart_rate ? parseInt(formData.heart_rate) : null,
        temperature: formData.temperature ? parseFloat(formData.temperature) : null,
        oxygen_saturation: formData.oxygen_saturation ? parseInt(formData.oxygen_saturation) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        // Si el switch dice que no tiene dolor, forzamos 0 de forma limpia
        pain_scale: hasPain ? formData.pain_scale : 0,
        notes: formData.notes
      }
    };

    // 🚀 ULTRA-COCHECITO DE DEPURACIÓN EN CONSOLA
    console.log("✈️ PAYLOAD ENVIADO A /api/clinical/:", payload);
    
    // Validación preventiva en el Cliente antes de mandar al Servidor
    if (!payload.patient || !payload.doctor) {
      setModalLoading(false);
      setModalError("Error Interno: El modal no pudo recuperar los IDs del paciente o doctor desde la cita.");
      return;
    }
    
    try {
      let savedRecord;
      
      // Enviamos mediante PUT/PATCH o POST según corresponda
      if (recordToEdit?.id) {
        savedRecord = await clinicalService.update(recordToEdit.id, payload);
      } else {
        savedRecord = await clinicalService.create(payload);
      }
      
      if (onSuccess) {
        await onSuccess(savedRecord);
      }
      
      onClose();
    } catch (err: any) {
      if (err.response?.data) {
        const firstErrorKey = Object.keys(err.response.data)[0];
        const errorMsg = err.response.data[firstErrorKey];
        setModalError(`${firstErrorKey}: ${Array.isArray(errorMsg) ? errorMsg[0] : JSON.stringify(errorMsg)}`);
      } else {
        setModalError('No se pudo conectar con el servidor o el servicio clínico falló.');
      }
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <>
      {/* Fondo difuminado */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40" />
      
      {/* Contenedor del Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} className="bg-white rounded-2xl shadow-xl w-full max-w-xl flex flex-col max-h-[90vh] pointer-events-auto overflow-hidden border border-slate-200">
          
          {/* Cabecera */}
          <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 text-blue-600">
              <Heart className="text-rose-500 animate-pulse" size={16} />
              <h2 className="text-sm font-bold text-slate-800">
                {recordToEdit ? 'Modificar Registro de Triaje' : 'Estación de Enfermería: Captura de Triaje'}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-rose-500 rounded-full transition-all">
              <X size={16} />
            </button>
          </div>

          {/* Cuerpo del Formulario */}
          <div className="p-5 overflow-y-auto flex-1 space-y-4">
            
            {/* 🛠️ TARJETA INFORMATIVA DINÁMICA DEL PACIENTE Y MÉDICO ASIGNADO */}
            {selectedAppointment && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50/50 p-3.5 rounded-xl border border-blue-100/70 grid grid-cols-2 gap-3 text-[11px] text-slate-600 shadow-sm">
                <div className="flex gap-2 items-start">
                  <User className="text-blue-600 mt-0.5 shrink-0" size={14} />
                  <div>
                    <p className="font-bold text-slate-400 uppercase tracking-wide text-[9px]">Paciente En Evaluación</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">{selectedAppointment.patient_full_name}</p>
                    <p className="text-slate-500 mt-0.5">Esp: <span className="font-medium text-slate-700">{selectedAppointment.specialty_name}</span></p>
                  </div>
                </div>
                <div className="flex gap-2 items-start border-l border-slate-200 pl-3">
                  <UserCheck className="text-indigo-600 mt-0.5 shrink-0" size={14} />
                  <div>
                    <p className="font-bold text-slate-400 uppercase tracking-wide text-[9px]">Médico Destino</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">{selectedAppointment.doctor_full_name}</p>
                    <p className="text-slate-500 mt-0.5">Hora: <span className="font-medium text-slate-700">{selectedAppointment.start_time.substring(0,5)}</span></p>
                  </div>
                </div>
              </div>
            )}

            <form id="hospitalTriageForm" onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* Alerta de Error Dinámica */}
              {modalError && (
                <div className="p-2.5 bg-rose-50 text-rose-600 font-medium rounded-xl border border-rose-100 flex items-center gap-2">
                  <AlertCircle size={14} className="shrink-0"/> <span>{modalError}</span>
                </div>
              )}

              {/* Motivo de Consulta */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Sintomatología o Motivo de Consulta <span className="text-rose-500">*</span></label>
                <textarea required rows={2} value={formData.chief_complaint} onChange={(e) => setFormData({...formData, chief_complaint: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 resize-none transition-all" placeholder="Ej: Paciente refiere cefalea intensa, náuseas y dolor abdominal..." />
              </div>

              {/* Grid de Constantes Vitales */}
              <div className="grid grid-cols-2 gap-3.5">
                {/* Presión Arterial */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1"><Heart size={12} className="text-slate-400"/> Presión Arterial <span className="text-rose-500">*</span></label>
                  <input required type="text" value={formData.blood_pressure} onChange={(e) => setFormData({...formData, blood_pressure: e.target.value})} className="w-full px-3 py-1.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 text-xs" placeholder="Ej: 120/80" />
                </div>
                
                {/* Frecuencia Cardíaca */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1"><Activity size={12} className="text-slate-400"/> Frecuencia Cardíaca (LPM) <span className="text-rose-500">*</span></label>
                  <input required type="number" value={formData.heart_rate} onChange={(e) => setFormData({...formData, heart_rate: e.target.value})} className="w-full px-3 py-1.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 text-xs" placeholder="Ej: 72" />
                </div>

                {/* Temperatura */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1"><Thermometer size={12} className="text-slate-400"/> Temperatura (°C) <span className="text-rose-500">*</span></label>
                  <input required type="number" step="0.1" value={formData.temperature} onChange={(e) => setFormData({...formData, temperature: e.target.value})} className="w-full px-3 py-1.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 text-xs" placeholder="Ej: 36.5" />
                </div>

                {/* Saturación de Oxígeno */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1"><Activity size={12} className="text-slate-400"/> Saturación de O₂ (%) <span className="text-rose-500">*</span></label>
                  <input required type="number" value={formData.oxygen_saturation} onChange={(e) => setFormData({...formData, oxygen_saturation: e.target.value})} className="w-full px-3 py-1.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 text-xs" placeholder="Ej: 98" />
                </div>

                {/* Peso */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1"><Weight size={12} className="text-slate-400"/> Peso Corporal (kg) <span className="text-rose-500">*</span></label>
                  <input required type="number" step="0.01" value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})} className="w-full px-3 py-1.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 text-xs" placeholder="Ej: 70.5" />
                </div>

                {/* Estatura / Talla */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1"><ChevronRight size={12} className="text-slate-400 rotate-90"/> Estatura / Talla (m) <span className="text-rose-500">*</span></label>
                  <input required type="number" step="0.01" value={formData.height} onChange={(e) => setFormData({...formData, height: e.target.value})} className="w-full px-3 py-1.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 text-xs" placeholder="Ej: 1.72" />
                </div>
              </div>

              {/* 🛠️ PREGUNTA CONDICIONAL DE DOLOR INTERACTIVA */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-700">¿El paciente manifiesta dolor actual?</span>
                  <div className="flex gap-1 bg-slate-200 p-0.5 rounded-lg text-[10px] font-bold">
                    <button type="button" onClick={() => { setHasPain(false); setFormData({...formData, pain_scale: 0}); }} className={`px-2.5 py-1 rounded-md transition-all ${!hasPain ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                      No
                    </button>
                    <button type="button" onClick={() => setHasPain(true)} className={`px-2.5 py-1 rounded-md transition-all ${hasPain ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                      Sí
                    </button>
                  </div>
                </div>

                {/* ANIMACIÓN DE LA BARRA EVA SOLO SI MANIFIESTA DOLOR */}
                <AnimatePresence>
                  {hasPain && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden space-y-1.5 pt-1 border-t border-slate-200/50">
                      <div className="flex justify-between items-center">
                        <label className="font-medium text-slate-600">Escala Visual Analógica (EVA)</label>
                        <span className="font-black text-slate-800 bg-white px-2 py-0.5 rounded border shadow-sm text-[10px]">{formData.pain_scale} / 10</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="10" 
                        value={formData.pain_scale} 
                        onChange={(e) => setFormData({...formData, pain_scale: parseInt(e.target.value)})} 
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                      />
                      <div className="flex justify-between text-[9px] text-slate-400 font-semibold px-0.5">
                        <span className="text-emerald-600">Leve (1-3)</span>
                        <span className="text-amber-600">Moderado (4-7)</span>
                        <span className="text-rose-600">Severo (8-10)</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notas de Enfermería */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 flex items-center gap-1"><FileText size={12} className="text-slate-400"/> Observaciones Clínicas Adicionales</label>
                <textarea rows={2} value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 resize-none transition-all" placeholder="Aspectos adicionales (marcha, estado de orientación, etc.)..." />
              </div>

            </form>
          </div>

          {/* Botones de Acción */}
          <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="px-4 py-1.5 font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-all">
              Cancelar
            </button>
            <button form="hospitalTriageForm" type="submit" disabled={modalLoading} className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all disabled:opacity-70 shadow-md">
              {modalLoading ? <Activity className="animate-spin" size={14} /> : <Save size={14} />}
              {modalLoading ? 'Guardando...' : 'Guardar Signos Vitales'}
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
}