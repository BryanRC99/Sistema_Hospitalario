import uuid
from django.db import models

class Specialties(models.Model):
    """Catálogo de Especialidades Médicas del Hospital"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150, unique=True, verbose_name="Nombre de la Especialidad")
    description = models.TextField(blank=True, null=True, verbose_name="Descripción")
    
    # Auditoría y Estado
    is_active = models.BooleanField(default=True, verbose_name="Especialidad Activa")
    created_at = models.DateTimeField(auto_now_add=True, blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True, blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True, editable=False)

    class Meta:
        db_table = 'specialties'
        verbose_name = 'Especialidad Médica'
        verbose_name_plural = 'Especialidades Médicas'
        ordering = ['name']

    def __str__(self):
        return self.name


class Employees(models.Model):
    """Registro Maestro de Empleados (Personal Médico, Administrativo y de Apoyo)"""
    
    # Opciones de Tipos de Empleado (Mapeado del CHECK de la DB)
    EMPLOYEE_TYPE_CHOICES = [
        ('DOCTOR', 'Médico / Especialista'),
        ('NURSE', 'Enfermería'),
        ('ADMINISTRATIVE', 'Administrativo / Oficina'),
        ('TECHNICIAN', 'Técnico de Laboratorio/Imágenes'),
        ('PHARMACIST', 'Farmacéutico'),
        ('SUPPORT', 'Personal de Apoyo / Limpieza / Seguridad'),
    ]

    # Opciones de Género
    GENDER_CHOICES = [
        ('MALE', 'Masculino'),
        ('FEMALE', 'Femenino'),
        ('OTHER', 'Otro / No especifica'),
    ]

    # Opciones de Estado Laboral
    STATUS_CHOICES = [
        ('ACTIVE', 'Activo'),
        ('INACTIVE', 'Inactivo / Baja temporal'),
        ('SUSPENDED', 'Suspendido'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    employee_code = models.CharField(max_length=100, unique=True, verbose_name="Código de Empleado")
    employee_type = models.CharField(max_length=50, choices=EMPLOYEE_TYPE_CHOICES, default='ADMINISTRATIVE', verbose_name="Tipo de Personal")
    
    # Información Personal
    first_name = models.CharField(max_length=100, verbose_name="Primer Nombre")
    last_name = models.CharField(max_length=100, verbose_name="Apellidos")
    national_id = models.CharField(max_length=50, unique=True, blank=True, null=True, verbose_name="Identificación Nacional / DNI")
    birth_date = models.DateField(blank=True, null=True, verbose_name="Fecha de Nacimiento")
    gender = models.CharField(max_length=20, choices=GENDER_CHOICES, blank=True, null=True, verbose_name="Género")
    
    # Contacto y Ubicación
    phone = models.CharField(max_length=50, blank=True, null=True, verbose_name="Teléfono")
    email = models.CharField(max_length=150, blank=True, null=True, verbose_name="Correo Electrónico")
    address = models.TextField(blank=True, null=True, verbose_name="Dirección Domiciliaria")
    city = models.CharField(max_length=100, blank=True, null=True, verbose_name="Ciudad")
    country = models.CharField(max_length=100, blank=True, null=True, verbose_name="País")
    
    # Información Contractual e Institucional
    hire_date = models.DateField(blank=True, null=True, verbose_name="Fecha de Contratación")
    end_date = models.DateField(blank=True, null=True, verbose_name="Fecha de Finalización de Contrato")
    salary = models.DecimalField(max_length=12, decimal_places=2, max_digits=12, blank=True, null=True, verbose_name="Salario")
    position = models.CharField(max_length=150, blank=True, null=True, verbose_name="Cargo / Puesto")
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='ACTIVE', verbose_name="Estado Laboral")
    profile_photo = models.TextField(blank=True, null=True, verbose_name="Ruta / Base64 de la Foto de Perfil")

    # Credenciales Médicas (Exclusivo si aplica)
    license_number = models.CharField(max_length=100, blank=True, null=True, verbose_name="Cédula Profesional / Licencia Médica")
    
    # Relaciones (Laves Foráneas)
    specialty = models.ForeignKey(Specialties, on_delete=models.SET_NULL, blank=True, null=True, related_name='employees', verbose_name="Especialidad Médica")
    supervisor = models.ForeignKey('self', on_delete=models.SET_NULL, blank=True, null=True, related_name='subordinates', verbose_name="Supervisor / Jefe Inmediato")
    
    # Nota: department_id quedará en blanco o diferido por ahora, ya que la tabla de departamentos pertenece a otra rama estructural de la DB.
    department_id = models.UUIDField(blank=True, null=True, verbose_name="ID Departamento (Diferido)")

    # Auditoría de Sistema
    is_active = models.BooleanField(default=True, verbose_name="Registro Activo en Sistema")
    created_at = models.DateTimeField(auto_now_add=True, blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True, blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True, editable=False)

    class Meta:
        db_table = 'employees'
        verbose_name = 'Empleado'
        verbose_name_plural = 'Empleados'
        ordering = ['last_name', 'first_name']

    def __str__(self):
        return f"{self.last_name}, {self.first_name} ({self.get_employee_type_display()})"


class EmployeeSchedules(models.Model):
    """Agenda y Horarios de Turnos de Trabajo Semanales del Personal"""
    
    SHIFT_CHOICES = [
        ('MORNING', 'Turno Matutino'),
        ('AFTERNOON', 'Turno Vespertino'),
        ('NIGHT', 'Turno Nocturno'),
        ('FULL_DAY', 'Jornada Completa / 24 Horas'),
    ]

    DAY_CHOICES = [
        (0, 'Domingo'),
        (1, 'Lunes'),
        (2, 'Martes'),
        (3, 'Miércoles'),
        (4, 'Jueves'),
        (5, 'Viernes'),
        (6, 'Sábado'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    employee = models.ForeignKey(Employees, on_delete=models.CASCADE, related_name='schedules', verbose_name="Empleado")
    shift_type = models.CharField(max_length=50, choices=SHIFT_CHOICES, verbose_name="Tipo de Turno")
    day_of_week = models.SmallIntegerField(choices=DAY_CHOICES, verbose_name="Día de la Semana")
    start_time = models.TimeField(verbose_name="Hora de Entrada")
    end_time = models.TimeField(verbose_name="Hora de Salida")
    
    is_active = models.BooleanField(default=True, verbose_name="Horario Activo")
    created_at = models.DateTimeField(auto_now_add=True, blank=True, null=True)

    class Meta:
        db_table = 'employee_schedules'
        verbose_name = 'Horario de Empleado'
        verbose_name_plural = 'Horarios del Personal'
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.employee.first_name} - {self.get_day_of_week_display()} ({self.start_time} a {self.end_time})"