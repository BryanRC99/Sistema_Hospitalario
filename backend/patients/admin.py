# En patients/admin.py solo debe estar esto:
from django.contrib import admin
from .models import Patients

@admin.register(Patients)
class PatientsAdmin(admin.ModelAdmin):
    list_display = ('medical_record_number', 'national_id', 'first_name', 'last_name', 'blood_type', 'is_active')
    search_fields = ('medical_record_number', 'national_id', 'first_name', 'last_name')
    list_filter = ('gender', 'blood_type', 'is_active')
    readonly_fields = ('created_at', 'updated_at')