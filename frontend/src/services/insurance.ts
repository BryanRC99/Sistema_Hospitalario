// Importamos la instancia 'api' que configuramos con el interceptor
import api from './api'; 

/**
 * Interfaz optimizada para el listado en tablas (GET /)
 * Mapea de forma exacta con 'InsuranceProviderListSerializer' del backend
 */
export interface InsuranceProviderListItem {
  id: string;
  name: string;
  contact_phone?: string;
  contact_email?: string;
  address?: string;
  is_active: boolean;
}

/**
 * Interfaz completa para la creación, edición y lectura profunda (GET /:id)
 * Mapea de forma exacta con 'InsuranceProviderDetailSerializer' y los modales detallados
 */
export interface InsuranceProvider {
  id: string;
  name: string;
  contact_phone?: string;
  contact_email?: string;
  address?: string;
  coverage_notes?: string;
  policy_notes?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Interfaz exclusiva para la creación (POST) - Excluye campos autogenerados
 */
export interface InsuranceCreateData {
  name: string;
  contact_phone?: string;
  contact_email?: string;
  address?: string;
  coverage_notes?: string;
  policy_notes?: string;
}

export const InsuranceService = {
  // Obtener todas las aseguradoras (Usa la interfaz optimizada de fila)
  getAll: async (): Promise<InsuranceProviderListItem[]> => {
    // Apunta al endpoint correcto registrado en tus URLs de Django
    const response = await api.get('/insurance-providers/');
    return response.data;
  },

  // Obtener el expediente completo de una aseguradora específica por su UUID
  getById: async (id: string): Promise<InsuranceProvider> => {
    const response = await api.get(`/insurance-providers/${id}/`);
    return response.data;
  },
  
  // Registrar un nuevo convenio corporativo
  create: async (data: InsuranceCreateData): Promise<InsuranceProvider> => {
    const response = await api.post('/insurance-providers/', data);
    return response.data;
  },

  // Actualizar datos estructurados de una aseguradora
  update: async (id: string, data: Partial<InsuranceCreateData>): Promise<InsuranceProvider> => {
    const response = await api.put(`/insurance-providers/${id}/`, data);
    return response.data;
  },

  // Dar de baja lógica (Soft-Delete coordinado con perform_destroy en Django)
  delete: async (id: string): Promise<void> => {
    await api.delete(`/insurance-providers/${id}/`);
  }
};