import uuid
from django.db import models
from django.utils import timezone
from patients.models import Patients  
from employees.models import Employees
from appointments.models import Appointment

class MedicalRecord(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False) 
    patient = models.ForeignKey(Patients, on_delete=models.CASCADE, related_name='medical_records')
    doctor = models.ForeignKey(Employees, on_delete=models.CASCADE, related_name='doctor_records')
    appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True, related_name='medical_record')
    chief_complaint = models.TextField()
    current_illness = models.TextField(null=True, blank=True)
    physical_examination = models.TextField(null=True, blank=True)
    diagnosis = models.TextField(null=True, blank=True)
    treatment_plan = models.TextField(null=True, blank=True)
    observations = models.TextField(null=True, blank=True)
    follow_up_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=50, default='OPEN')
    is_confidential = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'medical_records'


class VitalSigns(models.Model):
    id = models.UUIDField(primary_key=True, editable=False)
    medical_record = models.ForeignKey(MedicalRecord, on_delete=models.CASCADE, related_name='vital_signs')
    patient = models.ForeignKey(Patients, on_delete=models.CASCADE, related_name='vital_signs_history')
    blood_pressure = models.CharField(max_length=50, null=True, blank=True)
    heart_rate = models.IntegerField(null=True, blank=True)
    respiratory_rate = models.IntegerField(null=True, blank=True)
    temperature = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    oxygen_saturation = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    weight = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    height = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    bmi = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    pain_scale = models.SmallIntegerField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    recorded_by = models.ForeignKey(Employees, on_delete=models.SET_NULL, null=True, blank=True, db_column='recorded_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'vital_signs'


class Diagnoses(models.Model):
    id = models.UUIDField(primary_key=True, editable=False)
    medical_record = models.ForeignKey(MedicalRecord, on_delete=models.CASCADE, related_name='diagnoses_list')
    icd_code = models.CharField(max_length=50, null=True, blank=True)
    diagnosis_name = models.CharField(max_length=255)
    diagnosis_type = models.CharField(max_length=100, default='PRIMARY') 
    is_chronic = models.BooleanField(default=False)
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'diagnoses'