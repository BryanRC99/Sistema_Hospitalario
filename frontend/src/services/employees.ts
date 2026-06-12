// Importamos la instancia 'api' que configuramos con el interceptor
import api from './api'; 

// ==========================================
// 1. INTERFACES PARA ESPECIALIDADES
// ==========================================
export interface SpecialtyListItem {
  id: string;
  name: string;
  is_active: boolean;
}

export interface Specialty {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SpecialtyCreateData {
  name: string;
  description?: string;
}

// ==========================================
// 2. INTERFACES PARA HORARIOS (SCHEDULES)
// ==========================================
export interface EmployeeSchedule {
  id: string;
  employee: string; // UUID del empleado
  shift_type: 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'FULL_DAY';
  shift_type_display?: string;
  day_of_week: number; // 0 a 6
  day_of_week_display?: string;
  start_time: string; // "HH:MM:SS"
  end_time: string; // "HH:MM:SS"
  is_active: boolean;
}

// ==========================================
// 3. INTERFACES PARA EMPLEADOS
// ==========================================
/**
 * Interfaz optimizada para el listado en tablas (GET /api/personal/)
 * Mapea de forma exacta con 'EmployeeListSerializer' del backend (Carga rápida)
 */
export interface EmployeeListItem {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  employee_type: string;
  employee_type_display: string;
  position?: string;
  specialty_name?: string;
  email?: string;
  phone?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  is_active: boolean;
}

/**
 * Interfaz completa para la creación, edición y lectura profunda (GET /api/personal/:id/)
 * Mapea de forma exacta con 'EmployeeDetailSerializer' y los modales detallados
 */
export interface Employee {
  id: string;
  employee_code: string;
  employee_type: 'DOCTOR' | 'NURSE' | 'ADMINISTRATIVE' | 'TECHNICIAN' | 'PHARMACIST' | 'SUPPORT';
  first_name: string;
  last_name: string;
  national_id?: string;
  birth_date?: string; // YYYY-MM-DD
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  hire_date?: string;
  end_date?: string;
  salary?: string | number;
  position?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  profile_photo?: string;
  license_number?: string;
  specialty?: string; // UUID de la especialidad
  supervisor?: string; // UUID del jefe
  department_id?: string;
  schedules?: EmployeeSchedule[]; // Horarios anidados devueltos por el backend
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Interfaz exclusiva para la creación (POST) - Excluye campos autogenerados y anidados
 */
export interface EmployeeCreateData {
  employee_code: string;
  employee_type: 'DOCTOR' | 'NURSE' | 'ADMINISTRATIVE' | 'TECHNICIAN' | 'PHARMACIST' | 'SUPPORT';
  first_name: string;
  last_name: string;
  national_id?: string;
  birth_date?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  hire_date?: string;
  end_date?: string;
  salary?: number;
  position?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  profile_photo?: string;
  license_number?: string;
  specialty?: string;
  supervisor?: string;
}

// ==========================================
// SERVICIO MAESTRO INTEGRADO
// ==========================================
export const EmployeeService = {
  
  // --- ENDPOINTS DE EMPLEADOS (api/personal/) ---
  getAll: async (): Promise<EmployeeListItem[]> => {
    const response = await api.get('/personal/');
    return response.data;
  },

  getById: async (id: string): Promise<Employee> => {
    const response = await api.get(`/personal/${id}/`);
    return response.data;
  },
  
  create: async (data: EmployeeCreateData): Promise<Employee> => {
    const response = await api.post('/personal/', data);
    return response.data;
  },

  update: async (id: string, data: Partial<EmployeeCreateData>): Promise<Employee> => {
    const response = await api.put(`/personal/${id}/`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/personal/${id}/`);
  },

  // --- ENDPOINTS DE ESPECIALIDADES (api/specialties/) ---
  getAllSpecialties: async (): Promise<SpecialtyListItem[]> => {
    const response = await api.get('/specialties/');
    return response.data;
  },

  getSpecialtyById: async (id: string): Promise<Specialty> => {
    const response = await api.get(`/specialties/${id}/`);
    return response.data;
  },

  createSpecialty: async (data: SpecialtyCreateData): Promise<Specialty> => {
    const response = await api.post('/specialties/', data);
    return response.data;
  },

  updateSpecialty: async (id: string, data: Partial<SpecialtyCreateData>): Promise<Specialty> => {
    const response = await api.put(`/specialties/${id}/`, data);
    return response.data;
  },

  deleteSpecialty: async (id: string): Promise<void> => {
    await api.delete(`/specialties/${id}/`);
  },

  // --- ENDPOINTS DE HORARIOS ADICIONALES (api/schedules/) ---
  addSchedule: async (data: Omit<EmployeeSchedule, 'id'>): Promise<EmployeeSchedule> => {
    const response = await api.post('/schedules/', data);
    return response.data;
  },

  deleteSchedule: async (id: string): Promise<void> => {
    await api.delete(`/schedules/${id}/`);
  }
};