'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Building2, Phone, Mail, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import { InsuranceProvider } from '../../../src/services/insurance';

interface InsuranceDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: any | null; // Cambiamos temporalmente a any para el mapeo defensivo tolerante
}

export default function InsuranceDetailsModal({ isOpen, onClose, provider }: InsuranceDetailsModalProps) {
  return (
    <AnimatePresence>
      {isOpen && provider && (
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
                  <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                    <Building2 size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block -mb-0.5">Catálogo de Convenios</span>
                    <h2 className="text-sm font-bold text-slate-800">Ficha Informativa de Aseguradora</h2>
                  </div>
                </div>
                <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                  <X size={16} />
                </button>
              </div>
              
              {/* CUERPO INFORMATIVO (Scrollable) */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs bg-slate-50/30 custom-scrollbar flex-1">
                
                {/* Nombre de la entidad destacado */}
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-0.5">
                  <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider block">Entidad Prestadora / Convenio</span>
                  <div className="text-base font-bold text-slate-800">
                    {provider.name || provider.provider_name || provider.providerName}
                  </div>
                </div>

                {/* Grid de Contacto (Blindaje contra camelCase / snake_case) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teléfono de Autorizaciones</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2">
                      <Phone size={14} className="text-slate-400 shrink-0"/> 
                      <span>
                        {provider.contact_phone || provider.contactPhone || provider.phone || 'No registrado'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Administrativo</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2 truncate">
                      <Mail size={14} className="text-slate-400 shrink-0"/> 
                      <span className="truncate">
                        {provider.contact_email || provider.contactEmail || provider.email || 'No registrado'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dirección */}
                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Domicilio Legal</span>
                  <div className="text-slate-600 flex items-start gap-2 leading-relaxed">
                    <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0"/> 
                    <span>{provider.address || 'Sin dirección registrada en el sistema.'}</span>
                  </div>
                </div>

                {/* Políticas y exclusiones */}
                <div className="space-y-3 border-t border-slate-100 pt-3">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1.5 uppercase tracking-wider">
                      <CheckCircle2 size={13} className="text-emerald-600"/> Políticas de Cobertura Parametrizadas
                    </span>
                    <div className="p-3 bg-white border border-slate-100 rounded-xl text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
                      {provider.coverage_notes || provider.coverageNotes || 'No hay notas de cobertura ingresadas.'}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-amber-700 flex items-center gap-1.5 uppercase tracking-wider">
                      <AlertCircle size={13} className="text-amber-600"/> Restricciones Hospitalarias y Exclusiones
                    </span>
                    <div className="p-3 bg-white border border-slate-100 rounded-xl text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
                      {provider.policy_notes || provider.policyNotes || 'Sin exclusiones reportadas.'}
                    </div>
                  </div>
                </div>
              </div>

              {/* ACCIONES DEL FOOTER */}
              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-end shrink-0">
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