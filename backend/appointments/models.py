import uuid
from django.db import models

class Appointment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # AJUSTADO: Apunta a la clase 'Patients' (Plural)
    patient = models.ForeignKey(
        'patients.Patients', 
        on_delete=models.CASCADE, 
        db_column='patient_id',
        related_name='appointments'
    )
    
    # AJUSTADO: Apunta a la clase 'Employees' (Plural)
    doctor = models.ForeignKey(
        'employees.Employees', 
        on_delete=models.CASCADE, 
        db_column='doctor_id',
        related_name='doctor_appointments'
    )
    
    # AJUSTADO: Apunta a la clase 'Specialties' (Plural) dentro de 'employees'
    specialty = models.ForeignKey(
        'employees.Specialties', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        db_column='specialty_id',
        related_name='specialty_appointments'
    )
    
    # Mantenemos las relaciones de los "cascarones" de apps que acabas de crear
    department = models.ForeignKey(
        'departments.Department', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        db_column='department_id',
        related_name='department_appointments'
    )
    
    appointment_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    
    reason = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=50, default='PENDING')
    priority = models.IntegerField(default=0)
    notes = models.TextField(null=True, blank=True)
    
    cancellation_reason = models.TextField(null=True, blank=True)
    
    cancelled_by = models.ForeignKey(
        'users.User', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        db_column='cancelled_by',
        related_name='cancelled_appointments'
    )
    
    checked_in_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    created_by = models.ForeignKey(
        'users.User', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        db_column='created_by',
        related_name='created_appointments'
    )
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'appointments'
        verbose_name = 'Appointment'
        verbose_name_plural = 'Appointments'
        ordering = ['appointment_date', 'start_time']

    def __str__(self):
        return f"Cita {self.id} - Paciente: {self.patient_id} con Médico: {self.doctor_id}"