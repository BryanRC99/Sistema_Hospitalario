from django.contrib import admin
from .models import MedicalRecord, VitalSigns, Diagnoses

# ============================================================
# INLINES: Permiten administrar datos relacionados en una misma vista
# ============================================================

class VitalSignsInline(admin.StackedInline):
    """Permite ver y editar los signos vitales acoplados a la historia clínica"""
    model = VitalSigns
    extra = 0
    max_num = 1  # Por regla de negocio, una ficha de consulta tiene una sola toma de signos vitales
    readonly_fields = ('bmi', 'created_at') # El bmi se calcula en Postgres, debe ser de solo lectura


class DiagnosesInline(admin.TabularInline):
    """Permite listar los diagnósticos CIE-10 de forma compacta en la consulta"""
    model = Diagnoses
    extra = 0  # No precargar filas vacías molestas


# ============================================================
# REGISTROS PRINCIPALES DEL PANEL DE ADMINISTRACIÓN
# ============================================================

@admin.register(MedicalRecord)
class MedicalRecordAdmin(admin.ModelAdmin):
    """Administrador Maestro de Historias Clínicas"""
    list_display = ('id', 'patient', 'doctor', 'appointment', 'status', 'is_confidential', 'created_at')
    search_fields = (
        'id', 
        'patient__first_name', 'patient__last_name', 'patient__medical_record_number',
        'doctor__first_name', 'doctor__last_name', 'doctor__employee_code'
    )
    list_filter = ('status', 'is_confidential', 'is_active', 'created_at')
    readonly_fields = ('created_at', 'updated_at', 'deleted_at')
    
    # Acoplamos los signos vitales y los diagnósticos dentro de la misma pantalla de la consulta
    inlines = [VitalSignsInline, DiagnosesInline]


@admin.register(VitalSigns)
class VitalSignsAdmin(admin.ModelAdmin):
    """Administrador Independiente para Auditoría de Signos Vitales"""
    list_display = ('patient', 'blood_pressure', 'heart_rate', 'temperature', 'oxygen_saturation', 'created_at')
    search_fields = ('patient__first_name', 'patient__last_name', 'patient__medical_record_number')
    list_filter = ('created_at', 'pain_scale')
    readonly_fields = ('bmi', 'created_at')


@admin.register(Diagnoses)
class DiagnosesAdmin(admin.ModelAdmin):
    """Administrador Independiente para Catálogo e Historial de Diagnósticos"""
    list_display = ('medical_record', 'icd_code', 'diagnosis_name', 'diagnosis_type', 'is_chronic', 'created_at')
    search_fields = ('icd_code', 'diagnosis_name', 'medical_record__id')
    list_filter = ('diagnosis_type', 'is_chronic', 'created_at')
    readonly_fields = ('created_at',)