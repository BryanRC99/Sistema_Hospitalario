"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Activity, FileText, ClipboardList, Shield, Search, Plus, Trash2 } from 'lucide-react';
import { MedicalRecord } from '../../services/clinical';

interface ConsultationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  clinicalService: any;
  recordToEdit: MedicalRecord | null;
  onSuccess: (data: any) => Promise<void> | void;
}

export default function ConsultationFormModal({ 
  isOpen, 
  onClose, 
  clinicalService, 
  recordToEdit, 
  onSuccess 
}: ConsultationFormModalProps) {
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  
  // Estado para la gestión interna de diagnósticos CIE-10 dinámicos
  const [diagnosesList, setDiagnosesList] = useState<Array<{ code: string; description: string; notes: string }>>([]);
  const [newDiagCode, setNewDiagCode] = useState('');
  const [newDiagDesc, setNewDiagDesc] = useState('');
  const [newDiagNotes, setNewDiagNotes] = useState('');

  const initialFormState = {
    evolution: '',
    treatment_plan: '',
    status: 'COMPLETED', // Por defecto cierra el caso clínico al enviar
    is_confidential: false
  };
  
  const [formData, setFormData] = useState(initialFormState);

  // Sincronizar estados transaccionales al aperturar
  useEffect(() => {
    if (isOpen) {
      if (recordToEdit) {
        setFormData({
          evolution: recordToEdit.evolution || '',
          treatment_plan: recordToEdit.treatment_plan || '',
          status: recordToEdit.status || 'COMPLETED',
          is_confidential: recordToEdit.is_confidential || false
        });
        // Si el backend ya provee diagnósticos, los inyectamos mapeados
        if (recordToEdit.diagnoses) {
          setDiagnosesList(recordToEdit.diagnoses.map((d: any) => ({
            code: d.code || d.cie10_code || '',
            description: d.description || d.cie10_description || '',
            notes: d.notes || ''
          })));
        } else {
          setDiagnosesList([]);
        }
      } else {
        setFormData(initialFormState);
        setDiagnosesList([]);
      }
      setModalError('');
      clearDiagInputs();
    }
  }, [recordToEdit, isOpen]);

  if (!isOpen) return null;

  const clearDiagInputs = () => {
    setNewDiagCode('');
    setNewDiagDesc('');
    setNewDiagNotes('');
  };

  // Agregar un diagnóstico temporalmente a la tabla interna del formulario
  const handleAddDiagnosis = () => {
    if (!newDiagCode.trim() || !newDiagDesc.trim()) {
      alert("El código y la descripción CIE-10 son campos mandatorios.");
      return;
    }
    setDiagnosesList([...diagnosesList, {
      code: newDiagCode.toUpperCase().trim(),
      description: newDiagDesc.trim(),
      notes: newDiagNotes.trim()
    }]);
    clearDiagInputs();
  };

  const handleRemoveDiagnosis = (indexToRemove: number) => {
    setDiagnosesList(diagnosesList.filter((_, i) => i !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');

    // Estructuración limpia respetando los esquemas del modelo relacional en Django
    const payload = {
      ...formData,
      diagnoses: diagnosesList // Viaja como una colección anidada pura
    };

    try {
      let savedRecord;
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
        setModalError('Error transaccional al guardar la evolución médica en el nodo central.');
      }
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40" />
      
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh] pointer-events-auto overflow-hidden border border-slate-200">
          
          {/* HEADER */}
          <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 text-blue-600">
              <ClipboardList size={16} />
              <h2 className="text-sm font-bold text-slate-800">
                {recordToEdit ? `Consulta Activa: ${recordToEdit.patient_full_name}` : 'Apertura Manual de Expediente'}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-rose-500 rounded-full transition-all">
              <X size={16} />
            </button>
          </div>

          {/* CUERPO DEL FORMULARIO CLÍNICO */}
          <div className="p-5 overflow-y-auto flex-1 space-y-4">
            <form id="medicalConsultationForm" onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {modalError && (
                <div className="p-2.5 bg-rose-50 text-rose-600 font-medium rounded-xl border border-rose-100 flex items-center gap-2">
                  <X size={14}/> {modalError}
                </div>
              )}

              {/* EVOLUCIÓN MÉDICA */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 flex items-center gap-1">
                  <FileText size={12} className="text-blue-500"/> Anamnesis, Exploración Física y Evolución <span className="text-rose-500">*</span>
                </label>
                <textarea required rows={4} value={formData.evolution} onChange={(e) => setFormData({...formData, evolution: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 resize-none font-medium leading-relaxed" placeholder="Redacte minuciosamente el estado actual del paciente, hallazgos patológicos..." />
              </div>

              {/* COMPONENTE INTERNO: GESTIÓN DINÁMICA CIE-10 */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <label className="font-bold text-slate-700 block">Codificación Diagnóstica (Catálogo Internacional CIE-10)</label>
                
                {/* Inputs de Adición Directa */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 items-end">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Código</span>
                    <input type="text" value={newDiagCode} onChange={(e) => setNewDiagCode(e.target.value)} placeholder="Ej: E11.9" className="w-full px-2 py-1.5 border rounded-lg bg-white outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 font-mono font-bold uppercase" />
                  </div>
                  <div className="col-span-2 space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Descripción de la Enfermedad</span>
                    <input type="text" value={newDiagDesc} onChange={(e) => setNewDiagDesc(e.target.value)} placeholder="Diabetes Mellitus Tipo 2..." className="w-full px-2 py-1.5 border rounded-lg bg-white outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 font-medium" />
                  </div>
                  <div className="col-span-3 sm:col-span-3 space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Especificaciones o Notas Clínicas</span>
                    <input type="text" value={newDiagNotes} onChange={(e) => setNewDiagNotes(e.target.value)} placeholder="Paciente controlado, insulinodependiente..." className="w-full px-2 py-1.5 border rounded-lg bg-white outline-none focus:ring-1 focus:ring-blue-500 text-slate-700" />
                  </div>
                  <button type="button" onClick={handleAddDiagnosis} className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-all flex items-center justify-center gap-1 shadow-sm shadow-blue-500/10">
                    <Plus size={14}/> Agregar
                  </button>
                </div>

                {/* Tabla de Diagnósticos Agregados en Memoria Temporal */}
                <div className="border border-slate-100 rounded-xl overflow-hidden max-h-[140px] overflow-y-auto bg-white shadow-inner">
                  {diagnosesList.length > 0 ? (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase">
                          <th className="p-2 font-mono">CIE-10</th>
                          <th className="p-2">Descripción</th>
                          <th className="p-2 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 font-medium text-slate-600">
                        {diagnosesList.map((diag, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="p-2 font-mono font-bold text-slate-900">{diag.code}</td>
                            <td className="p-2 truncate max-w-[240px]">
                              <div>{diag.description}</div>
                              {diag.notes && <span className="text-[10px] text-slate-400 font-normal italic block">Nota: {diag.notes}</span>}
                            </td>
                            <td className="p-2 text-right">
                              <button type="button" onClick={() => handleRemoveDiagnosis(idx)} className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all">
                                <Trash2 size={13}/>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-3 text-center text-slate-400 italic">No has asociado diagnósticos a esta evolución todavía.</div>
                  )}
                </div>
              </div>

              {/* PLAN DE TRATAMIENTO */}
              <div className="space-y-1 border-t border-slate-100 pt-3">
                <label className="font-bold text-slate-700 flex items-center gap-1">
                  <ClipboardList size={12} className="text-slate-400"/> Prescripción Farmacológica y Plan de Tratamiento <span className="text-rose-500">*</span>
                </label>
                <textarea required rows={3} value={formData.treatment_plan} onChange={(e) => setFormData({...formData, treatment_plan: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none border-slate-200 resize-none" placeholder="Indique la posología, dosis de medicamentos y recomendaciones generales..." />
              </div>

              {/* PARÁMETROS CONFIGURACIÓN EXPEDIENTE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 items-center">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Estado Resolutivo de la Consulta</label>
                  <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 border-slate-200 bg-white font-semibold text-slate-700">
                    <option value="IN_PROGRESS">Dejar en Evolución Abierta</option>
                    <option value="COMPLETED">Finalizar y Sellar Historia Clínica</option>
                  </select>
                </div>

                <div className="flex items-center gap-2.5 p-3 bg-slate-50 border border-slate-100 rounded-xl mt-4 sm:mt-0 select-none">
                  <input 
                    type="checkbox" 
                    id="is_confidential"
                    checked={formData.is_confidential} 
                    onChange={(e) => setFormData({...formData, is_confidential: e.target.checked})} 
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 accent-blue-600 cursor-pointer" 
                  />
                  <label htmlFor="is_confidential" className="cursor-pointer font-bold text-slate-700 flex items-center gap-1.5">
                    <Shield size={14} className={formData.is_confidential ? "text-amber-500" : "text-slate-400"}/> 
                    Marcar Expediente como Confidencial
                  </label>
                </div>
              </div>

            </form>
          </div>

          {/* ACCIONES DE CIERRE / CONFIRMACIÓN */}
          <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="px-4 py-1.5 font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-all">
              Cancelar
            </button>
            <button form="medicalConsultationForm" type="submit" disabled={modalLoading} className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all disabled:opacity-70 shadow-md">
              {modalLoading ? <Activity className="animate-spin" size={14} /> : <Save size={14} />}
              {modalLoading ? 'Procesando...' : 'Sellar Historial Clínico'}
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
}