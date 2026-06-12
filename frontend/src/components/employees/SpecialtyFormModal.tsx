'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Activity, GraduationCap, FileText } from 'lucide-react';
import { Specialty } from '../../services/employees';

interface SpecialtyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeService: any;
  specialtyToEdit: Specialty | null;
  onSuccess: (data: any) => Promise<void> | void;
}

export default function SpecialtyFormModal({ 
  isOpen, 
  onClose, 
  employeeService, 
  specialtyToEdit, 
  onSuccess 
}: SpecialtyFormModalProps) {
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  
  const initialFormState = {
    name: '',
    description: ''
  };
  
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (isOpen) {
      if (specialtyToEdit) {
        setFormData({
          name: specialtyToEdit.name || '',
          description: specialtyToEdit.description || ''
        });
      } else {
        setFormData(initialFormState);
      }
      setModalError('');
    }
  }, [specialtyToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    
    try {
      let savedSpecialty;
      if (specialtyToEdit?.id) {
        savedSpecialty = await employeeService.updateSpecialty(specialtyToEdit.id, formData);
      } else {
        savedSpecialty = await employeeService.createSpecialty(formData);
      }
      
      if (onSuccess) {
        await onSuccess(savedSpecialty);
      }
      onClose();
    } catch (err: any) {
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
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40" />
      
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col max-h-[85vh] pointer-events-auto overflow-hidden border border-slate-200">
          
          <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 text-teal-600">
              <GraduationCap size={16} />
              <h2 className="text-sm font-bold text-slate-800">
                {specialtyToEdit ? 'Modificar Especialidad Médica' : 'Registrar Nueva Especialidad'}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-rose-500 rounded-full transition-all">
              <X size={16} />
            </button>
          </div>

          <div className="p-5 overflow-y-auto flex-1 space-y-3.5">
            <form id="medicalSpecialtyForm" onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              
              {modalError && (
                <div className="p-2.5 bg-rose-50 text-rose-600 font-medium rounded-xl border border-rose-100 flex items-center gap-2">
                  <X size={14}/> {modalError}
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Denominación de la Especialidad <span className="text-rose-500">*</span></label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200" placeholder="Ej: Cardiología, Pediatría, Neurocirugía..." />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 flex items-center gap-1"><FileText size={12}/> Descripción o Alcance Clínico</label>
                <textarea rows={4} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500 outline-none border-slate-200 resize-none" placeholder="Breve resumen de las patologías o tratamientos asociados..." />
              </div>
            </form>
          </div>

          <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="px-4 py-1.5 font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-all">
              Cancelar
            </button>
            <button form="medicalSpecialtyForm" type="submit" disabled={modalLoading} className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-all disabled:opacity-70 shadow-md">
              {modalLoading ? <Activity className="animate-spin" size={14} /> : <Save size={14} />}
              {modalLoading ? 'Guardando...' : 'Guardar Especialidad'}
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
}