// Importamos la instancia 'api' que configuramos con el interceptor
import api from './api'; 

export interface PatientListItem {
  id: string;
  medical_record_number: string;
  national_id: string;
  full_name: string; // Tu @property de Django
  first_name: string;
  middle_name?: string;
  last_name: string;
  second_last_name?: string;
  gender: string;
  blood_type?: string;
  phone?: string;
  email?: string;
  insurance_provider_name?: string | null;
  is_active: boolean;
}

// Interfaz para la creación (POST) - Excluimos lo autogenerado
export interface PatientCreateData {
  medical_record_number: string;
  national_id?: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  second_last_name?: string;
  birth_date?: string;
  gender?: string;
  blood_type?: string;
  marital_status?: string;
  nationality?: string;
  occupation?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  country?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relation?: string;
  insurance_provider?: string | null; // UUID de la aseguradora
  insurance_number?: string;
  insurance_expiry_date?: string;
  allergies?: string;
  chronic_conditions?: string;
  notes?: string;
  profile_photo?: string;
}

export const PatientService = {
  getAll: async () => {
    // Al usar 'api' en lugar de 'axios', el interceptor inyecta el token automáticamente
    const response = await api.get('/patients/');
    return response.data;
  },

  // 1. AGREGA ESTE NUEVO MÉTODO AQUÍ
  getById: async (id: string) => {
    const response = await api.get(`/patients/${id}/`);
    return response.data;
  },
  
  create: async (data: PatientCreateData): Promise<PatientListItem> => {
    const response = await api.post('/patients/', data);
    return response.data;
  },

  update: async (id: string, data: Partial<PatientCreateData>): Promise<PatientListItem> => {
    const response = await api.put(`/patients/${id}/`, data); // o api.patch si tu backend usa PATCH
    return response.data;
  },

  // DELETE: Igual de simple. No hace falta pasarle headers manualmente.
  delete: async (id: string): Promise<void> => {
    await api.delete(`/patients/${id}/`);
  }
};