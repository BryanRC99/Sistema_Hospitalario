from rest_framework import viewsets, permissions
from django.utils import timezone
from .models import MedicalRecord
# Importaremos los serializadores que correspondan a tu estructura (List vs Detail/Create)
from .serializers import MedicalRecordListSerializer, MedicalRecordCreateSerializer

class MedicalRecordViewSet(viewsets.ModelViewSet):
    """Endpoint API completo (CRUD) para la gestión blindada de Historias Clínicas"""
    
    # Optimizamos la consulta con select_related y prefetch_related para jalar 
    # de un solo golpe al paciente, médico, signos vitales y diagnósticos sin matar la base de datos.
    queryset = MedicalRecord.objects.filter(deleted_at__isnull=True)\
        .select_related('patient', 'doctor', 'appointment')\
        .prefetch_related('vital_signs', 'diagnoses_list')
        
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        """
        Selecciona el serializador liviano para optimizar el rendimiento de la tabla principal.
        Para operaciones de escritura (POST/PUT/PATCH) o detalle, usa el serializador maestro transaccional.
        """
        if self.action == 'list':
            return MedicalRecordListSerializer
        return MedicalRecordCreateSerializer

    def perform_create(self, serializer):
        """
        Garantiza la autoría del registro médico capturando los datos en segundo plano
        sin romper la consistencia del payload estructurado.
        """
        # Guardamos permitiendo que la lógica interna de validación del Serializer mantenga el control
        serializer.save()

    def perform_destroy(self, instance):
        """
        Soft-Delete Clínico Estricto: Ningún dato de salud se borra físicamente del servidor.
        Marcamos la historia como inactiva, cerramos su estado y estampamos la fecha exacta del borrado lógico.
        """
        instance.is_active = False
        instance.status = 'CLOSED'
        instance.deleted_at = timezone.now()
        instance.save()