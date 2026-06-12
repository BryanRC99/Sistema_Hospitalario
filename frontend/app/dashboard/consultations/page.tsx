'use client';

import React, { useState, useEffect } from 'react';
import { 
  ClinicalService, 
  MedicalRecord, 
  MedicalRecordListItem 
} from '../../../src/services/clinical';
import ConsultationFormModal from '../../../src/components/consultations/ConsultationFormModal';
import ConsultationDetailsModal from '../../../src/components/consultations/ConsultationDetailsModal';
import { Search, SlidersHorizontal, Edit3, Eye, ClipboardList, UserCheck, RefreshCw } from 'lucide-react';

export default function ConsultationsListPage() {
  const [records, setRecords] = useState<MedicalRecordListItem[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<MedicalRecordListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState<MedicalRecord | null>(null);
  
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await ClinicalService.getAll();
      setRecords(data || []);
      setFilteredRecords(data || []);
    } catch (error) {
      console.error('Error al cargar la cola de consultas médicas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) {
      setFilteredRecords(records);
      return;
    }
    const filtered = records.filter(r => 
      (r.patient_full_name && r.patient_full_name.toLowerCase().includes(term)) ||
      (r.doctor_full_name && r.doctor_full_name.toLowerCase().includes(term)) ||
      (r.id && String(r.id).toLowerCase().includes(term))
    );
    setFilteredRecords(filtered);
  }, [searchTerm, records]);

  const handleEvolveClick = async (recordItem: MedicalRecordListItem) => {
    try {
      const fullRecordData = await ClinicalService.getById(recordItem.id);
      setRecordToEdit(fullRecordData);
      setIsFormOpen(true);
    } catch (error) {
      console.error("Error al cargar la consulta para diagnóstico:", error);
      alert("No se pudo aperturar el expediente clínico transaccional.");
    }
  };

  const handleViewDetails = async (recordItem: MedicalRecordListItem) => {
    try {
      setSelectedRecord(recordItem as unknown as MedicalRecord);
      setIsDetailsOpen(true);
      
      const fullRecordData = await ClinicalService.getById(recordItem.id);
      if (fullRecordData) {
        setSelectedRecord(fullRecordData);
      }
    } catch (error) {
      console.error("Error al cargar el resumen médico pasivo:", error);
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50/50">
      
      {/* HEADER */}
      <div className="flex justify-between items-center border-b border-slate-200/60 pb-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="text-blue-600" size={22} />
            Panel de Consulta Médica Especializada
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Evolución de historias clínicas, triajes previos e impresión diagnóstica internacional (CIE-10).</p>
        </div>
        <button onClick={loadRecords} className="p-2 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 transition-all shadow-sm">
          <RefreshCw size={14} className={loading ? "animate-spin text-blue-600" : "text-slate-500"} />
        </button>
      </div>

      {/* FILTROS */}
      <div className="bg-white p-3 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-3 shadow-sm">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Buscar paciente en cola, ID o especialista asignado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 text-xs transition-all outline-none"
          />
        </div>
        <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 transition-all">
          <SlidersHorizontal size={14} />
          Filtrar Estados
        </button>
      </div>

      {/* TABLA DE ATENCIÓN */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="p-3.5">Paciente</th>
                <th className="p-3.5">Médico Tratante</th>
                <th className="p-3.5">Estado del Caso</th>
                <th className="p-3.5 text-right">Flipped Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
              {loading && 
                [...Array(2)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(4)].map((_, j) => (
                      <td key={j} className="p-3.5"><div className="h-3.5 bg-slate-100 rounded-lg w-3/4"></div></td>
                    ))}
                  </tr>
                ))
              }

              {!loading && filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center p-8 text-slate-400 italic">No hay pacientes citados o en espera de consulta.</td>
                </tr>
              )}

              {!loading && filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50/50 transition-all">
                  <td className="p-3.5 font-bold text-slate-900">{record.patient_full_name}</td>
                  <td className="p-3.5 text-slate-700">{record.doctor_full_name}</td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wide ${
                      record.status === 'COMPLETED' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' 
                        : 'bg-sky-50 text-sky-700 border-sky-200/60'
                    }`}>
                      {record.status === 'COMPLETED' ? 'Caso Cerrado' : 'En Consulta'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button 
                        title="Ver Expediente Completo"
                        onClick={() => handleViewDetails(record)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Eye size={14} />
                      </button>
                      <button 
                        title="Evolucionar / Redactar Diagnóstico" 
                        onClick={() => handleEvolveClick(record)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-bold transition-all shadow-sm"
                      >
                        <UserCheck size={13} /> Atender
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALES CLÍNICOS DEL MÉDICO */}
      <ConsultationFormModal 
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setRecordToEdit(null);
        }}
        clinicalService={ClinicalService}
        recordToEdit={recordToEdit}
        onSuccess={() => {
          loadRecords();
          alert("Evolución clínica firmada y resguardada con éxito.");
        }}
      />

      <ConsultationDetailsModal 
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedRecord(null);
        }}
        record={selectedRecord}
      />

    </div>
  );
}