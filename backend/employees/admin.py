from django.contrib import admin
from .models import Specialties, Employees, EmployeeSchedules

# Permite administrar los horarios directamente dentro de la ficha del Empleado
class EmployeeSchedulesInline(admin.TabularInline):
    model = EmployeeSchedules
    extra = 1
    fields = ('shift_type', 'day_of_week', 'start_time', 'end_time', 'is_active')
    classes = ['collapse'] # Mantiene la sección colapsable para no saturar la vista


@admin.register(Specialties)
class SpecialtiesAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_active', 'created_at')
    search_fields = ('name', 'description')
    list_filter = ('is_active', 'created_at')
    readonly_fields = ('created_at', 'updated_at', 'deleted_at')


@admin.register(Employees)
class EmployeesAdmin(admin.ModelAdmin):
    list_display = ('employee_code', 'last_name', 'first_name', 'employee_type', 'status', 'specialty', 'is_active')
    search_fields = ('employee_code', 'first_name', 'last_name', 'national_id', 'email', 'license_number')
    list_filter = ('employee_type', 'status', 'is_active', 'specialty', 'created_at')
    readonly_fields = ('created_at', 'updated_at', 'deleted_at')
    
    # Inyectamos los horarios en la vista de edición del empleado
    inlines = [EmployeeSchedulesInline]
    
    # Agrupamos los campos en secciones (Fieldsets) para que el formulario se vea ordenado y profesional
    fieldsets = (
        ('Identificación Institucional', {
            'fields': ('employee_code', 'employee_type', 'status', 'position', 'specialty', 'supervisor', 'license_number')
        }),
        ('Información Personal', {
            'fields': ('first_name', 'last_name', 'national_id', 'birth_date', 'gender', 'profile_photo')
        }),
        ('Contacto y Ubicación', {
            'fields': ('phone', 'email', 'address', 'city', 'country')
        }),
        ('Contratación', {
            'fields': ('hire_date', 'end_date', 'salary')
        }),
        ('Auditoría de Sistema', {
            'fields': ('is_active', 'created_at', 'updated_at', 'deleted_at'),
            'classes': ('collapse',),
        }),
    )


@admin.register(EmployeeSchedules)
class EmployeeSchedulesAdmin(admin.ModelAdmin):
    list_display = ('employee', 'shift_type', 'day_of_week', 'start_time', 'end_time', 'is_active')
    search_fields = ('employee__first_name', 'employee__last_name', 'employee__employee_code')
    list_filter = ('shift_type', 'day_of_week', 'is_active')
    readonly_fields = ('created_at',)