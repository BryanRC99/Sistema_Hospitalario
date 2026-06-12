from rest_framework import serializers
from .models import InsuranceProviders

class InsuranceProviderListSerializer(serializers.ModelSerializer):
    """Traductor optimizado SOLO para listados en tablas (Carga ultra veloz)"""
    class Meta:
        model = InsuranceProviders
        fields = ['id', 'name', 'contact_phone', 'contact_email', 'address', 'is_active']


class InsuranceProviderDetailSerializer(serializers.ModelSerializer):
    """Traductor completo para ver expedientes, crear y editar TODOS los campos"""
    class Meta:
        model = InsuranceProviders
        fields = '__all__' # Expone notas de póliza, auditorías, etc.
        read_only_fields = ['id', 'created_at', 'updated_at', 'deleted_at']