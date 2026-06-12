'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, Stethoscope, User, Layers, FileText, AlertTriangle } from 'lucide-react';
import { 
  AppointmentService, 
  AppointmentCreateData, 
  Appointment,
  ModalSetupPatient, 
  ModalSetupSpecialty, 
  ModalSetupDoctor 
} from '../../../src/services/appointments';

interface AppointmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  appointmentToEdit?: Appointment | null; // Si viene, el modal cambia automáticamente a modo Edición
}

export default function AppointmentFormModal({ isOpen, onClose, onSuccess, appointmentToEdit }: AppointmentFormModalProps) {
  // Catálogos globales devueltos por el backend
  const [patients, setPatients] = useState<ModalSetupPatient[]>([]);
  const [specialties, setSpecialties] = useState<ModalSetupSpecialty[]>([]);
  const [allDoctors, setAllDoctors] = useState<ModalSetupDoctor[]>([]);
  
  // Lista filtrada dinámicamente que se mostrará en el select
  const [filteredDoctors, setFilteredDoctors] = useState<ModalSetupDoctor[]>([]);
  
  // Estados operativos
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [backendErrors, setBackendErrors] = useState<Record<string, string>>({});

  // Formulario local sincronizado con los nombres de campos del ORM de Django
  const [formData, setFormData] = useState<AppointmentCreateData>({
    patient: '',
    doctor: '',
    specialty: '',
    department: null,
    appointment_date: '',
    start_time: '',
    end_time: '',
    reason: '',
    notes: '',
    priority: 1
  });

  // 1. Cargar catálogos maestros desde el endpoint de optimización unificado
  useEffect(() => {
    if (isOpen) {
      const loadCatalogData = async () => {
        try {
          setLoadingCatalog(true);
          setBackendErrors({});
          const catalog = await AppointmentService.getModalSetupData();
          setPatients(catalog.patients);
          setSpecialties(catalog.specialties);
          setAllDoctors(catalog.doctors);
          setFilteredDoctors(catalog.doctors); // Por defecto se muestran todos

          // Si estamos editando, precargar los datos de la cita existente en el formulario
          if (appointmentToEdit) {
            setFormData({
              patient: appointmentToEdit.patient,
              doctor: appointmentToEdit.doctor,
              specialty: appointmentToEdit.specialty || '',
              department: appointmentToEdit.department || null,
              appointment_date: appointmentToEdit.appointment_date,
              start_time: appointmentToEdit.start_time.substring(0, 5),
              end_time: appointmentToEdit.end_time.substring(0, 5),
              reason: appointmentToEdit.reason || '',
              notes: appointmentToEdit.notes || '',
              priority: appointmentToEdit.priority || 1
            });
          } else {
            // Limpiar si es una nueva creación
            setFormData({
              patient: '',
              doctor: '',
              specialty: '',
              department: null,
              appointment_date: '',
              start_time: '',
              end_time: '',
              reason: '',
              notes: '',
              priority: 1
            });
          }
        } catch (error) {
          setBackendErrors({ global: "No se pudieron inicializar los catálogos de consulta." });
        } finally {
          setLoadingCatalog(false);
        }
      };
      loadCatalogData();
    }
  }, [isOpen, appointmentToEdit]);

  // 2. FILTRADO DINÁMICO EN MEMORIA: Se ejecuta cada vez que el usuario cambia el selector de especialidades
  useEffect(() => {
    if (formData.specialty) {
      const filtered = allDoctors.filter(doc => doc.specialty_id === formData.specialty);
      setFilteredDoctors(filtered);
      
      // Si el médico previamente seleccionado no pertenece a la nueva especialidad elegida, limpiar la selección de doctor
      const isCurrentDoctorValid = filtered.some(doc => doc.id === formData.doctor);
      if (!isCurrentDoctorValid) {
        setFormData(prev => ({ ...prev, doctor: '' }));
      }
    } else {
      // Si no hay especialidad seleccionada, mostrar todo el catálogo de médicos
      setFilteredDoctors(allDoctors);
    }
  }, [formData.specialty, allDoctors]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (backendErrors[name]) {
      setBackendErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  // 3. Envío y gestión fina de errores devueltos por el validador de Django
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setBackendErrors({});

      // Si el campo de especialidad está vacío, mandarlo como null al ORM de Django
      const payload = {
        ...formData,
        specialty: formData.specialty || null
      };

      if (appointmentToEdit) {
        await AppointmentService.update(appointmentToEdit.id, payload);
      } else {
        await AppointmentService.create(payload);
      }

      onSuccess(); // Refrescar la tabla en el componente padre
      onClose();   // Cerrar el modal
    } catch (error: any) {
      // Captura los códigos 400 Bad Request disparados por las validaciones matemáticas del backend
      if (error.response && error.response.data) {
        setBackendErrors(error.response.data);
      } else {
        setBackendErrors({ global: "Ocurrió un error inesperado de comunicación con el servidor." });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50" />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 15 }} 
              transition={{ duration: 0.18 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh] pointer-events-auto overflow-hidden border border-slate-100"
            >
              {/* HEADER */}
              <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                    <Calendar size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block -mb-0.5">Planificación Clínica</span>
                    <h2 className="text-sm font-bold text-slate-800">
                      {appointmentToEdit ? 'Modificar Cita Programada' : 'Agendar Nueva Cita Médica'}
                    </h2>
                  </div>
                </div>
                <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                  <X size={16} />
                </button>
              </div>

              {/* FORMULARIO */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs bg-slate-50/20">
                {backendErrors.global && (
                  <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl flex items-center gap-2 font-medium">
                    <AlertTriangle size={14} /> {backendErrors.global}
                  </div>
                )}

                {loadingCatalog ? (
                  <div className="text-center py-10 text-slate-400 font-medium">Sincronizando agendas del hospital...</div>
                ) : (
                  <>
                    {/* SECCIÓN 1: PACIENTE Y ESPECIALIDAD */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 flex items-center gap-1.5"><User size={13} className="text-slate-400"/> Paciente *</label>
                        <select 
                          name="patient" 
                          value={formData.patient} 
                          onChange={handleChange} 
                          required
                          disabled={!!appointmentToEdit} // No alterar el paciente original en ediciones de seguridad
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all"
                        >
                          <option value="">Seleccione el paciente beneficiario</option>
                          {patients.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                        </select>
                        {backendErrors.patient && <p className="text-[10px] text-rose-600 font-semibold mt-0.5">{backendErrors.patient}</p>}
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 flex items-center gap-1.5"><Layers size={13} className="text-slate-400"/> Especialidad Clínica</label>
                        <select 
                          name="specialty" 
                          value={formData.specialty || ''} 
                          onChange={handleChange}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all"
                        >
                          <option value="">Consulta General</option>
                          {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                      </div>
                    </div>

                    {/* SECCIÓN 2: DOCTOR FILTRADO DINÁMICAMENTE */}
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 flex items-center gap-1.5"><Stethoscope size={13} className="text-slate-400"/> Médico Asignado *</label>
                      <select 
                        name="doctor" 
                        value={formData.doctor} 
                        onChange={handleChange} 
                        required
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all"
                      >
                        <option value="">Seleccione el profesional de la salud</option>
                        {filteredDoctors.map(doc => (
                          <option key={doc.id} value={doc.id}>
                            {doc.full_name} ({doc.specialty_name})
                          </option>
                        ))}
                      </select>
                      {backendErrors.doctor && <p className="text-[10px] text-rose-600 font-semibold mt-0.5">{backendErrors.doctor}</p>}
                    </div>

                    {/* SECCIÓN 3: PLANIFICACIÓN CRÍTICA (FECHA, HORA INICIO, HORA FIN) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 flex items-center gap-1.5"><Calendar size={13} className="text-slate-400"/> Fecha de Cita *</label>
                        <input 
                          type="date" 
                          name="appointment_date" 
                          value={formData.appointment_date} 
                          onChange={handleChange} 
                          required 
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all text-slate-700"
                        />
                        {backendErrors.appointment_date && <p className="text-[10px] text-rose-600 font-semibold mt-0.5">{backendErrors.appointment_date}</p>}
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 flex items-center gap-1.5"><Clock size={13} className="text-slate-400"/> Hora de Entrada *</label>
                        <input 
                          type="time" 
                          name="start_time" 
                          value={formData.start_time} 
                          onChange={handleChange} 
                          required
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all text-slate-700"
                        />
                        {backendErrors.start_time && <p className="text-[10px] text-rose-600 font-semibold mt-0.5">{backendErrors.start_time}</p>}
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 flex items-center gap-1.5"><Clock size={13} className="text-slate-400"/> Hora de Salida *</label>
                        <input 
                          type="time" 
                          name="end_time" 
                          value={formData.end_time} 
                          onChange={handleChange} 
                          required
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all text-slate-700"
                        />
                        {backendErrors.end_time && <p className="text-[10px] text-rose-600 font-semibold mt-0.5">{backendErrors.end_time}</p>}
                      </div>
                    </div>

                    {/* SECCIÓN 4: TEXTOS (MOTIVOS Y OBSERVACIONES) */}
                    <div className="space-y-3 border-t border-slate-100 pt-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 flex items-center gap-1.5"><FileText size={13} className="text-slate-400"/> Motivo Primario de Consulta *</label>
                        <textarea 
                          name="reason" 
                          value={formData.reason} 
                          onChange={handleChange}
                          required
                          rows={2}
                          placeholder="Describa brevemente la sintomatología o el requerimiento del paciente"
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all text-slate-700 resize-none"
                        />
                        {backendErrors.reason && <p className="text-[10px] text-rose-600 font-semibold mt-0.5">{backendErrors.reason}</p>}
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-600 flex items-center gap-1.5"><FileText size={13} className="text-slate-400"/> Notas de Observación Complementaria</label>
                        <textarea 
                          name="notes" 
                          value={formData.notes} 
                          onChange={handleChange}
                          rows={2}
                          placeholder="Anotaciones para enfermería o triaje de recepción (opcional)"
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 shadow-sm transition-all text-slate-700 resize-none"
                        />
                      </div>
                    </div>
                  </>
                )}
              </form>

              {/* FOOTER ACCIONES */}
              <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex justify-end gap-2.5 shrink-0">
                <button 
                  type="button" 
                  onClick={onClose} 
                  disabled={submitting}
                  className="px-4 py-2 font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSubmit}
                  disabled={submitting || loadingCatalog}
                  className="px-5 py-2 font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-all shadow-sm shadow-teal-100 flex items-center gap-1.5 disabled:bg-slate-300 disabled:shadow-none"
                >
                  {submitting ? 'Procesando Turno...' : appointmentToEdit ? 'Guardar Cambios' : 'Confirmar Agenda'}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}