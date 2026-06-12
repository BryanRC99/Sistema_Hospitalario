// Importamos la instancia 'api' configurada con el interceptor
import api from './api'; 

// ============================================================
// INTERFACES SECUNDARIAS (Estructuras Anidadas de la DB)
// ============================================================

export interface VitalSigns {
  id?: string;               // UUID de la tabla 'vital_signs'
  medical_record_id?: string;// FK a 'medical_records'
  patient_id?: string;       // FK a 'patients'
  blood_pressure?: string;   // VARCHAR(50) -> Ej: "120/80"
  heart_rate?: number;       // INTEGER
  respiratory_rate?: number; // INTEGER
  temperature?: string;      // NUMERIC(5,2) -> Viene como string en el JSON de Django
  oxygen_saturation?: string;// NUMERIC(5,2) -> Viene como string en el JSON de Django
  weight?: string;           // NUMERIC(6,2) -> Viene como string en el JSON de Django
  height?: string;           // NUMERIC(6,2) -> Viene como string en el JSON de Django
  bmi?: string;              // Campo calculado de solo lectura generado por PostgreSQL
  pain_scale?: number;       // SMALLINT CHECK (0 AND 10)
  notes?: string;            // TEXT
  recorded_by?: string;      // UUID -> FK de 'employees' (Enfermero/a o Médico)
  created_at?: string;       // TIMESTAMP
}

export interface Diagnosis {
  id?: string;               // UUID de la tabla 'diagnoses'
  medical_record_id?: string;// FK a 'medical_records'
  icd_code?: string;         // VARCHAR(50) -> Código CIE-10 (Ej: "I10")
  diagnosis_name: string;    // VARCHAR(255)
  diagnosis_type: 'PRIMARY' | 'SECONDARY' | 'DIFFERENTIAL'; // Sincronizado con el CHECK de la DB
  is_chronic: boolean;       // BOOLEAN
  notes?: string;            // TEXT
  created_at?: string;       // TIMESTAMP
}

// ============================================================
// INTERFACES PRINCIPALES DEL MÓDULO CLÍNICO
// ============================================================

/**
 * Interfaz optimizada para el listado en tablas (GET /)
 * Mapea de forma exacta con 'MedicalRecordListSerializer' del backend
 */
export interface MedicalRecordListItem {
  id: string;                // UUID principal de la historia clínica
  patient_full_name: string; // Resuelto por el Serializer mediante el modelo Patients
  doctor_full_name: string;  // Resuelto por el Serializer mediante el de Employees
  appointment_date: string | null; // DATE de la tabla 'appointments'
  status: 'OPEN' | 'COMPLETED' | string; // VARCHAR(50) DEFAULT 'OPEN'
  is_confidential: boolean;  // BOOLEAN DEFAULT FALSE
  created_at: string;        // TIMESTAMP
}

/**
 * Interfaz completa para la lectura profunda, detalles y edición (GET /:id)
 * Mapea de forma exacta con los campos del modelo y serializador maestro
 */
export interface MedicalRecord {
  id: string;
  patient: string;              // UUID del Paciente (FK a patients)
  doctor: string;               // UUID del Médico (FK a employees)
  appointment?: string | null;  // UUID de la Cita (FK a appointments, puede ser NULL)
  chief_complaint: string;      // TEXT -> Motivo de consulta
  current_illness?: string;     // TEXT -> Enfermedad actual
  physical_examination?: string;// TEXT -> Examen físico
  diagnosis?: string;           // TEXT -> Resumen del diagnóstico descriptivo
  treatment_plan?: string;      // TEXT -> Plan de tratamiento / Receta descriptiva
  observations?: string;        // TEXT
  follow_up_date?: string | null;// DATE -> Próxima cita sugerida
  status: string;               // DEFAULT 'OPEN'
  is_confidential: boolean;     // DEFAULT FALSE
  vital_signs?: VitalSigns;     // Relación One-to-One / Objeto anidado único (Triaje)
  diagnoses?: Diagnosis[];      // Relación One-to-Many / Colección de diagnósticos CIE-10
  created_at?: string;
  updated_at?: string;
}

/**
 * Interfaz exclusiva para la creación y edición transaccional (POST / PUT)
 * Permite enviar la consulta junto a los signos vitales y los diagnósticos en un solo JSON atómico
 */
export interface MedicalRecordCreateData {
  patient: string;
  doctor: string;
  appointment?: string | null;
  chief_complaint: string;
  current_illness?: string;
  physical_examination?: string;
  diagnosis?: string;
  treatment_plan?: string;
  observations?: string;
  follow_up_date?: string | null;
  status?: string;
  is_confidential?: boolean;
  vital_signs?: VitalSigns;   // Triaje acoplado enviado al Writable Nested Serializer
  diagnoses?: Diagnosis[];    // Listado de diagnósticos acoplados enviados al Serializer
}

// ============================================================
// SERVICIO MAESTRO CLINICAL (ACTUALIZADO SIN 'RECORDS')
// ============================================================

export const ClinicalService = {
  /**
   * Obtener todas las historias/consultas clínicas del dashboard.
   * Apunta directo al segmento raíz del módulo unificado.
   */
  getAll: async (): Promise<MedicalRecordListItem[]> => {
    const response = await api.get('/clinical/');
    return response.data;
  },

  // Obtener el expediente completo o consulta por su UUID
  getById: async (id: string): Promise<MedicalRecord> => {
    const response = await api.get(`/clinical/${id}/`);
    return response.data;
  },
  
  // Registrar una nueva consulta médica / triaje de forma atómica
  create: async (data: MedicalRecordCreateData): Promise<MedicalRecord> => {
    const response = await api.post('/clinical/', data);
    return response.data;
  },

  // Actualizar datos de evolución o constantes vitales
  update: async (id: string, data: Partial<MedicalRecordCreateData>): Promise<MedicalRecord> => {
    const response = await api.put(`/clinical/${id}/`, data);
    return response.data;
  },

  // Eliminación lógica coordinada con la base de datos
  delete: async (id: string): Promise<void> => {
    await api.delete(`/clinical/${id}/`);
  }
};