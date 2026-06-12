"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Activity, ShieldPlus, Phone, Mail, MapPin, FileText } from 'lucide-react';
import { InsuranceProvider } from '../../../src/services/insurance';

interface InsuranceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  insuranceService: any;
  providerToEdit: InsuranceProvider | null;
  onSuccess: (data: any) => Promise<void> | void;
}

export default function InsuranceFormModal({ 
  isOpen, 
  onClose, 
  insuranceService, 
  providerToEdit, 
  onSuccess 
}: InsuranceFormModalProps) {
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  
  const initialFormState = {
    name: '',
    contact_phone: '',
    contact_email: '',
    address: '',
    coverage_notes: '',
    policy_notes: ''
  };
  
  const [formData, setFormData] = useState(initialFormState);

  // Sincronizar el estado del formulario cuando se abre o cambia el proveedor a editar
  useEffect(() => {
    if (isOpen) {
      if (providerToEdit) {
        setFormData({
          name: providerToEdit.name || '',
          contact_phone: providerToEdit.contact_phone || '',
          contact_email: providerToEdit.contact_email || '',
          address: providerToEdit.address || '',
          coverage_notes: providerToEdit.coverage_notes || '',
          policy_notes: providerToEdit.policy_notes || ''
        });
      } else {
        setFormData(initialFormState);
      }
      setModalError('');
    }
  }, [providerToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    
    try {
      let savedProvider;
      
      // Decidir si es una actualización (PUT/PATCH) o una creación (POST) usando el servicio inyectado
      if (providerToEdit?.id) {
        savedProvider = await insuranceService.update(providerToEdit.id, formData);
      } else {
        savedProvider = await insuranceService.create(formData);
      }
      
      // Ejecutar el flujo de éxito definido en el componente padre (recarga y alertas)
      if (onSuccess) {
        await onSuccess(savedProvider);
      }
      
      onClose();
    } catch (err: any) {
      // Capturador avanzado que expone los errores específicos que dicte Django
      if (err.response?.data) {
        const firstErrorKey = Object.keys(err.response.data)[0];
        const errorMsg = err.response.data[firstErrorKey];
        setModalError(`${firstErrorKey}: ${Array.isArray(errorMsg) ? errorMsg[0] : errorMsg}`);
      } else {
        setModalError('No se pudo conectar con el servidor o el servicio falló.');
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
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} className="bg-white rounded-2xl shadow-xl w-full max-w-xl flex flex-col max-h-[85vh] pointer-events-auto overflow-hidden border border-slate-200">
          
          {/* Cabecera */}
          <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 text-teal-600">
              <ShieldPlus size={16} />
              <h2 className="text-sm font-bold text-slate-800">
                {providerToEdit ? 'Parametrizar Convenio Existente' : 'Alta de Nuevo Convenio Médico'}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-rose-500 rounded-full transition-all">
              <X size={16} />
            </button>
          </div>

          {/* Cuerpo del Formulario */}
          <div className="p-5 overflow-y-auto flex-1 space-y-3.5">
            <form id="hospitalInsuranceForm" onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              
              {/* Alerta de Error Dinámica */}
              {modalError && (
                <div className="p-2.5 bg-rose-50 text-rose-600 font-medium rounded-xl border border-rose-100 flex items-center gap-2">
                  <X size={14}/> {modalError}
                </div>
              )}

              {/* Nombre de la Aseguradora */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nombre Corporativo de la Aseguradora <span className="text-rose-500">*</span></label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200" placeholder="Ej: Humana S.A., Mapfre, BMI..." />
              </div>

              {/* Teléfono y Correo Electrónico */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Central de Autorizaciones (Teléfono) <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                    <input required type="text" value={formData.contact_phone} onChange={(e) => setFormData({...formData, contact_phone: e.target.value})} className="w-full pl-8 pr-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200" placeholder="Ej: 02-3999-XXX" />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Correo para Envío de Formularios <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                    <input required type="email" value={formData.contact_email} onChange={(e) => setFormData({...formData, contact_email: e.target.value})} className="w-full pl-8 pr-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200" placeholder="convenios@aseguradora.com" />
                  </div>
                </div>
              </div>

              {/* Dirección Matriz */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Dirección de Oficina Matriz</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 text-slate-400" size={13} />
                  <textarea rows={2} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full pl-8 pr-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200 resize-none" placeholder="Dirección física completa..." />
                </div>
              </div>

              {/* Notas de Cobertura */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 flex items-center gap-1"><FileText size={12}/> Notas y Porcentajes de Cobertura</label>
                <textarea rows={2.5} value={formData.coverage_notes} onChange={(e) => setFormData({...formData, coverage_notes: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200 resize-none" placeholder="Ej: Cubre 80% consulta externa, copago fijo de $15..." />
              </div>

              {/* Exclusiones de la Póliza */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 flex items-center gap-1"><FileText size={12}/> Exclusiones Críticas o Requisitos del Médico</label>
                <textarea rows={2.5} value={formData.policy_notes} onChange={(e) => setFormData({...formData, policy_notes: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200 resize-none" placeholder="Ej: No cubre preexistencias sin validación previa..." />
              </div>
            </form>
          </div>

          {/* Botones de Acción */}
          <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="px-4 py-1.5 font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-all">
              Cancelar
            </button>
            <button form="hospitalInsuranceForm" type="submit" disabled={modalLoading} className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-all disabled:opacity-70 shadow-md">
              {modalLoading ? <Activity className="animate-spin" size={14} /> : <Save size={14} />}
              {modalLoading ? 'Procesando...' : 'Guardar Convenio'}
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
}