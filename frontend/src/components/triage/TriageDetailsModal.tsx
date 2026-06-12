'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Activity, Heart, Thermometer, Weight, ChevronRight, FileText, AlertCircle } from 'lucide-react';
import { MedicalRecord } from '../../services/clinical';

interface TriageDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: MedicalRecord | any | null; // Mapeo defensivo tolerante para evitar lag de renderizado
}

export default function TriageDetailsModal({ isOpen, onClose, record }: TriageDetailsModalProps) {
  // Extracción segura del objeto anidado de constantes vitales enviado por Django
  const vitals = record?.vital_signs || record?.vitalSigns || {};

  return (
    <AnimatePresence>
      {isOpen && record && (
        <>
          {/* Backdrop de fondo con difuminado */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose} 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50" 
          />

          {/* Contenedor del Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 15 }} 
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-xl flex flex-col max-h-[85vh] pointer-events-auto overflow-hidden border border-slate-100"
            >
              
              {/* HEADER */}
              <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <Activity size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block -mb-0.5">Estación de Enfermería</span>
                    <h2 className="text-sm font-bold text-slate-800">Ficha Informativa de Triaje</h2>
                  </div>
                </div>
                <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                  <X size={16} />
                </button>
              </div>
              
              {/* CUERPO INFORMATIVO (Scrollable) */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs bg-slate-50/30 custom-scrollbar flex-1">
                
                {/* Nombre del paciente y médico asignado */}
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-2">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Paciente Evaluado</span>
                    <div className="text-base font-bold text-slate-800">
                      {record.patient_full_name || record.patientFullName || 'Cargando expediente...'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 pt-1 border-t border-slate-50">
                    <span className="font-medium text-slate-500">Médico Interconsultor:</span>
                    <span className="text-slate-600 font-semibold">{record.doctor_full_name || record.doctorFullName || 'No asignado'}</span>
                  </div>
                </div>

                {/* GRID MAESTRO DE CONSTANTES VITALES */}
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block -mb-2 px-1">Signos Vitales Capturados</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  
                  {/* Presión Arterial */}
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Heart size={12} className="text-rose-500" /> Presión Arterial
                    </span>
                    <div className="text-sm font-bold text-slate-800">
                      {vitals.blood_pressure || vitals.bloodPressure || 'N/R'} <span className="text-[10px] text-slate-400 font-medium">mmHg</span>
                    </div>
                  </div>
                  
                  {/* Frecuencia Cardíaca */}
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Heart size={12} className="text-red-500 animate-pulse" /> Frec. Cardíaca
                    </span>
                    <div className="text-sm font-bold text-slate-800">
                      {vitals.heart_rate || vitals.heartRate || 'N/R'} <span className="text-[10px] text-slate-400 font-medium">LPM</span>
                    </div>
                  </div>

                  {/* Temperatura */}
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Thermometer size={12} className="text-amber-500" /> Temperatura
                    </span>
                    <div className="text-sm font-bold text-slate-800">
                      {vitals.temperature || 'N/R'} <span className="text-[10px] text-slate-400 font-medium">°C</span>
                    </div>
                  </div>

                  {/* Saturación de Oxígeno */}
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Activity size={12} className="text-sky-500" /> Sat. Oxígeno
                    </span>
                    <div className="text-sm font-bold text-slate-800">
                      {vitals.oxygen_saturation || vitals.oxygenSaturation || 'N/R'} <span className="text-[10px] text-slate-400 font-medium">%</span>
                    </div>
                  </div>

                  {/* Peso e Historial de Masa */}
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Weight size={12} className="text-indigo-500" /> Peso Corporal
                    </span>
                    <div className="text-sm font-bold text-slate-800">
                      {vitals.weight || 'N/R'} <span className="text-[10px] text-slate-400 font-medium">kg</span>
                    </div>
                  </div>

                  {/* Talla / Estatura */}
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <ChevronRight size={12} className="text-teal-500 rotate-90" /> Estatura
                    </span>
                    <div className="text-sm font-bold text-slate-800">
                      {vitals.height || 'N/R'} <span className="text-[10px] text-slate-400 font-medium">m</span>
                    </div>
                  </div>

                </div>

                {/* Índice de Masa Corporal (IMC) Calculado Automáticamente */}
                <div className="bg-gradient-to-r from-blue-500/5 to-teal-500/5 p-3 rounded-xl border border-slate-100 flex justify-between items-center shadow-sm">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Índice de Masa Corporal (IMC calculado)</span>
                    <div className="text-xs text-slate-400">Determinado por PostgreSQL de forma nativa</div>
                  </div>
                  <div className="text-base font-black text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-200/60 shadow-sm">
                    {vitals.bmi || 'No calculado'}
                  </div>
                </div>

                {/* Escala Visual Analógica del Dolor (EVA) */}
                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Escala del Dolor (EVA)</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden flex">
                      <div 
                        className={`h-full ${
                          (vitals.pain_scale || 0) <= 3 ? 'bg-emerald-500' : (vitals.pain_scale || 0) <= 7 ? 'bg-amber-500' : 'bg-rose-500'
                        }`} 
                        style={{ width: `${(vitals.pain_scale || 0) * 10}%` }} 
                      />
                    </div>
                    <span className="font-bold text-slate-700 shrink-0">{vitals.pain_scale ?? '0'}/10</span>
                  </div>
                </div>

                {/* Notas Clínicas de Enfermería */}
                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                    <FileText size={13} className="text-slate-400"/> Observaciones y Motivo de Consulta (Triaje)
                  </span>
                  <div className="p-3 bg-white border border-slate-100 rounded-xl text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
                    {record.chief_complaint || record.chiefComplaint || vitals.notes || 'No se ingresaron notas de triaje adicionales.'}
                  </div>
                </div>

                {/* Alerta de Confidencialidad */}
                {record.is_confidential && (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-amber-800">
                    <AlertCircle size={14} className="shrink-0 text-amber-600" />
                    <span className="font-medium text-[11px]">Este expediente está catalogado como Confidencial por el Médico Tratante.</span>
                  </div>
                )}
              </div>

              {/* ACCIONES DEL FOOTER */}
              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-end shrink-0">
                <button 
                  onClick={onClose} 
                  className="px-4 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all"
                >
                  Cerrar Ficha de Triaje
                </button>
              </div>

            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}