from django.contrib import admin
from .models import Appointment

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = (
        'patient', 
        'doctor', 
        'specialty', 
        'appointment_date', 
        'start_time', 
        'status', 
        'created_at'
    )
    search_fields = (
        'patient__first_name', 
        'patient__last_name', 
        'doctor__first_name', 
        'doctor__last_name', 
        'status'
    )
    list_filter = (
        'status', 
        'appointment_date', 
        'specialty', 
        'department'
    )
    readonly_fields = (
        'created_at', 
        'updated_at', 
        'deleted_at'
    )
    
    # Opcional: si quieres agrupar por fechas o estados para mayor claridad
    date_hierarchy = 'appointment_date'