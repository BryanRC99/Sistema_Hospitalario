'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Heart, Activity, ClipboardList, ShieldAlert, CheckCircle, Clock } from 'lucide-react';
import { MedicalRecord } from '../../services/clinical';

interface ConsultationDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: MedicalRecord | null;
}

export default function ConsultationDetailsModal({ isOpen, onClose, record }: ConsultationDetailsModalProps) {
  if (!isOpen || !record) return null;

  const vitals = record.vital_signs || {};

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        onClick={onClose} 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50" 
      />

      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          exit={{ opacity: 0, scale: 0.95, y: 15 }} 
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col max-h-[85vh] pointer-events-auto overflow-hidden border border-slate-100"
        >
          {/* HEADER */}
          <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <FileText size={16} />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block -mb-0.5">Expediente Clínico Electrónico</span>
                <h2 className="text-sm font-bold text-slate-800">Resumen Maestro de Consulta</h2>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
              <X size={16} />
            </button>
          </div>

          {/* CUERPO CENTRAL SCROLLABLE */}
          <div className="p-5 overflow-y-auto space-y-5 text-xs bg-slate-50/30 custom-scrollbar flex-1">
            
            {/* BLOQUE INFORMATIVO GENERAL */}
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Paciente</span>
                <span className="text-sm font-bold text-slate-800">{record.patient_full_name}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Médico Tratante</span>
                <span className="text-sm font-semibold text-slate-700">{record.doctor_full_name}</span>
              </div>
              <div className="pt-2 border-t border-slate-50 sm:col-span-2 flex justify-between items-center text-[11px]">
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock size={13}/> {record.appointment_date || 'Consulta de Emergencia'}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  record.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-sky-50 text-sky-700 border border-sky-200'
                }`}>
                  {record.status === 'COMPLETED' ? 'Caso Cerrado' : 'En Evolución'}
                </span>
              </div>
            </div>

            {/* SECCIÓN A: CONSTANTES VITALES (ANATOMÍA DEL TRIAJE) */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-0.5">I. Constantes Vitales Capturadas (Enfermería)</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                <div className="p-2 bg-slate-50 rounded-lg text-center">
                  <span className="block text-[10px] text-slate-400 font-medium">P. Arterial</span>
                  <span className="font-bold text-slate-800">{vitals.blood_pressure || 'N/R'}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg text-center">
                  <span className="block text-[10px] text-slate-400 font-medium">Frec. Cardíaca</span>
                  <span className="font-bold text-slate-800">{vitals.heart_rate ? `${vitals.heart_rate} LPM` : 'N/R'}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg text-center">
                  <span className="block text-[10px] text-slate-400 font-medium">Temperatura</span>
                  <span className="font-bold text-slate-800">{vitals.temperature ? `${vitals.temperature} °C` : 'N/R'}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg text-center">
                  <span className="block text-[10px] text-slate-400 font-medium">Saturación O₂</span>
                  <span className="font-bold text-slate-800">{vitals.oxygen_saturation ? `${vitals.oxygen_saturation}%` : 'N/R'}</span>
                </div>
              </div>
            </div>

            {/* SECCIÓN B: MOTIVO DE CONSULTA */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-0.5">II. Anamnesis y Motivo de Consulta</span>
              <div className="p-3 bg-white border border-slate-100 rounded-xl text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
                {record.chief_complaint || 'No se ingresó sintomatología de forma explícita.'}
              </div>
            </div>

            {/* SECCIÓN C: EVOLUCIÓN CLÍNICA */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block px-0.5">III. Evolución y Criterio Médico</span>
              <div className="p-3 bg-blue-50/20 border border-blue-100/70 rounded-xl text-slate-700 whitespace-pre-wrap leading-relaxed font-medium shadow-sm">
                {record.evolution || 'El médico especialista no ha redactado la evolución clínica de este periodo todavía.'}
              </div>
            </div>

            {/* SECCIÓN D: DIAGNÓSTICOS CON CÓDIGOS CIE-10 */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-0.5">IV. Diagnósticos e Impresiones Clínicas (CIE-10)</span>
              <div className="bg-white border border-slate-100 rounded-xl divide-y divide-slate-50 shadow-sm overflow-hidden">
                {record.diagnoses && record.diagnoses.length > 0 ? (
                  record.diagnoses.map((diag: any, i: number) => (
                    <div key={i} className="p-2.5 flex items-start gap-2 text-slate-600">
                      <span className="bg-slate-100 text-slate-800 px-1.5 py-0.5 font-mono font-bold rounded text-[10px] shrink-0 mt-0.5">
                        {diag.code || diag.cie10_code}
                      </span>
                      <div className="leading-tight">
                        <span className="font-medium text-slate-700">{diag.description || diag.cie10_description}</span>
                        {diag.notes && <p className="text-[10px] text-slate-400 italic mt-0.5">Nota: {diag.notes}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-slate-400 italic">No existen diagnósticos CIE-10 asociados a este encuentro médico.</div>
                )}
              </div>
            </div>

            {/* SECCIÓN E: PLAN DE TRATAMIENTO */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-0.5">V. Prescripción y Plan de Tratamiento</span>
              <div className="p-3 bg-white border border-slate-100 rounded-xl text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
                {record.treatment_plan || 'Sin indicaciones farmacológicas o terapéuticas registradas.'}
              </div>
            </div>

            {/* BLINDAJE PRIVACIDAD */}
            {record.is_confidential && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900">
                <ShieldAlert size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Expediente Clínico Restringido</span>
                  <p className="text-[11px] text-amber-700/90 leading-tight">Este documento contiene información altamente confidencial bajo regulaciones internacionales de secreto médico profesional.</p>
                </div>
              </div>
            )}
          </div>

          {/* ACCIONES FOOTER */}
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-end shrink-0">
            <button 
              onClick={onClose} 
              className="px-4 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all shadow-sm"
            >
              Cerrar Expediente
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}