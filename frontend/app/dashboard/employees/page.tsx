'use client';

import React, { useState, useEffect } from 'react';
import { 
  EmployeeService, 
  Employee, 
  EmployeeListItem,
  Specialty,
  SpecialtyListItem 
} from '../../../src/services/employees';

// Importación de subcomponentes/modales (se estructuran igual que insurance)
import EmployeeFormModal from '../../../src/components/employees/EmployeeFormModal';
import EmployeeDetailsModal from '../../../src/components/employees/EmployeeDetailsModal';
import SpecialtyFormModal from '../../../src/components/employees/SpecialtyFormModal';

import { 
  Search, Plus, SlidersHorizontal, Trash2, Edit3, Eye, 
  Users, GraduationCap, Stethoscope, Briefcase, Activity 
} from 'lucide-react';

export default function PersonalDashboardPage() {
  // CONTROL DE PESTAÑA ACTIVA
  const [activeTab, setActiveTab] = useState<'employees' | 'specialties'>('employees');
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // ==========================================
  // ESTADOS GESTIÓN DE EMPLEADOS
  // ==========================================
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<EmployeeListItem[]>([]);
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null);
  const [isEmployeeDetailsOpen, setIsEmployeeDetailsOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // ==========================================
  // ESTADOS GESTIÓN DE ESPECIALIDADES
  // ==========================================
  const [specialties, setSpecialties] = useState<SpecialtyListItem[]>([]);
  const [filteredSpecialties, setFilteredSpecialties] = useState<SpecialtyListItem[]>([]);
  const [isSpecialtyModalOpen, setIsSpecialtyModalOpen] = useState(false);
  const [specialtyToEdit, setSpecialtyToEdit] = useState<Specialty | null>(null);

  // EFECTO PRINCIPAL: CARGA SEGÚN LA PESTAÑA SELECCIONADA
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setSearchTerm(''); // Limpiamos la búsqueda al cambiar de contexto
        if (activeTab === 'employees') {
          const data = await EmployeeService.getAll();
          setEmployees(data);
          setFilteredEmployees(data);
        } else {
          const data = await EmployeeService.getAllSpecialties();
          setSpecialties(data);
          setFilteredSpecialties(data);
        }
      } catch (error) {
        console.error(`Error al cargar datos de ${activeTab}:`, error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [activeTab]);

  // MOTOR DE BÚSQUEDA LOCAL FLUIDO (SE ADAPTA DINÁMICAMENTE)
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    if (activeTab === 'employees') {
      const filtered = employees.filter(e => 
        e.first_name.toLowerCase().includes(term) ||
        e.last_name.toLowerCase().includes(term) ||
        e.employee_code.toLowerCase().includes(term) ||
        (e.specialty_name && e.specialty_name.toLowerCase().includes(term)) ||
        (e.position && e.position.toLowerCase().includes(term))
      );
      setFilteredEmployees(filtered);
    } else {
      const filtered = specialties.filter(s => 
        s.name.toLowerCase().includes(term)
      );
      setFilteredSpecialties(filtered);
    }
  }, [searchTerm, employees, specialties, activeTab]);

  // ==========================================
  // CONTROLADORES DE ACCIONES: EMPLEADOS
  // ==========================================
  const handleEmployeeEditClick = async (employeeItem: EmployeeListItem) => {
    try {
      const fullData = await EmployeeService.getById(employeeItem.id);
      setEmployeeToEdit(fullData);
      setIsEmployeeModalOpen(true);
    } catch (error) {
      console.error("Error al cargar expediente para edición:", error);
      alert("No se pudieron recuperar los datos completos del empleado.");
    }
  };

  const handleEmployeeViewDetails = async (employeeItem: EmployeeListItem) => {
    try {
      setSelectedEmployee(employeeItem as unknown as Employee);
      setIsEmployeeDetailsOpen(true);
      const fullData = await EmployeeService.getById(employeeItem.id);
      if (fullData) setSelectedEmployee(fullData);
    } catch (error) {
      console.error("Error al obtener el expediente clínico-laboral:", error);
      alert("No se pudo cargar la información detallada.");
    }
  };

  const handleEmployeeDelete = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de que deseas dar de baja laboral a ${name}?`)) {
      try {
        await EmployeeService.delete(id);
        setEmployees(prev => prev.filter(e => e.id !== id));
        alert('Personal dado de baja correctamente.');
      } catch (error) {
        alert('Hubo un error al procesar la baja.');
      }
    }
  };

  // ==========================================
  // CONTROLADORES DE ACCIONES: ESPECIALIDADES
  // ==========================================
  const handleSpecialtyEditClick = async (specialtyItem: SpecialtyListItem) => {
    try {
      const fullData = await EmployeeService.getSpecialtyById(specialtyItem.id);
      setSpecialtyToEdit(fullData);
      setIsSpecialtyModalOpen(true);
    } catch (error) {
      console.error("Error al cargar la especialidad médica:", error);
    }
  };

  const handleSpecialtyDelete = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de desactivar la especialidad: ${name}?`)) {
      try {
        await EmployeeService.deleteSpecialty(id);
        setSpecialties(prev => prev.filter(s => s.id !== id));
        alert('Especialidad desactivada correctamente.');
      } catch (error) {
        alert('Error al desactivar especialidad.');
      }
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50/50">
      
      {/* HEADER DE LA SECCIÓN UNIFICADA */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Gestión de Talento Humano</h1>
          <p className="text-sm text-slate-500">Administra el personal del hospital, asignación de cargos, especialidades y turnos semanales.</p>
        </div>
        <button 
          onClick={() => {
            if (activeTab === 'employees') {
              setEmployeeToEdit(null);
              setIsEmployeeModalOpen(true);
            } else {
              setSpecialtyToEdit(null);
              setIsSpecialtyModalOpen(true);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all shadow-teal-500/10"
        >
          <Plus size={18} />
          {activeTab === 'employees' ? 'Registrar Colaborador' : 'Añadir Especialidad'}
        </button>
      </div>

      {/* TABS DE NAVEGACIÓN MODULAR INTERNA */}
      <div className="flex border-b border-slate-200 gap-2 bg-white px-4 pt-2 rounded-xl border border-slate-200/80">
        <button
          onClick={() => setActiveTab('employees')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'employees'
              ? 'border-teal-600 text-teal-600'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Users size={16} />
          Nómina y Empleados ({employees.length})
        </button>
        <button
          onClick={() => setActiveTab('specialties')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'specialties'
              ? 'border-teal-600 text-teal-600'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <GraduationCap size={16} />
          Especialidades Clínicas ({specialties.length})
        </button>
      </div>

      {/* INDICADORES DINÁMICOS POR PESTAÑA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeTab === 'employees' ? (
          <>
            <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
              <div className="p-3 bg-teal-50 text-teal-600 rounded-lg"><Briefcase size={22} /></div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Personal Activo</p>
                <p className="text-xl font-bold text-slate-800">{employees.filter(e => e.status === 'ACTIVE').length}</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Stethoscope size={22} /></div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase">Médicos Especialistas</p>
                <p className="text-xl font-bold text-slate-800">{employees.filter(e => e.employee_type === 'DOCTOR').length}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><GraduationCap size={22} /></div>
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase">Especialidades Vigentes</p>
              <p className="text-xl font-bold text-slate-800">{specialties.filter(s => s.is_active).length}</p>
            </div>
          </div>
        )}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><Activity size={22} /></div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase">Coincidencias</p>
            <p className="text-xl font-bold text-slate-800">
              {activeTab === 'employees' ? filteredEmployees.length : filteredSpecialties.length}
            </p>
          </div>
        </div>
      </div>

      {/* CONTROLES: BUSCADOR */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder={activeTab === 'employees' ? "Buscar por código, nombres, cargo o especialidad..." : "Buscar especialidad médica..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm transition-all"
          />
        </div>
        <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-700 transition-all">
          <SlidersHorizontal size={16} />
          Filtrar
        </button>
      </div>

      {/* RENDER DE LA TABLA SEGÚN LA PESTAÑA */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {activeTab === 'employees' ? (
                  <>
                    <th className="p-4">Colaborador</th>
                    <th className="p-4">Función / Puesto</th>
                    <th className="p-4">Contacto</th>
                    <th className="p-4">Estado Laboral</th>
                  </>
                ) : (
                  <>
                    <th className="p-4">Especialidad Médica</th>
                    <th className="p-4">Estado Catálogo</th>
                  </>
                )}
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              
              {/* ACCIONES DE SKELETON */}
              {loading && [...Array(3)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {[...Array(activeTab === 'employees' ? 5 : 3)].map((_, j) => (
                    <td key={j} className="p-4"><div className="h-4 bg-slate-100 rounded w-2/3"></div></td>
                  ))}
                </tr>
              ))}

              {/* LISTAS VACÍAS */}
              {!loading && activeTab === 'employees' && filteredEmployees.length === 0 && (
                <tr><td colSpan={5} className="text-center p-8 text-slate-400">No hay colaboradores registrados.</td></tr>
              )}
              {!loading && activeTab === 'specialties' && filteredSpecialties.length === 0 && (
                <tr><td colSpan={3} className="text-center p-8 text-slate-400">No hay especialidades registradas.</td></tr>
              )}

              {/* ITERACIÓN: EMPLEADOS */}
              {!loading && activeTab === 'employees' && filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/80 transition-all">
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{emp.last_name}, {emp.first_name}</div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{emp.employee_code}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs font-semibold text-slate-800">{emp.position || 'No asignado'}</div>
                    <div className="text-xs text-teal-600 font-medium">{emp.specialty_name || emp.employee_type_display}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs font-medium text-slate-700">{emp.phone || 'Sin número'}</div>
                    <div className="text-xs text-slate-400">{emp.email || 'Sin correo'}</div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      emp.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {emp.status === 'ACTIVE' ? 'Activo' : 'Baja / Inactivo'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => handleEmployeeViewDetails(emp)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><Eye size={16} /></button>
                      <button onClick={() => handleEmployeeEditClick(emp)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"><Edit3 size={16} /></button>
                      <button onClick={() => handleEmployeeDelete(emp.id, `${emp.first_name} ${emp.last_name}`)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* ITERACIÓN: ESPECIALIDADES */}
              {!loading && activeTab === 'specialties' && filteredSpecialties.map((spec) => (
                <tr key={spec.id} className="hover:bg-slate-50/80 transition-all">
                  <td className="p-4 font-bold text-slate-900">{spec.name}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-purple-50 border border-purple-200 text-purple-700 rounded-full text-xs font-medium">Habilitada</span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => handleSpecialtyEditClick(spec)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"><Edit3 size={16} /></button>
                      <button onClick={() => handleSpecialtyDelete(spec.id, spec.name)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>
      </div>

      {/* FORMULARIO DINÁMICO COLABORADORES */}
      <EmployeeFormModal 
        isOpen={isEmployeeModalOpen}
        onClose={() => { setIsEmployeeModalOpen(false); setEmployeeToEdit(null); }}
        employeeService={EmployeeService}
        employeeToEdit={employeeToEdit}
        onSuccess={async () => {
          const fresh = await EmployeeService.getAll();
          setEmployees(fresh);
          setIsEmployeeModalOpen(false);
        }}
      />

      {/* DETALLES DE COLABORADOR */}
      <EmployeeDetailsModal 
        isOpen={isEmployeeDetailsOpen}
        onClose={() => { setIsEmployeeDetailsOpen(false); setSelectedEmployee(null); }}
        employee={selectedEmployee}
      />

      {/* FORMULARIO ESPECIALIDADES */}
      <SpecialtyFormModal 
        isOpen={isSpecialtyModalOpen}
        onClose={() => { setIsSpecialtyModalOpen(false); setSpecialtyToEdit(null); }}
        employeeService={EmployeeService}
        specialtyToEdit={specialtyToEdit}
        onSuccess={async () => {
          const fresh = await EmployeeService.getAllSpecialties();
          setSpecialties(fresh);
          setIsSpecialtyModalOpen(false);
        }}
      />

    </div>
  );
}