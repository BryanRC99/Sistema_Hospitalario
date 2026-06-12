from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from django.utils import timezone
from .models import InsuranceProviders
from .serializers import InsuranceProviderListSerializer, InsuranceProviderDetailSerializer

class InsuranceProviderViewSet(viewsets.ModelViewSet):
    """Endpoint API completo (CRUD) para gestionar las Aseguradoras Médicas"""
    queryset = InsuranceProviders.objects.filter(deleted_at__isnull=True)
    serializer_class = InsuranceProviderListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        """Selecciona el serializer liviano si solo listamos aseguradoras en la tabla"""
        if self.action == 'list':
            return InsuranceProviderListSerializer
        return InsuranceProviderDetailSerializer

    def perform_destroy(self, instance):
        """Soft-Delete: En lugar de borrar de la BD, marcamos como inactivo y registramos fecha"""
        instance.is_active = False
        instance.deleted_at = timezone.now()
        instance.save()