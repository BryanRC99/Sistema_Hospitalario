'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Briefcase, Calendar, CreditCard, ShieldCheck, 
  Stethoscope, Clock, FileText, Heart, Cake, Award, UserCheck, Phone, Mail, MapPin
} from 'lucide-react';

interface Schedule {
  id: string | number;
  day_of_week: number;
  shift_type: string;
  start_time: string;
  end_time: string;
}

interface Specialty {
  id: string;
  name: string; 
  description?: string;
  is_active: boolean;
}

interface Employee {
  id: string | number;
  first_name: string;
  last_name: string;
  employee_code: string;
  employee_type: 'DOCTOR' | 'NURSE' | 'LABORATORY' | 'ADMINISTRATIVE' | string;
  status: 'ACTIVE' | 'INACTIVE' | string;
  position?: string;
  national_id?: string;
  license_number?: string;
  gender?: string;
  birth_date?: string;
  supervisor_name?: string;
  phone?: string;
  email?: string;
  city?: string;
  country?: string;
  address?: string;
  hire_date?: string;
  end_date?: string | null;
  salary?: number | string;
  profile_photo?: string;
  is_active: boolean;
  department_id?: string;
  specialty_id?: string;
  supervisor_id?: string;
  schedules?: Schedule[];
  specialty?: Specialty;
  specialty_name?: string;
  nombre_especialidad?: string;

  
}

interface EmployeeDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
}

