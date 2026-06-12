"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Activity, User, Phone, HeartPulse, ShieldPlus, MapPin, FileText } from 'lucide-react';
import { PatientCreateData } from '../../services/patients';
import { InsuranceService, InsuranceProvider } from '../../services/insurance';

interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedPatient: any) => void;
  patientService: any;
  patientToEdit?: any | null;
}

export default function PatientFormModal({ isOpen, onClose, onSuccess, patientService, patientToEdit }: PatientFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [insurances, setInsurances] = useState<InsuranceProvider[]>([]);

  const initialFormState: PatientCreateData = {
    medical_record_number: '',
    national_id: '',
    first_name: '',
    middle_name: '',
    last_name: '',
    second_last_name: '',
    birth_date: '',
    gender: 'UNKNOWN',
    blood_type: '',
    marital_status: '',
    nationality: 'Ecuatoriana',
    occupation: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    province: '',
    country: 'Ecuador',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_relation: '',
    insurance_provider: '',
    insurance_number: '',
    insurance_expiry_date: '',
    allergies: '',
    chronic_conditions: '',
    notes: '',
    profile_photo: ''
  };

  const [formData, setFormData] = useState<PatientCreateData>(initialFormState);

  useEffect(() => {
    if (isOpen) {
      if (patientToEdit) {
        setFormData({
          medical_record_number: patientToEdit.medical_record_number || '',
          national_id: patientToEdit.national_id || '',
          first_name: patientToEdit.first_name || '',
          middle_name: patientToEdit.middle_name || '',
          last_name: patientToEdit.last_name || '',
          second_last_name: patientToEdit.second_last_name || '',
          birth_date: patientToEdit.birth_date || '',
          gender: patientToEdit.gender || 'UNKNOWN',
          blood_type: patientToEdit.blood_type || '',
          marital_status: patientToEdit.marital_status || '',
          nationality: patientToEdit.nationality || 'Ecuatoriana',
          occupation: patientToEdit.occupation || '',
          email: patientToEdit.email || '',
          phone: patientToEdit.phone || '',
          address: patientToEdit.address || '',
          city: patientToEdit.city || '',
          province: patientToEdit.province || '',
          country: patientToEdit.country || 'Ecuador',
          emergency_contact_name: patientToEdit.emergency_contact_name || '',
          emergency_contact_phone: patientToEdit.emergency_contact_phone || '',
          emergency_contact_relation: patientToEdit.emergency_contact_relation || '',
          insurance_provider: patientToEdit.insurance_provider || '',
          insurance_number: patientToEdit.insurance_number || '',
          insurance_expiry_date: patientToEdit.insurance_expiry_date || '',
          allergies: patientToEdit.allergies || '',
          chronic_conditions: patientToEdit.chronic_conditions || '',
          notes: patientToEdit.notes || '',
          profile_photo: patientToEdit.profile_photo || ''
        });
      } else {
        setFormData(initialFormState);
      }
      setError('');
    }
  }, [patientToEdit, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const fetchInsurances = async () => {
        try {
          const data = await InsuranceService.getAll();
          setInsurances(data);
        } catch (err) {
          console.warn("No se pudieron cargar las aseguradoras desde el servicio", err);
        }
      };
      fetchInsurances();
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === "insurance_provider" && value === "") {
      setFormData(prev => ({
        ...prev,
        insurance_provider: "",
        insurance_number: "",
        insurance_expiry_date: ""
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = { ...formData };
    if (!payload.birth_date) delete payload.birth_date;
    if (!payload.insurance_expiry_date) delete payload.insurance_expiry_date;
    if (!payload.insurance_provider || payload.insurance_provider === "") payload.insurance_provider = null;

    try {
      let resultPatient;
      if (patientToEdit?.id) {
        resultPatient = await patientService.update(patientToEdit.id, payload);
      } else {
        resultPatient = await patientService.create(payload);
      }
      onSuccess(resultPatient);
      setFormData(initialFormState);
      onClose();
    } catch (err: any) {
      if (err.response?.data) {
        const firstErrorKey = Object.keys(err.response.data)[0];
        const errorMsg = err.response.data[firstErrorKey];
        setError(`${firstErrorKey}: ${Array.isArray(errorMsg) ? errorMsg[0] : errorMsg}`);
      } else {
        setError('No se pudo conectar con el servidor.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Clases compartidas para los inputs para mantener consistencia ultra-limpia
  const inputClasses = "w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/5 transition-all disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-100";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40" />
          
          {/* Contenedor del Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 py-6 px-4 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 15 }} 
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-5xl flex flex-col max-h-full pointer-events-auto overflow-hidden border border-slate-100"
            >
              
              {/* Header */}
              <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                    <User size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block -mb-0.5">Gestión de Registros</span>
                    <h2 className="text-sm font-bold text-slate-800">
                      {patientToEdit ? 'Editar Expediente Clínico' : 'Registrar Nuevo Paciente'}
                    </h2>
                  </div>
                </div>
                <button type="button" onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                  <X size={16} />
                </button>
              </div>

              {/* Cuerpo del Formulario (Scrollable) */}
              <div className="p-5 overflow-y-auto flex-1 custom-scrollbar bg-slate-50/30">
                <form id="patientForm" onSubmit={handleSubmit} className="space-y-4">
                  
                  {error && (
                    <div className="p-2.5 bg-rose-50 text-rose-600 text-xs font-semibold rounded-xl border border-rose-100/70 flex items-center gap-2">
                      <X size={14}/> {error}
                    </div>
                  )}

                  {/* 1. IDENTIFICACIÓN Y NOMBRES */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <User size={14} className="text-teal-600"/> Identificación y Nombres
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Historia Clínica <span className="text-rose-500">*</span></label>
                        <input required type="text" name="medical_record_number" value={formData.medical_record_number} onChange={handleChange} className={inputClasses} placeholder="Ej: HC-10024" />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cédula / DNI</label>
                        <input type="text" name="national_id" value={formData.national_id} onChange={handleChange} className={inputClasses} placeholder="Documento de identidad" />
                      </div>
                      
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Primer Nombre <span className="text-rose-500">*</span></label>
                        <input required type="text" name="first_name" value={formData.first_name} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Segundo Nombre</label>
                        <input type="text" name="middle_name" value={formData.middle_name} onChange={handleChange} className={inputClasses} />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Primer Apellido <span className="text-rose-500">*</span></label>
                        <input required type="text" name="last_name" value={formData.last_name} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Segundo Apellido</label>
                        <input type="text" name="second_last_name" value={formData.second_last_name} onChange={handleChange} className={inputClasses} />
                      </div>
                    </div>
                  </div>

                  {/* 2. PERFIL DEMOGRÁFICO */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <HeartPulse size={14} className="text-teal-600"/> Perfil Demográfico
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">F. Nacimiento</label>
                        <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Género</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} className={inputClasses}>
                          <option value="UNKNOWN">Sin especificar</option>
                          <option value="MALE">Masculino</option>
                          <option value="FEMALE">Femenino</option>
                          <option value="OTHER">Otro</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tipo Sangre</label>
                        <select name="blood_type" value={formData.blood_type} onChange={handleChange} className={inputClasses}>
                          <option value="">Seleccionar...</option>
                          <option value="A+">A Positivo</option>
                          <option value="A-">A Negativo</option>
                          <option value="B+">B Positivo</option>
                          <option value="B-">B Negativo</option>
                          <option value="O+">O Positivo</option>
                          <option value="O-">O Negativo</option>
                          <option value="AB+">AB Positivo</option>
                          <option value="AB-">AB Negativo</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estado Civil</label>
                        <select name="marital_status" value={formData.marital_status} onChange={handleChange} className={inputClasses}>
                          <option value="">Seleccionar...</option>
                          <option value="soltero">Soltero/a</option>
                          <option value="casado">Casado/a</option>
                          <option value="divorciado">Divorciado/a</option>
                          <option value="viudo">Viudo/a</option>
                          <option value="union_libre">Unión Libre</option>
                        </select>
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nacionalidad</label>
                        <input type="text" name="nationality" value={formData.nationality} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ocupación / Oficio</label>
                        <input type="text" name="occupation" value={formData.occupation} onChange={handleChange} className={inputClasses} />
                      </div>
                    </div>
                  </div>

                  {/* 3. UBICACIÓN Y CONTACTO */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <MapPin size={14} className="text-emerald-600"/> Ubicación y Canales de Contacto
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Dirección Domiciliaria</label>
                        <input type="text" name="address" value={formData.address} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ciudad</label>
                        <input type="text" name="city" value={formData.city} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Provincia / Región</label>
                        <input type="text" name="province" value={formData.province} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teléfono Principal</label>
                        <input type="text" name="phone" value={formData.phone} onChange={handleChange} className={inputClasses} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Correo Electrónico</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClasses} />
                      </div>
                    </div>
                  </div>

                  {/* 4. CONTACTO DE EMERGENCIA Y SEGURO */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    
                    {/* Emergencia */}
                    <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                      <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                        <Phone size={14} className="text-amber-600"/> En Caso de Emergencia Avisar A
                      </h3>
                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nombre del Contacto</label>
                          <input type="text" name="emergency_contact_name" value={formData.emergency_contact_name} onChange={handleChange} className={inputClasses} />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Parentesco</label>
                            <input type="text" name="emergency_contact_relation" value={formData.emergency_contact_relation} onChange={handleChange} placeholder="Madre, Esposo..." className={inputClasses} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teléfono de Contacto</label>
                            <input type="text" name="emergency_contact_phone" value={formData.emergency_contact_phone} onChange={handleChange} className={inputClasses} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Seguro Médico */}
                    <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                      <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                        <ShieldPlus size={14} className="text-teal-600"/> Cobertura de Seguro Médico
                      </h3>
                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Entidad Aseguradora</label>
                          <select name="insurance_provider" value={formData.insurance_provider || ''} onChange={handleChange} className={inputClasses}>
                            <option value="">Particular / Ninguno</option>
                            {insurances.map(ins => (
                              <option key={ins.id} value={ins.id}>{ins.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nº Póliza / Afiliación</label>
                            <input type="text" name="insurance_number" value={formData.insurance_number} onChange={handleChange} disabled={!formData.insurance_provider} className={inputClasses} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Vencimiento Seguro</label>
                            <input type="date" name="insurance_expiry_date" value={formData.insurance_expiry_date} onChange={handleChange} disabled={!formData.insurance_provider} className={inputClasses} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 5. ALERTAS CLÍNICAS Y NOTAS */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                      <FileText size={14} className="text-slate-700"/> Alertas Clínicas y Notas Médicas
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alergias Conocidas</label>
                        <textarea name="allergies" value={formData.allergies} onChange={handleChange} rows={2} className={`${inputClasses} resize-none`} placeholder="Ej: Penicilina, Mariscos (separados por comas)..." />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Condiciones Crónicas</label>
                        <textarea name="chronic_conditions" value={formData.chronic_conditions} onChange={handleChange} rows={2} className={`${inputClasses} resize-none`} placeholder="Ej: Diabetes Tipo 2, Hipertensión..." />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Notas de Observación Interna</label>
                        <textarea name="notes" value={formData.notes} onChange={handleChange} rows={2} className={`${inputClasses} resize-none`} placeholder="Anotaciones administrativas o clínicas internas..." />
                      </div>
                    </div>
                  </div>

                </form>
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-end gap-2.5 shrink-0">
                <button type="button" onClick={onClose} className="px-4 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all">
                  Cancelar
                </button>
                <button 
                  form="patientForm" 
                  type="submit" 
                  disabled={loading} 
                  className="inline-flex items-center gap-1.5 px-5 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-all disabled:opacity-60 shadow-sm"
                >
                  {loading ? <Activity className="animate-spin" size={14} /> : <Save size={14} />}
                  {loading ? 'Guardando...' : (patientToEdit ? 'Guardar Cambios' : 'Registrar Paciente')}
                </button>
              </div>

            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}