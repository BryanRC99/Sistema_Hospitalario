from rest_framework import serializers
from .models import Patients, InsuranceProviders

class InsuranceProviderSerializer(serializers.ModelSerializer):
    """Traductor para el catálogo de aseguradoras"""
    class Meta:
        model = InsuranceProviders
        fields = ['id', 'name', 'code', 'phone', 'email', 'is_active']


class PatientsListSerializer(serializers.ModelSerializer):
    """Traductor optimizado SOLO para listados (evita sobrecargar el frontend con texto pesado)"""
    insurance_provider_name = serializers.CharField(source='insurance_provider.name', read_only=True)
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Patients
        fields = [
            'id', 
            'medical_record_number', 
            'national_id', 
            'full_name', 
            'first_name', 
            'last_name', 
            'gender', 
            'blood_type', 
            'phone', 
            'email', 
            'insurance_provider_name', 
            'is_active'
        ]


class PatientsDetailSerializer(serializers.ModelSerializer):
    """Traductor completo para ver, crear y editar TODOS los campos de un paciente"""
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Patients
        fields = '__all__' # Expone absolutamente todos los campos para el formulario detallado

    def validate_national_id(self, value):
        """Validación personalizada: Evita documentos de identidad duplicados"""
        if value:
            # Si estamos editando, excluimos al propio paciente de la búsqueda
            instance = getattr(self, 'instance', None)
            queryset = Patients.objects.filter(national_id=value)
            if instance:
                queryset = queryset.exclude(pk=instance.pk)
            if queryset.exists():
                raise serializers.ValidationError("Ya existe un paciente registrado con este número de Cédula/DNI.")
        return value