'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  X, Save, Activity, UserPlus, Phone, Mail, MapPin, 
  CreditCard, ShieldCheck, Clock, Plus, Trash, Image, Briefcase
} from 'lucide-react';
import { Employee, SpecialtyListItem } from '../../services/employees';

interface EmployeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeService: any;
  employeeToEdit: Employee | null;
  onSuccess: (data: any) => Promise<void> | void;
}

interface ScheduleFormState {
  id?: string;
  shift_type: 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'FULL_DAY';
  day_of_week: number;
  start_time: string;
  end_time: string;
}

export default function EmployeeFormModal({ 
  isOpen, 
  onClose, 
  employeeService, 
  employeeToEdit, 
  onSuccess 
}: EmployeeFormModalProps) {
  
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [specialtiesList, setSpecialtiesList] = useState<SpecialtyListItem[]>([]);
  const [activeTab, setActiveTab] = useState<'general' | 'schedules'>('general');

  const initialFormState = {
    employee_code: '',
    employee_type: 'DOCTOR',
    first_name: '',
    last_name: '',
    national_id: '',
    birth_date: '',
    gender: 'MALE',
    phone: '',
    email: '',
    address: '',
    city: '',
    country: 'Ecuador',
    hire_date: '',
    salary: '',
    position: '',
    status: 'ACTIVE',
    license_number: '',
    specialty_id: '',
    profile_photo: ''
  };
  
  const [formData, setFormData] = useState<any>(initialFormState);
  const [schedules, setSchedules] = useState<ScheduleFormState[]>([]);

  // Lógica reactiva: evaluar si el tipo de personal requiere campos médicos
  const isMedicalStaff = formData.employee_type === 'DOCTOR' || formData.employee_type === 'NURSE';

  // Carga asíncrona de especialidades
  useEffect(() => {
    async function fetchSpecialties() {
      try {
        const data = await employeeService.getAllSpecialties();
        setSpecialtiesList(data);
      } catch (err) {
        console.error("Error al poblar catálogo de especialidades:", err);
      }
    }
    if (isOpen) {
      fetchSpecialties();
    }
  }, [isOpen]);

  // Sincronización del estado al abrir/editar
  useEffect(() => {
    if (isOpen) {
      setActiveTab('general'); // Reiniciar a la primera pestaña sempre
      if (employeeToEdit) {

        // 1. Extraemos el ID de la especialidad de forma segura para TypeScript
        let selectedSpecialtyId = '';
        if ((employeeToEdit as any).specialty_id) {
          selectedSpecialtyId = (employeeToEdit as any).specialty_id;
        } else if (employeeToEdit.specialty) {
          if (typeof employeeToEdit.specialty === 'object' && 'id' in employeeToEdit.specialty) {
            selectedSpecialtyId = (employeeToEdit.specialty as { id: string }).id;
          } else if (typeof employeeToEdit.specialty === 'string') {
            selectedSpecialtyId = employeeToEdit.specialty;
          }
        }

        setFormData({
          employee_code: employeeToEdit.employee_code || '',
          employee_type: employeeToEdit.employee_type || 'DOCTOR',
          first_name: employeeToEdit.first_name || '',
          last_name: employeeToEdit.last_name || '',
          national_id: employeeToEdit.national_id || '',
          birth_date: employeeToEdit.birth_date || '',
          gender: employeeToEdit.gender || 'MALE',
          phone: employeeToEdit.phone || '',
          email: employeeToEdit.email || '',
          address: employeeToEdit.address || '',
          city: employeeToEdit.city || '',
          country: employeeToEdit.country || 'Ecuador',
          hire_date: employeeToEdit.hire_date || '',
          salary: employeeToEdit.salary || '',
          position: employeeToEdit.position || '',
          status: employeeToEdit.status || 'ACTIVE',
          license_number: employeeToEdit.license_number || '',
          // Soportamos si viene la especialidad como objeto o id plano
          specialty_id: selectedSpecialtyId,
          profile_photo: employeeToEdit.profile_photo || ''
        });
        
        // Cargar horarios existentes si estamos editando
        if (employeeToEdit.schedules && Array.isArray(employeeToEdit.schedules)) {
          setSchedules(employeeToEdit.schedules.map((s: any) => ({
            id: s.id,
            shift_type: s.shift_type,
            day_of_week: Number(s.day_of_week),
            // Cortamos a 'HH:MM' para que los inputs tipo time lo lean nativamente sin segundos
            start_time: s.start_time?.substring(0, 5) || '07:00',
            end_time: s.end_time?.substring(0, 5) || '15:00'
          })));
        } else {
          setSchedules([]);
        }
      } else {
        setFormData(initialFormState);
        setSchedules([]);
      }
      setModalError('');
    }
  }, [employeeToEdit, isOpen]);

  // Si cambia a un rol no médico, limpiamos automáticamente los campos restrictivos
  useEffect(() => {
    if (!isMedicalStaff) {
      setFormData((prev: any) => ({
        ...prev,
        specialty_id: '',
        license_number: ''
      }));
    }
  }, [formData.employee_type, isMedicalStaff]);

  if (!isOpen) return null;

  // Gestores de la grilla dinámica de horarios
  const handleAddSchedule = () => {
    setSchedules([
      ...schedules,
      { shift_type: 'MORNING', day_of_week: 1, start_time: '07:00', end_time: '15:00' }
    ]);
  };

  const handleRemoveSchedule = (index: number) => {
    setSchedules(schedules.filter((_, i) => i !== index));
  };

  const handleScheduleChange = (index: number, field: keyof ScheduleFormState, value: any) => {
    const updated = [...schedules];
    updated[index] = { 
      ...updated[index], 
      [field]: field === 'day_of_week' ? Number(value) : value 
    };
    
    // Auto-ajuste sugerido de tiempos por tipo de turno para agilizar el llenado
    if (field === 'shift_type') {
      if (value === 'MORNING') { updated[index].start_time = '07:00'; updated[index].end_time = '15:00'; }
      else if (value === 'AFTERNOON') { updated[index].start_time = '13:00'; updated[index].end_time = '21:00'; }
      else if (value === 'NIGHT') { updated[index].start_time = '21:00'; updated[index].end_time = '07:00'; }
      else if (value === 'FULL_DAY') { updated[index].start_time = '08:00'; updated[index].end_time = '17:00'; }
    }
    
    setSchedules(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');

    // Formatear tiempos agregando segundos ':00' exigidos por la BD para tipo TIME
    const formattedSchedules = schedules.map(s => ({
      ...s,
      start_time: s.start_time.length === 5 ? `${s.start_time}:00` : s.start_time,
      end_time: s.end_time.length === 5 ? `${s.end_time}:00` : s.end_time,
    }));

    // Compilar payload integral para Django
    const processedPayload = {
      ...formData,
      salary: formData.salary ? Number(formData.salary) : null,
      specialty_id: formData.specialty_id === "" ? null : formData.specialty_id,
      schedules: formattedSchedules // Inyección de la relación anidada
    };
    
    try {
      let savedEmployee;
      if (employeeToEdit?.id) {
        savedEmployee = await employeeService.update(employeeToEdit.id, processedPayload);
      } else {
        savedEmployee = await employeeService.create(processedPayload);
      }
      
      if (onSuccess) {
        await onSuccess(savedEmployee);
      }
      onClose();
    } catch (err: any) {
      if (err.response?.data) {
        const firstErrorKey = Object.keys(err.response.data)[0];
        const errorMsg = err.response.data[firstErrorKey];
        setModalError(`${firstErrorKey}: ${Array.isArray(errorMsg) ? errorMsg[0] : errorMsg}`);
      } else {
        setModalError('Fallo en la comunicación con la API del hospital.');
      }
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40" />
      
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] pointer-events-auto overflow-hidden border border-slate-100">
          
          {/* HEADER */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/80">
            <div className="flex items-center gap-2.5 text-teal-600">
              <UserPlus size={18} />
              <h2 className="text-sm font-bold text-slate-800">
                {employeeToEdit ? `Modificar Registro Laboral: ${formData.employee_code}` : 'Apertura de Expediente de Colaborador'}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-all">
              <X size={18} />
            </button>
          </div>

          {/* NAVEGACIÓN POR PESTAÑAS (TABS) */}
          <div className="flex border-b border-slate-100 bg-slate-50/40 text-xs px-6 shrink-0">
            <button 
              type="button" 
              onClick={() => setActiveTab('general')}
              className={`py-2.5 px-4 font-bold border-b-2 transition-all ${activeTab === 'general' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
            >
              1. Datos Profesionales y Personales
            </button>
            <button 
              type="button" 
              onClick={() => setActiveTab('schedules')}
              className={`py-2.5 px-4 font-bold border-b-2 transition-all flex items-center gap-1.5 ${activeTab === 'schedules' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
            >
              <Clock size={13}/> 2. Asignación de Horarios ({schedules.length})
            </button>
          </div>

          {/* CUERPO DEL FORMULARIO */}
          <div className="p-6 overflow-y-auto flex-1 bg-slate-50/20 custom-scrollbar">
            <form id="hospitalEmployeeForm" onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {modalError && (
                <div className="p-3 bg-rose-50 text-rose-600 font-bold rounded-xl border border-rose-100 flex items-center gap-2">
                  <X size={14}/> {modalError}
                </div>
              )}

              {/* CONTENIDO PESTAÑA 1: DATOS GENERALES */}
              {activeTab === 'general' && (
                <div className="space-y-4">
                  
                  {/* FILA 1: Identificadores Básicos */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Código de Nómina <span className="text-rose-500">*</span></label>
                      <input required type="text" value={formData.employee_code} onChange={(e) => setFormData({...formData, employee_code: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Ej: DOC-2026-042" />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Nombres <span className="text-rose-500">*</span></label>
                      <input required type="text" value={formData.first_name} onChange={(e) => setFormData({...formData, first_name: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Nombres" />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Apellidos <span className="text-rose-500">*</span></label>
                      <input required type="text" value={formData.last_name} onChange={(e) => setFormData({...formData, last_name: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Apellidos" />
                    </div>
                  </div>

                  {/* FILA 2: Tipos y Clasificación */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Tipo de Personal</label>
                      <select value={formData.employee_type} onChange={(e) => setFormData({...formData, employee_type: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 bg-white cursor-pointer">
                        <option value="DOCTOR">Médico / Especialista</option>
                        <option value="NURSE">Enfermería</option>
                        <option value="ADMINISTRATIVE">Administrativo</option>
                        <option value="TECHNICIAN">Técnico / Laboratorio</option>
                        <option value="PHARMACIST">Farmacéutico</option>
                        <option value="SUPPORT">Soporte General</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Puesto / Cargo</label>
                      <input type="text" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Ej: Cardiólogo Principal" />
                    </div>
                    
                    {/* CAMPO CONDICIONAL: Especialidad */}
                    <div className="space-y-1">
                      <label className={`font-bold transition-colors ${isMedicalStaff ? 'text-slate-600' : 'text-slate-300'}`}>
                        Especialidad Asignada {!isMedicalStaff && '(Clínico)'}
                      </label>
                      <select 
                        disabled={!isMedicalStaff}
                        value={formData.specialty_id} 
                        onChange={(e) => setFormData({...formData, specialty_id: e.target.value})} 
                        className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 bg-white disabled:bg-slate-100 disabled:text-slate-400 transition-all cursor-pointer"
                      >
                        <option value="">General / Ninguna</option>
                        {specialtiesList.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Estado de Alta</label>
                      <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 bg-white cursor-pointer">
                        <option value="ACTIVE">Activo</option>
                        <option value="INACTIVE">Inactivo</option>
                        <option value="SUSPENDED">Suspendido</option>
                      </select>
                    </div>
                  </div>

                  {/* FILA 3: Documentación Legal y Monetaria */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 flex items-center gap-1"><CreditCard size={13}/> Cédula Ecuador <span className="text-rose-500">*</span></label>
                      <input required type="text" maxLength={15} value={formData.national_id} onChange={(e) => setFormData({...formData, national_id: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Ej: 1718495263" />
                    </div>
                    
                    {/* CAMPO CONDICIONAL: Licencia Profesional */}
                    <div className="space-y-1">
                      <label className={`font-bold flex items-center gap-1 transition-colors ${isMedicalStaff ? 'text-slate-600' : 'text-slate-300'}`}>
                        <ShieldCheck size={13}/> Registro MSP {!isMedicalStaff && '(Clínico)'}
                      </label>
                      <input 
                        disabled={!isMedicalStaff}
                        type="text" 
                        value={formData.license_number} 
                        onChange={(e) => setFormData({...formData, license_number: e.target.value})} 
                        className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all disabled:bg-slate-100 placeholder-slate-300" 
                        placeholder="MSP-REG-XXXX" 
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Salario Mensual (USD)</label>
                      <input type="number" step="0.01" value={formData.salary} onChange={(e) => setFormData({...formData, salary: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all font-mono" placeholder="4350.00" />
                    </div>
                  </div>

                  {/* FILA 4: Canales de Comunicación */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 flex items-center gap-1"><Phone size={12}/> Teléfono Móvil <span className="text-rose-500">*</span></label>
                      <input required type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Ej: 0995632147" />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 flex items-center gap-1"><Mail size={12}/> Correo Electrónico <span className="text-rose-500">*</span></label>
                      <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="ejemplo@hospital.com" />
                    </div>
                  </div>

                  {/* FILA 5: Fechas y Género */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Fecha de Nacimiento</label>
                      <input type="date" value={formData.birth_date} onChange={(e) => setFormData({...formData, birth_date: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 bg-white" />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Fecha de Ingreso</label>
                      <input type="date" value={formData.hire_date} onChange={(e) => setFormData({...formData, hire_date: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 bg-white" />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Género</label>
                      <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 bg-white cursor-pointer">
                        <option value="MALE">Masculino</option>
                        <option value="FEMALE">Femenino</option>
                        <option value="OTHER">Otro / Privado</option>
                      </select>
                    </div>
                  </div>

                  {/* FILA 6: Enlace a Foto de Perfil */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 flex items-center gap-1"><Image size={12}/> URL de Foto de Perfil</label>
                    <input type="url" value={formData.profile_photo} onChange={(e) => setFormData({...formData, profile_photo: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all font-mono" placeholder="https://images.unsplash.com/..." />
                  </div>

                  {/* FILA 7: Dirección Física Doméstica */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="font-bold text-slate-600 flex items-center gap-1"><MapPin size={12}/> Dirección Domiciliaria</label>
                      <input type="text" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Calles y numeración" />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Ciudad</label>
                      <input type="text" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none border-slate-200 transition-all" placeholder="Ej: Quito" />
                    </div>
                  </div>

                </div>
              )}

              {/* CONTENIDO PESTAÑA 2: ASIGNACIÓN DE HORARIOS DINÁMICOS */}
              {activeTab === 'schedules' && (
                <div className="space-y-3.5">
                  <div className="flex justify-between items-center bg-teal-50/50 border border-teal-100 p-3 rounded-xl">
                    <div>
                      <h4 className="font-bold text-teal-800">Cronograma de Guardias y Turnos</h4>
                      <p className="text-[11px] text-teal-600/80 mt-0.5">Establece los días de la semana y los rangos de tiempo asignados para las labores de este colaborador.</p>
                    </div>
                    <button 
                      type="button" 
                      onClick={handleAddSchedule}
                      className="inline-flex items-center gap-1 px-3 py-1.5 font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-all shadow-sm shrink-0"
                    >
                      <Plus size={14}/> Añadir Turno
                    </button>
                  </div>

                  {schedules.length === 0 ? (
                    <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 italic bg-white/50 space-y-1">
                      <Clock size={20} className="mx-auto text-slate-300" />
                      <p>No se han añadido turnos de trabajo todavía.</p>
                      <p className="text-[10px] text-slate-400 font-normal">Pulsa el botón superior para estructurar la semana laboral.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-1 custom-scrollbar">
                      {schedules.map((schedule, idx) => (
                        <div key={idx} className="bg-white border border-slate-100 shadow-sm p-3 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end relative group transition-all hover:border-slate-200">
                          
                          {/* Selector de Día (Mapeado a SMALLINT de BD 0-6) */}
                          <div className="sm:col-span-3 space-y-1">
                            <label className="font-bold text-slate-500 text-[10px] uppercase">Día Semanal</label>
                            <select 
                              value={schedule.day_of_week} 
                              onChange={(e) => handleScheduleChange(idx, 'day_of_week', e.target.value)}
                              className="w-full px-2 py-1.5 border rounded-lg outline-none border-slate-200 bg-white font-medium"
                            >
                              <option value={1}>Lunes</option>
                              <option value={2}>Martes</option>
                              <option value={3}>Miércoles</option>
                              <option value={4}>Jueves</option>
                              <option value={5}>Viernes</option>
                              <option value={6}>Sábado</option>
                              <option value={0}>Domingo</option>
                            </select>
                          </div>

                          {/* Tipo de Turno */}
                          <div className="sm:col-span-3 space-y-1">
                            <label className="font-bold text-slate-500 text-[10px] uppercase">Tipo de Turno</label>
                            <select 
                              value={schedule.shift_type} 
                              onChange={(e) => handleScheduleChange(idx, 'shift_type', e.target.value)}
                              className="w-full px-2 py-1.5 border rounded-lg outline-none border-slate-200 bg-white font-medium"
                            >
                              <option value="MORNING">Matutino</option>
                              <option value="AFTERNOON">Vespertino</option>
                              <option value="NIGHT">Nocturno</option>
                              <option value="FULL_DAY">Jornada Completa</option>
                            </select>
                          </div>

                          {/* Entrada de Hora de Inicio */}
                          <div className="sm:col-span-2.5 space-y-1">
                            <label className="font-bold text-slate-500 text-[10px] uppercase">Entrada</label>
                            <input 
                              required
                              type="time" 
                              value={schedule.start_time} 
                              onChange={(e) => handleScheduleChange(idx, 'start_time', e.target.value)}
                              className="w-full px-2 py-1.5 border rounded-lg outline-none border-slate-200 font-mono text-center font-bold" 
                            />
                          </div>

                          {/* Entrada de Hora de Cierre */}
                          <div className="sm:col-span-2.5 space-y-1">
                            <label className="font-bold text-slate-500 text-[10px] uppercase">Salalida</label>
                            <input 
                              required
                              type="time" 
                              value={schedule.end_time} 
                              onChange={(e) => handleScheduleChange(idx, 'end_time', e.target.value)}
                              className="w-full px-2 py-1.5 border rounded-lg outline-none border-slate-200 font-mono text-center font-bold" 
                            />
                          </div>

                          {/* Botón de Eliminación de Turno */}
                          <div className="sm:col-span-1 flex justify-center sm:justify-end pb-0.5">
                            <button 
                              type="button" 
                              onClick={() => handleRemoveSchedule(idx)}
                              className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                              title="Remover este turno"
                            >
                              <Trash size={15} />
                            </button>
                          </div>

                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </form>
          </div>

          {/* ACCIONES DEL FOOTER */}
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex justify-between gap-2.5 shrink-0">
            {/* Botón de salto rápido inter-pestañas para mejorar UX */}
            {activeTab === 'general' ? (
              <button 
                type="button" 
                onClick={() => setActiveTab('schedules')}
                className="text-teal-600 font-bold hover:underline self-center text-xs"
              >
                Configurar horarios semanales →
              </button>
            ) : (
              <button 
                type="button" 
                onClick={() => setActiveTab('general')}
                className="text-teal-600 font-bold hover:underline self-center text-xs"
              >
                ← Volver a datos generales
              </button>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-all">
                Cancelar
              </button>
              <button 
                form="hospitalEmployeeForm" 
                type="submit" 
                disabled={modalLoading} 
                className="inline-flex items-center gap-1.5 px-4 py-2 font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-all disabled:opacity-70 shadow-md"
              >
                {modalLoading ? <Activity className="animate-spin" size={14} /> : <Save size={14} />}
                {modalLoading ? 'Guardando...' : employeeToEdit ? 'Actualizar Expediente' : 'Dar de Alta Empleado'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}