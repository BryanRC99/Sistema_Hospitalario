from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from django.utils import timezone
from .models import Specialties, Employees, EmployeeSchedules
from .serializers import (
    SpecialtyListSerializer, SpecialtyDetailSerializer,
    EmployeeListSerializer, EmployeeDetailSerializer,
    EmployeeScheduleSerializer
)

class SpecialtyViewSet(viewsets.ModelViewSet):
    """Endpoint API completo (CRUD) para gestionar las Especialidades Médicas"""
    queryset = Specialties.objects.filter(deleted_at__isnull=True)
    serializer_class = SpecialtyListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        """Selecciona el serializer liviano si solo listamos especialidades en la tabla"""
        if self.action == 'list':
            return SpecialtyListSerializer
        return SpecialtyDetailSerializer

    def perform_destroy(self, instance):
        """Soft-Delete: En lugar de borrar de la BD, marcamos como inactiva y registramos fecha"""
        instance.is_active = False
        instance.deleted_at = timezone.now()
        instance.save()


class EmployeeViewSet(viewsets.ModelViewSet):
    """Endpoint API completo (CRUD) para gestionar el Personal y Empleados del Hospital"""
    queryset = Employees.objects.filter(deleted_at__isnull=True)
    serializer_class = EmployeeListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        """Selecciona el serializer liviano si solo listamos empleados en la tabla"""
        if self.action == 'list':
            return EmployeeListSerializer
        return EmployeeDetailSerializer

    def perform_destroy(self, instance):
        """Soft-Delete: En lugar de borrar de la BD, marcamos como inactivo y registramos fecha"""
        instance.is_active = False
        instance.status = 'INACTIVE'  # Sincronizamos el estado laboral a Inactivo
        instance.deleted_at = timezone.now()
        instance.save()


class EmployeeScheduleViewSet(viewsets.ModelViewSet):
    """Endpoint API completo (CRUD) para gestionar los Horarios y Turnos del Personal"""
    # Nota: Esta es una tabla pivote/detalles, se filtra por su propio estado activo
    queryset = EmployeeSchedules.objects.filter(is_active=True)
    serializer_class = EmployeeScheduleSerializer
    permission_classes = [permissions.IsAuthenticated]

    # En los horarios, al ser asignaciones de turnos modificables, sí podemos permitir
    # un delete físico directo si se desea limpiar el turno de la agenda, o puedes dejarlo pasar por defecto.