export default function EmployeeDetailsModal({ isOpen, onClose, employee }: EmployeeDetailsModalProps) {
  
  const translateGender = (gender?: string) => {
    if (!gender) return 'No especificado';
    const g = gender.toUpperCase();
    if (g === 'MALE' || g === 'MASCULINO') return 'Masculino';
    if (g === 'FEMALE' || g === 'FEMENINO') return 'Femenino';
    return 'Otro';
  };

  const translateShift = (shift?: string) => {
    if (!shift) return 'No definido';
    const s = shift.toUpperCase();
    if (s === 'MORNING') return 'Matutino';
    if (s === 'AFTERNOON') return 'Vespertino';
    if (s === 'NIGHT') return 'Nocturno';
    if (s === 'FULL_DAY') return 'Jornada Completa';
    return shift;
  };

  const getDayName = (day?: number) => {
    const days: { [key: number]: string } = {
      0: 'Domingo', 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 
      4: 'Jueves', 5: 'Viernes', 6: 'Sábado'
    };
    return day !== undefined ? days[day] || `Día ${day}` : 'No definido';
  };

  const calculateAge = (birthDateString?: string) => {
    if (!birthDateString) return null;
    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return null;
    
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const translateEmployeeType = (type?: string) => {
    if (!type) return 'Colaborador';
    const t = type.toUpperCase();
    if (t === 'DOCTOR') return 'Médico Especialista';
    if (t === 'NURSE') return 'Personal de Enfermería';
    if (t === 'LABORATORY') return 'Personal de Laboratorio';
    if (t === 'ADMINISTRATIVE') return 'Personal Administrativo / Servicios';
    return type;
  };

  // MANEJADOR OPTIMIZADO: Busca de forma flexible según los campos reales e inglés de tu base de datos
  const renderSpecialtyOrArea = () => {
    if (!employee) return 'No asignada';
    
    const type = employee.employee_type?.toUpperCase();
    
    // Intenta leer el nombre desde el objeto relacional, la propiedad plana en inglés o el alias previo
    const specialtyName = 
      employee.specialty?.name || 
      employee.specialty_name || 
      employee.nombre_especialidad; 

    // Caso 1: Médicos (DOCTOR) -> "Médico / Cardiología"
    if (type === 'DOCTOR') {
      return specialtyName ? `Médico / ${specialtyName}` : 'Médico / General u Org. Interna';
    }

    // Caso 2: Enfermería (NURSE)
    if (type === 'NURSE') {
      return specialtyName ? `Enfermería / ${specialtyName}` : 'Enfermería / General y Hospitalización';
    }

    // Caso 3: Laboratorio (LABORATORY)
    if (type === 'TECHNICIAN') {
      return specialtyName ? `Laboratorio / ${specialtyName}` : 'Laboratorio / Análisis Clínicos';
    }

    // Caso 3: Laboratorio (LABORATORY)
    if (type === 'PHARMACIST') {
      return specialtyName ? `Farmacia / ${specialtyName}` : 'Farmacia / Farmaceutica';
    }

    // Caso 4: Administrativos o Servicios externos
    if (type === 'ADMINISTRATIVE') {
      return `Administrativo / ${employee.position || 'Área General'}`; 
    }
    
    return specialtyName ? specialtyName : 'General / Asistencial';
  };

  return (
    <AnimatePresence>
      {isOpen && employee && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose} 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50" 
          />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 15 }} 
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] pointer-events-auto overflow-hidden border border-slate-100"
            >
              
              {/* HEADER */}
              <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/80 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                    <UserCheck size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block -mb-0.5">Expediente Clínico Institucional</span>
                    <h2 className="text-sm font-bold text-slate-800">Ficha Integral del Colaborador</h2>
                  </div>
                </div>
                <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                  <X size={18} />
                </button>
              </div>
              
              {/* CUERPO INFORMATIVO */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs bg-slate-50/30 flex-1 [scrollbar-width:thin]">
                
                {/* Perfil Principal y Avatar */}
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left w-full sm:w-auto">
                    {employee.profile_photo ? (
                      <img 
                        src={employee.profile_photo} 
                        alt={`${employee.first_name} ${employee.last_name}`}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-500/20 shadow-sm shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-md select-none">
                        {employee.first_name?.[0] || ''}{employee.last_name?.[0] || ''}
                      </div>
                    )}
                    
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider block">
                        {translateEmployeeType(employee.employee_type)}
                      </span>
                      <h3 className="text-base font-bold text-slate-800 leading-tight">
                        {employee.last_name}, {employee.first_name}
                      </h3>
                      <div className="text-[10px] font-mono text-slate-400">
                        CÓDIGO DE NÓMINA: <span className="font-bold text-slate-600">{employee.employee_code}</span>
                      </div>
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                    employee.status === 'ACTIVE' 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    • {employee.status === 'ACTIVE' ? 'Alta Laboral / Activo' : 'Inactivo / Suspendido'}
                  </span>
                </div>

                {/* Grid 1: Datos de Cargo y Especialidad Médica */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Puesto / Cargo Asignado</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2 text-[12px]">
                      <Briefcase size={15} className="text-slate-400 shrink-0"/> 
                      <span className="truncate">{employee.position || 'No asignado'}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Especialidad o Área</span>
                    <div className="font-semibold text-teal-600 flex items-center gap-2 text-[12px]">
                      <Stethoscope size={15} className="text-teal-400 shrink-0"/> 
                      <span className="truncate">{renderSpecialtyOrArea()}</span>
                    </div>
                  </div>
                </div>

                {/* Grid 2: Identificaciones, Licencia y Género */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cédula / ID Nacional</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5">
                      <CreditCard size={14} className="text-slate-400 shrink-0"/>
                      <span className="truncate">{employee.national_id || 'No reportada'}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registro / Licencia MSP</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-slate-400 shrink-0"/>
                      <span className="truncate">{employee.license_number || 'No Registrada'}</span>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Identidad de Género</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5">
                      <Heart size={14} className="text-slate-400 shrink-0"/>
                      <span className="truncate">{translateGender(employee.gender)}</span>
                    </div>
                  </div>
                </div>

                {/* Grid 3: Cumpleaños e Información de Edad / Liderazgo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fecha de Nacimiento</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5">
                      <Cake size={14} className="text-slate-400 shrink-0"/>
                      <span>
                        {employee.birth_date ? employee.birth_date : 'No registrada'}
                        {employee.birth_date && calculateAge(employee.birth_date) !== null && ` (${calculateAge(employee.birth_date)} años)`}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Supervisor / Líder Directo</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5">
                      <Award size={14} className="text-slate-400 shrink-0"/>
                      <span className="truncate">{employee.supervisor_name || 'Reporta a Dirección General'}</span>
                    </div>
                  </div>
                </div>

                {/* Grid 4: Datos de Comunicación */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teléfono Móvil</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2">
                      <Phone size={14} className="text-slate-400 shrink-0"/> 
                      <span>{employee.phone || 'Sin teléfono'}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">E-mail Institucional</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-2 overflow-hidden">
                      <Mail size={14} className="text-slate-400 shrink-0"/> 
                      <span className="truncate text-teal-600 hover:underline cursor-pointer">{employee.email || 'Sin correo electrónico'}</span>
                    </div>
                  </div>
                </div>

                {/* Ubicación Geográfica Residencial */}
                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ubicación Residencial</span>
                  <div className="text-slate-600 flex items-start gap-2 leading-relaxed">
                    <MapPin size={15} className="text-slate-400 mt-0.5 shrink-0"/> 
                    <div>
                      <span className="font-medium text-slate-800">
                        {employee.city || 'Quito'}, {employee.country || 'Ecuador'}
                      </span>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        {employee.address || 'No especificada en el expediente residencial.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Grid 5: Datos Contractuales / Financieros */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fecha de Alta en Hospital</span>
                    <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                      <Calendar size={14} className="text-slate-400" />
                      <span>{employee.hire_date || 'No registrada'}</span>
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Salario Nominal Mensual</span>
                    <div className="font-mono font-bold text-[13px] text-slate-800">
                      {employee.salary ? `$${Number(employee.salary).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Información reservada'}
                    </div>
                  </div>
                </div>

                {/* CRONOGRAMA DE GUARDIA SEMANAL */}
                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <span className="text-[10px] font-bold text-teal-700 flex items-center gap-1.5 uppercase tracking-wider">
                    <Clock size={14} className="text-teal-600"/> Cronograma de Guardia Semanal
                  </span>
                  
                  <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                    {employee.schedules && employee.schedules.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {employee.schedules.map((schedule) => (
                          <div key={schedule.id} className="p-3 flex items-center justify-between text-[11px] hover:bg-slate-50/50 transition-all">
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-slate-800 min-w-[75px]">
                                {getDayName(schedule.day_of_week)}
                              </span>
                              <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] uppercase tracking-wide ${
                                schedule.shift_type === 'MORNING' ? 'bg-amber-50 text-amber-700 border border-amber-200/50' :
                                schedule.shift_type === 'AFTERNOON' ? 'bg-blue-50 text-blue-700 border border-blue-200/50' :
                                schedule.shift_type === 'NIGHT' ? 'bg-purple-50 text-purple-700 border border-purple-200/50' : 
                                'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
                              }`}>
                                {translateShift(schedule.shift_type)}
                              </span>
                            </div>
                            <div className="font-mono font-bold text-slate-600 flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                              <span>{schedule.start_time?.substring(0, 5) || '00:00'}</span>
                              <span className="text-slate-300">-</span>
                              <span>{schedule.end_time?.substring(0, 5) || '00:00'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-5 text-center text-slate-400 text-[11px] italic flex flex-col items-center gap-1">
                        <FileText size={18} className="text-slate-300" />
                        No se han parametrizado turnos para este colaborador todavía.
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* FOOTER */}
              <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/80 flex justify-end shrink-0">
                <button 
                  onClick={onClose} 
                  className="px-4 py-2 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all"
                >
                  Cerrar Expediente
                </button>
              </div>

            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}