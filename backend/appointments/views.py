from rest_framework import viewsets, status, permissions, exceptions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db import transaction

from .models import Appointment
from .serializers import AppointmentListSerializer, AppointmentDetailSerializer

# Importamos los modelos relacionales para alimentar el setup del modal
from patients.models import Patients
from employees.models import Employees, Specialties

class AppointmentViewSet(viewsets.ModelViewSet):
    """Endpoint API blindado para la gestión de Citas Médicas"""
    queryset = Appointment.objects.filter(deleted_at__isnull=True).select_related(
        'patient', 'doctor', 'specialty'
    )
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'list':
            return AppointmentListSerializer
        return AppointmentDetailSerializer

    def get_queryset(self):
        """Blindaje: Filtrado dinámico por permisos (Protegido contra tipos nulos)"""
        queryset = super().get_queryset()
        user = self.request.user
        
        # Corrección y Blindaje: Validar que el rol exista y no sea None en la base de datos
        if user and hasattr(user, 'role') and user.role is not None:
            # Si es un paciente, solo puede ver sus propias citas
            if user.role.name == 'PATIENT':
                return queryset.filter(patient__user=user)
                
            # Si es un médico, solo puede ver sus propias citas
            if user.role.name == 'DOCTOR':
                return queryset.filter(doctor__user=user)
            
        return queryset

    def perform_create(self, serializer):
        """Blindaje: Transacción atómica y asignación de autoría compatible"""
        try:
            with transaction.atomic():
                # Extraemos el usuario actual de la petición
                current_user = self.request.user
                
                # BLINDAJE ORM: Si Django se pone estricto con el tipo de instancia,
                # le pasamos directamente el ID del usuario (created_by_id) en lugar del objeto.
                # Esto obliga a la base de datos a insertar el UUID/ID limpio sin pelear por tipos de clase.
                if hasattr(current_user, 'id'):
                    serializer.save(created_by_id=current_user.id)
                else:
                    serializer.save(created_by=current_user)
                    
        except Exception as e:
            # Esto imprimirá el error exacto en tu terminal si algo más llegará a fallar
            print("ERROR AL CREAR CITA:", str(e))
            raise exceptions.APIException(f"Error al procesar la creación de la cita: {str(e)}")

    def perform_destroy(self, instance):
        """Blindaje: Evitar borrado de citas históricas o ya atendidas"""
        if instance.status in ['COMPLETED', 'CANCELLED']:
            raise exceptions.PermissionDenied("No se puede eliminar una cita finalizada o cancelada.")
            
        instance.is_active = False
        instance.deleted_at = timezone.now()
        instance.save()

    def update(self, request, *args, **kwargs):
        """Blindaje adicional para actualización parcial"""
        instance = self.get_object()
        if instance.status == 'COMPLETED':
            raise exceptions.PermissionDenied("Las citas completadas son inmutables.")
        return super().update(request, *args, **kwargs)

    @action(detail=False, methods=['get'], url_path='setup-modal')
    def setup_modal(self, request):
        """
        ENDPOINT MAESTRO DE OPTIMIZACIÓN: GET /api/appointments/setup-modal/
        Retorna de un solo golpe los datos iniciales necesarios para poblar los selects del Modal.
        """
        try:
            # 1. Obtener pacientes activos (formateamos un string legible para el frontend)
            patients_data = Patients.objects.filter(is_active=True).values(
                'id', 'first_name', 'last_name', 'medical_record_number', 'national_id'
            )
            patients_list = [
                {
                    "id": p["id"],
                    "label": f"{p['medical_record_number']} - {p['last_name']}, {p['first_name']}"
                } for p in patients_data
            ]

            # 2. Obtener el catálogo de especialidades activas
            specialties_data = Specialties.objects.filter(is_active=True).values('id', 'name')
            specialties_list = [
                {"id": s["id"], "name": s["name"]} for s in specialties_data
            ]

            # 3. Obtener empleados activos cuyo tipo de personal sea estrictamente DOCTOR
            # Usamos select_related para evitar el problema de consultas N+1 en la especialidad
            doctors_data = Employees.objects.filter(
                employee_type='DOCTOR',
                status='ACTIVE',
                is_active=True
            ).select_related('specialty')

            # BLINDAJE CONTRA NONETYPE: Validamos si doc.specialty existe antes de acceder a sus atributos (.id, .name)
            doctors_list = [
                {
                    "id": doc.id,
                    "full_name": f"{doc.last_name}, {doc.first_name}",
                    "specialty_id": str(doc.specialty.id) if doc.specialty else "",  # Modificado aquí
                    "specialty_name": doc.specialty.name if doc.specialty else "Medicina General / Sin Especialidad" # Modificado aquí
                } for doc in doctors_data
            ]

            # Unificamos toda la respuesta en un JSON estructurado
            return Response({
                "patients": patients_list,
                "specialties": specialties_list,
                "doctors": doctors_list
            }, status=status.HTTP_200_OK) # <--- CORREGIDO: Añadido el "200_"

        except Exception as e:
            print("ERROR CRÍTICO EN SETUP_MODAL:", str(e)) 
            return Response(
                {"error": f"Error al cargar la configuración del modal: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )