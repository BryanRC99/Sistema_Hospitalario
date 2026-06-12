from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SpecialtyViewSet, EmployeeViewSet, EmployeeScheduleViewSet

# Inicializamos el router para el módulo de empleados
router = DefaultRouter()

# Registramos cada endpoint con su respectivo path y basename bajo la misma lógica
router.register(r'specialties', SpecialtyViewSet, basename='specialty')
router.register(r'personal', EmployeeViewSet, basename='employee')
router.register(r'schedules', EmployeeScheduleViewSet, basename='employee-schedule')

urlpatterns = [
    path('', include(router.urls)),
]