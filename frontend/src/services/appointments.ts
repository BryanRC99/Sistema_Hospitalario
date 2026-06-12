import api from './api'; 

/**
 * Interfaz optimizada para el listado en tablas (GET /api/appointments/)
 * Sincronizada con el 'AppointmentListSerializer' de Django
 */
export interface AppointmentListItem {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW' | string;
  patient_full_name: string;   // Sincronizado con SerializerMethodField del backend
  doctor_full_name: string;    // Sincronizado con SerializerMethodField del backend
  specialty_name: string;      // Resuelto automáticamente por el backend
  department_name?: string;
  // 🛠️ MEJORA ADICIONAL CONSERVADORA (Para asociar el triaje con la cita en la tabla):
  medical_record_id?: string | null; 
}

/**
 * Interfaz completa del registro devuelto por el detalle (GET /api/appointments/{id}/)
 * Mapea de manera exacta con el modelo físico y campos read_only
 */
export interface Appointment {
  id: string;
  patient: string;         // UUID hacia 'patients.Patients'
  doctor: string;          // UUID hacia 'employees.Employees'
  specialty?: string | null; // UUID hacia 'employees.Specialties'
  department?: string | null;
  appointment_date: string;
  start_time: string;
  end_time: string;
  reason?: string | null;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
  priority: number;
  notes?: string | null;
  cancellation_reason?: string | null;
  cancelled_by?: string | null;
  checked_in_at?: string | null;
  completed_at?: string | null;
  created_by?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  // Campos informativos de solo lectura incluidos en el DetailSerializer
  patient_name?: string;
  doctor_name?: string;
  specialty_name?: string;
}

/**
 * Interfaz exclusiva para la creación y edición (POST / PUT)
 * Envía las propiedades relacionales mapeadas de forma exacta con el ORM de Django
 */
export interface AppointmentCreateData {
  patient: string;         // UUID del paciente seleccionado
  doctor: string;          // UUID del doctor seleccionado
  specialty?: string | null; // UUID de la especialidad
  department?: string | null;
  appointment_date: string; // Formato YYYY-MM-DD
  start_time: string;       // Formato HH:MM o HH:MM:SS
  end_time: string;         // Formato HH:MM o HH:MM:SS
  reason?: string;
  priority?: number;
  notes?: string;
  status?: string;
}

/**
 * Interfaces para el tipado estricto del Endpoint Setup-Modal
 */
export interface ModalSetupPatient {
  id: string;
  label: string; // "Número_Historia - Apellido, Nombre"
}

export interface ModalSetupSpecialty {
  id: string;
  name: string;
}

export interface ModalSetupDoctor {
  id: string;
  full_name: string;
  specialty_id: string | null;
  specialty_name: string;
}

export interface AppointmentModalSetupData {
  patients: ModalSetupPatient[];
  specialties: ModalSetupSpecialty[];
  doctors: ModalSetupDoctor[];
}

// ============================================================
// SERVICIO MAESTRO APPOINTMENTS
// ============================================================
export const AppointmentService = {
  // Obtener el listado general de citas (Pintar en la tabla principal)
  getAll: async (): Promise<AppointmentListItem[]> => {
    const response = await api.get<AppointmentListItem[]>('/appointments/');
    return response.data;
  },

  /**
   * 🛠️ FUNCIÓN NUEVA AGREGADA (Para la estación de triaje)
   * Consulta las citas filtrando dinámicamente por la fecha actual del sistema.
   * Reutiliza tus mismos Serializers sin romper nada en Django.
   */
  getTodayAppointments: async (): Promise<AppointmentListItem[]> => {
    const today = new Date().toISOString().split('T')[0]; // Obtiene 'YYYY-MM-DD' en hora local/UTC limpia
    const response = await api.get<AppointmentListItem[]>(`/appointments/?date=${today}`);
    return response.data;
  },

  // Obtener una cita específica por su UUID
  getById: async (id: string): Promise<Appointment> => {
    const response = await api.get<Appointment>(`/appointments/${id}/`);
    return response.data;
  },
  
  // Agendar una nueva cita médica (Pasa por todas las validaciones de horario en backend)
  create: async (data: AppointmentCreateData): Promise<Appointment> => {
    const response = await api.post<Appointment>('/appointments/', data);
    return response.data;
  },

  // Actualizar parámetros de la consulta o cambiar su estado (Inmutable si está COMPLETED)
  update: async (id: string, data: Partial<AppointmentCreateData>): Promise<Appointment> => {
    const response = await api.put<Appointment>(`/appointments/${id}/`, data);
    return response.data;
  },

  // Cancelación o eliminación lógica (Soft-Delete que setea deleted_at)
  delete: async (id: string): Promise<void> => {
    await api.delete(`/appointments/${id}/`);
  },

  /**
   * CONSUME EL ENDPOINT MAESTRO DEL MODAL
   * Trae pacientes, especialidades y doctores mapeados dinámicamente en una sola petición.
   */
  getModalSetupData: async (): Promise<AppointmentModalSetupData> => {
    const response = await api.get<AppointmentModalSetupData>('/appointments/setup-modal/');
    return response.data;
  }
};