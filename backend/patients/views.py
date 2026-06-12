from rest_framework import viewsets, permissions
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import Patients, InsuranceProviders
from .serializers import InsuranceProviderSerializer, PatientsListSerializer, PatientsDetailSerializer
from rest_framework.permissions import IsAuthenticated

class InsuranceProviderViewSet(viewsets.ModelViewSet):
    """Endpoint API para gestionar las aseguradoras médicas"""
    queryset = InsuranceProviders.objects.filter(is_active=True)
    serializer_class = InsuranceProviderSerializer
    permission_classes = [permissions.IsAuthenticated] # Exige estar logueado para ver/editar


class PatientsViewSet(viewsets.ModelViewSet):
    """Endpoint API completo (CRUD) para gestionar los pacientes"""
    queryset = Patients.objects.filter(deleted_at__isnull=True)
    serializer_class = PatientsListSerializer
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        """Selecciona un serializer más liviano si solo estamos listando pacientes"""
        if self.action == 'list':
            return PatientsListSerializer
        return PatientsDetailSerializer

    def perform_destroy(self, instance):
        """En lugar de borrar físicamente el paciente de la base de datos, hacemos un Soft-Delete"""
        from django.utils import timezone
        instance.is_active = False
        instance.deleted_at = timezone.now()
        instance.save()