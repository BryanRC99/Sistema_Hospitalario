import uuid
from django.db import models
from django.utils import timezone
from insurance.models import InsuranceProviders

class Patients(models.Model):
    """Información demográfica, administrativa y médica general del Paciente"""
    
    # Opciones estandarizadas para el sistema
    GENDER_CHOICES = [
    ('MALE', 'Masculino'),
    ('FEMALE', 'Femenino'),
    ('OTHER', 'Otro'),
    ('UNKNOWN', 'Sin especificar'), # Cambiado a UNKNOWN por si la BD pide una cadena genérica para 'U'
    ]
    
    BLOOD_TYPES = [
        ('A+', 'A Positivo'), ('A-', 'A Negativo'),
        ('B+', 'B Positivo'), ('B-', 'B Negativo'),
        ('AB+', 'AB Positivo'), ('AB-', 'AB Negativo'),
        ('O+', 'O Positivo'), ('O-', 'O Negativo'),
    ]

    MARITAL_STATUS_CHOICES = [
        ('soltero', 'Soltero/a'),
        ('casado', 'Casado/a'),
        ('divorciado', 'Divorciado/a'),
        ('viudo', 'Viudo/a'),
        ('union_libre', 'Unión Libre'),
    ]

    # Identificadores Únicos
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    medical_record_number = models.CharField(unique=True, max_length=100, verbose_name="Número de Historia Clínica")
    national_id = models.CharField(unique=True, max_length=50, blank=True, null=True, verbose_name="Cédula/DNI")

    # Nombres y Apellidos separados (Ideal para búsquedas fluidas)
    first_name = models.CharField(max_length=100, verbose_name="Primer Nombre")
    middle_name = models.CharField(max_length=100, blank=True, null=True, verbose_name="Segundo Nombre")
    last_name = models.CharField(max_length=100, verbose_name="Primer Apellido")
    second_last_name = models.CharField(max_length=100, blank=True, null=True, verbose_name="Segundo Apellido")
    
    # Datos Demográficos
    birth_date = models.DateField(blank=True, null=True, verbose_name="Fecha de Nacimiento")
    gender = models.CharField(max_length=20, choices=GENDER_CHOICES, default='U', blank=True, null=True)
    blood_type = models.CharField(max_length=10, choices=BLOOD_TYPES, blank=True, null=True, verbose_name="Tipo de Sangre")
    marital_status = models.CharField(max_length=30, choices=MARITAL_STATUS_CHOICES, blank=True, null=True, verbose_name="Estado Civil")
    nationality = models.CharField(max_length=100, default="Ecuatoriana", blank=True, null=True)
    occupation = models.CharField(max_length=150, blank=True, null=True, verbose_name="Ocupación")
    
    # Contacto
    email = models.EmailField(max_length=150, blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True, verbose_name="Teléfono")
    address = models.TextField(blank=True, null=True, verbose_name="Dirección")
    city = models.CharField(max_length=100, blank=True, null=True)
    province = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, default="Ecuador", blank=True, null=True)

    # Contacto de Emergencia
    emergency_contact_name = models.CharField(max_length=150, blank=True, null=True, verbose_name="Contacto de Emergencia")
    emergency_contact_phone = models.CharField(max_length=50, blank=True, null=True, verbose_name="Teléfono de Emergencia")
    emergency_contact_relation = models.CharField(max_length=100, blank=True, null=True, verbose_name="Parentesco")

    # Información del Seguro Médico
    insurance_provider = models.ForeignKey(InsuranceProviders, on_delete=models.SET_NULL, blank=True, null=True, verbose_name="Aseguradora")
    insurance_number = models.CharField(max_length=100, blank=True, null=True, verbose_name="Número de Póliza")
    insurance_expiry_date = models.DateField(blank=True, null=True, verbose_name="Vencimiento de Seguro")

    # Datos Clínicos Iniciales/Básicos
    allergies = models.TextField(blank=True, null=True, verbose_name="Alergias")
    chronic_conditions = models.TextField(blank=True, null=True, verbose_name="Condiciones Crónicas")
    notes = models.TextField(blank=True, null=True, verbose_name="Notas de Observación")
    profile_photo = models.URLField(max_length=500, blank=True, null=True, verbose_name="Foto de Perfil") # Cambiado a URL para mejor manejo cloud

    # Auditoría y Estado
    is_active = models.BooleanField(default=True, verbose_name="Paciente Activo")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(blank=True, null=True, editable=False) # Para soft-delete en el futuro

    class Meta:
        db_table = 'patients'
        verbose_name = 'Paciente'
        verbose_name_plural = 'Pacientes'
        ordering = ['-created_at']

    # Propiedad dinámica para obtener el nombre completo fácilmente en el frontend
    @property
    def full_name(self):
        names = [self.first_name, self.middle_name, self.last_name, self.second_last_name]
        return " ".join([name for name in names if name])

    def __str__(self):
        return f"{self.medical_record_number} - {self.full_name}"