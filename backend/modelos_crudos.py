# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models


class Admissions(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey('Patients', models.DO_NOTHING)
    doctor = models.ForeignKey('Employees', models.DO_NOTHING)
    bed = models.ForeignKey('Beds', models.DO_NOTHING, blank=True, null=True)
    medical_record = models.ForeignKey('MedicalRecords', models.DO_NOTHING, blank=True, null=True)
    admission_date = models.DateTimeField()
    discharge_date = models.DateTimeField(blank=True, null=True)
    reason = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    discharge_notes = models.TextField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'admissions'


class Appointments(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey('Patients', models.DO_NOTHING)
    doctor = models.ForeignKey('Employees', models.DO_NOTHING)
    specialty = models.ForeignKey('Specialties', models.DO_NOTHING, blank=True, null=True)
    department = models.ForeignKey('Departments', models.DO_NOTHING, blank=True, null=True)
    appointment_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    reason = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    priority = models.IntegerField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    cancellation_reason = models.TextField(blank=True, null=True)
    cancelled_by = models.ForeignKey('Users', models.DO_NOTHING, db_column='cancelled_by', blank=True, null=True)
    checked_in_at = models.DateTimeField(blank=True, null=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    created_by = models.ForeignKey('Users', models.DO_NOTHING, db_column='created_by', related_name='appointments_created_by_set', blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'appointments'


class AuditLogs(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey('Users', models.DO_NOTHING, blank=True, null=True)
    action = models.CharField(max_length=100)
    table_name = models.CharField(max_length=100, blank=True, null=True)
    record_id = models.UUIDField(blank=True, null=True)
    old_values = models.JSONField(blank=True, null=True)
    new_values = models.JSONField(blank=True, null=True)
    ip_address = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'audit_logs'


class BedTransfers(models.Model):
    id = models.UUIDField(primary_key=True)
    admission = models.ForeignKey(Admissions, models.DO_NOTHING)
    from_bed = models.ForeignKey('Beds', models.DO_NOTHING, blank=True, null=True)
    to_bed = models.ForeignKey('Beds', models.DO_NOTHING, related_name='bedtransfers_to_bed_set')
    transfer_reason = models.TextField(blank=True, null=True)
    transferred_at = models.DateTimeField(blank=True, null=True)
    transferred_by = models.ForeignKey('Employees', models.DO_NOTHING, db_column='transferred_by', blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'bed_transfers'


class Beds(models.Model):
    id = models.UUIDField(primary_key=True)
    room = models.ForeignKey('Rooms', models.DO_NOTHING)
    bed_number = models.CharField(max_length=50)
    status = models.CharField(max_length=50, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'beds'
        unique_together = (('room', 'bed_number'),)


class Departments(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True, null=True)
    floor = models.CharField(max_length=50, blank=True, null=True)
    extension_number = models.CharField(max_length=50, blank=True, null=True)
    department_head = models.ForeignKey('Employees', models.DO_NOTHING, blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'departments'


class Diagnoses(models.Model):
    id = models.UUIDField(primary_key=True)
    medical_record = models.ForeignKey('MedicalRecords', models.DO_NOTHING)
    icd_code = models.CharField(max_length=50, blank=True, null=True)
    diagnosis_name = models.CharField(max_length=255)
    diagnosis_type = models.CharField(max_length=100, blank=True, null=True)
    is_chronic = models.BooleanField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'diagnoses'


class EmergencyCases(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey('Patients', models.DO_NOTHING, blank=True, null=True)
    unknown_patient = models.BooleanField(blank=True, null=True)
    temporary_name = models.CharField(max_length=200, blank=True, null=True)
    attended_by = models.ForeignKey('Employees', models.DO_NOTHING, db_column='attended_by', blank=True, null=True)
    level = models.CharField(max_length=50)
    arrival_time = models.DateTimeField()
    triage_time = models.DateTimeField(blank=True, null=True)
    chief_complaint = models.TextField(blank=True, null=True)
    triage_notes = models.TextField(blank=True, null=True)
    disposition = models.CharField(max_length=100, blank=True, null=True)
    admission = models.ForeignKey(Admissions, models.DO_NOTHING, blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'emergency_cases'


class EmployeeSchedules(models.Model):
    id = models.UUIDField(primary_key=True)
    employee = models.ForeignKey('Employees', models.DO_NOTHING)
    shift_type = models.CharField(max_length=50)
    day_of_week = models.SmallIntegerField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_active = models.BooleanField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'employee_schedules'


class Employees(models.Model):
    id = models.UUIDField(primary_key=True)
    employee_code = models.CharField(unique=True, max_length=100)
    employee_type = models.CharField(max_length=50)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    national_id = models.CharField(unique=True, max_length=50, blank=True, null=True)
    birth_date = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=20, blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    email = models.CharField(max_length=150, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    hire_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    salary = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True)
    department = models.ForeignKey(Departments, models.DO_NOTHING, blank=True, null=True)
    position = models.CharField(max_length=150, blank=True, null=True)
    license_number = models.CharField(max_length=100, blank=True, null=True)
    specialty = models.ForeignKey('Specialties', models.DO_NOTHING, blank=True, null=True)
    supervisor = models.ForeignKey('self', models.DO_NOTHING, blank=True, null=True)
    profile_photo = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'employees'


class InsuranceProviders(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(max_length=255)
    contact_phone = models.CharField(max_length=50, blank=True, null=True)
    contact_email = models.CharField(max_length=150, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    coverage_notes = models.TextField(blank=True, null=True)
    policy_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'insurance_providers'


class InvoiceItems(models.Model):
    id = models.UUIDField(primary_key=True)
    invoice = models.ForeignKey('Invoices', models.DO_NOTHING)
    item_type = models.CharField(max_length=100)
    description = models.TextField()
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    discount = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    reference_id = models.UUIDField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'invoice_items'


class Invoices(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey('Patients', models.DO_NOTHING)
    invoice_number = models.CharField(unique=True, max_length=100)
    appointment = models.ForeignKey(Appointments, models.DO_NOTHING, blank=True, null=True)
    admission = models.ForeignKey(Admissions, models.DO_NOTHING, blank=True, null=True)
    insurance_provider = models.ForeignKey(InsuranceProviders, models.DO_NOTHING, blank=True, null=True)
    insurance_claim_number = models.CharField(max_length=100, blank=True, null=True)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    tax = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True)
    discount = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True)
    insurance_coverage = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    patient_balance = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True)
    payment_status = models.CharField(max_length=50, blank=True, null=True)
    payment_method = models.CharField(max_length=100, blank=True, null=True)
    issue_date = models.DateField()
    due_date = models.DateField(blank=True, null=True)
    paid_at = models.DateTimeField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_by = models.ForeignKey('Users', models.DO_NOTHING, db_column='created_by', blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'invoices'


class LabOrderItems(models.Model):
    id = models.UUIDField(primary_key=True)
    lab_order = models.ForeignKey('LabOrders', models.DO_NOTHING)
    lab_test = models.ForeignKey('LabTests', models.DO_NOTHING)
    result_value = models.TextField(blank=True, null=True)
    result_notes = models.TextField(blank=True, null=True)
    is_abnormal = models.BooleanField(blank=True, null=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    performed_by = models.ForeignKey(Employees, models.DO_NOTHING, db_column='performed_by', blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'lab_order_items'


class LabOrders(models.Model):
    id = models.UUIDField(primary_key=True)
    medical_record = models.ForeignKey('MedicalRecords', models.DO_NOTHING, blank=True, null=True)
    patient = models.ForeignKey('Patients', models.DO_NOTHING)
    doctor = models.ForeignKey(Employees, models.DO_NOTHING)
    order_date = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    priority = models.CharField(max_length=50, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'lab_orders'


class LabTests(models.Model):
    id = models.UUIDField(primary_key=True)
    code = models.CharField(unique=True, max_length=100)
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=100, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    unit = models.CharField(max_length=50, blank=True, null=True)
    reference_range = models.CharField(max_length=100, blank=True, null=True)
    cost = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    preparation = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'lab_tests'


class MedicalRecords(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey('Patients', models.DO_NOTHING)
    doctor = models.ForeignKey(Employees, models.DO_NOTHING)
    appointment = models.ForeignKey(Appointments, models.DO_NOTHING, blank=True, null=True)
    chief_complaint = models.TextField(blank=True, null=True)
    current_illness = models.TextField(blank=True, null=True)
    physical_examination = models.TextField(blank=True, null=True)
    diagnosis = models.TextField(blank=True, null=True)
    treatment_plan = models.TextField(blank=True, null=True)
    observations = models.TextField(blank=True, null=True)
    follow_up_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    is_confidential = models.BooleanField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'medical_records'


class MedicationBatches(models.Model):
    id = models.UUIDField(primary_key=True)
    medication = models.ForeignKey('Medications', models.DO_NOTHING)
    batch_number = models.CharField(max_length=100)
    quantity = models.IntegerField()
    expiration_date = models.DateField()
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    received_at = models.DateTimeField(blank=True, null=True)
    supplier = models.CharField(max_length=255, blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'medication_batches'
        unique_together = (('medication', 'batch_number'),)


class MedicationStockMovements(models.Model):
    id = models.UUIDField(primary_key=True)
    medication = models.ForeignKey('Medications', models.DO_NOTHING)
    batch = models.ForeignKey(MedicationBatches, models.DO_NOTHING, blank=True, null=True)
    movement_type = models.CharField(max_length=50)
    quantity = models.IntegerField()
    reference_type = models.CharField(max_length=100, blank=True, null=True)
    reference_id = models.UUIDField(blank=True, null=True)
    performed_by = models.ForeignKey(Employees, models.DO_NOTHING, db_column='performed_by', blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'medication_stock_movements'


class Medications(models.Model):
    id = models.UUIDField(primary_key=True)
    code = models.CharField(unique=True, max_length=100)
    name = models.CharField(max_length=255)
    generic_name = models.CharField(max_length=255, blank=True, null=True)
    manufacturer = models.CharField(max_length=255, blank=True, null=True)
    category = models.CharField(max_length=100, blank=True, null=True)
    concentration = models.CharField(max_length=100, blank=True, null=True)
    presentation = models.CharField(max_length=100, blank=True, null=True)
    requires_prescription = models.BooleanField(blank=True, null=True)
    controlled_substance = models.BooleanField(blank=True, null=True)
    stock_quantity = models.IntegerField(blank=True, null=True)
    minimum_stock = models.IntegerField(blank=True, null=True)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    sale_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'medications'


class Notifications(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey('Users', models.DO_NOTHING)
    type = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    body = models.TextField(blank=True, null=True)
    reference_id = models.UUIDField(blank=True, null=True)
    reference_type = models.CharField(max_length=100, blank=True, null=True)
    is_read = models.BooleanField(blank=True, null=True)
    read_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'notifications'


class PatientMedicalHistory(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey('Patients', models.DO_NOTHING)
    history_type = models.CharField(max_length=100)
    description = models.TextField()
    date_occurred = models.DateField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'patient_medical_history'


class Patients(models.Model):
    id = models.UUIDField(primary_key=True)
    medical_record_number = models.CharField(unique=True, max_length=100)
    national_id = models.CharField(unique=True, max_length=50, blank=True, null=True)
    first_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True, null=True)
    last_name = models.CharField(max_length=100)
    second_last_name = models.CharField(max_length=100, blank=True, null=True)
    birth_date = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=20, blank=True, null=True)
    blood_type = models.CharField(max_length=10, blank=True, null=True)
    marital_status = models.CharField(max_length=30, blank=True, null=True)
    nationality = models.CharField(max_length=100, blank=True, null=True)
    occupation = models.CharField(max_length=150, blank=True, null=True)
    email = models.CharField(max_length=150, blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    emergency_contact_name = models.CharField(max_length=150, blank=True, null=True)
    emergency_contact_phone = models.CharField(max_length=50, blank=True, null=True)
    emergency_contact_relation = models.CharField(max_length=100, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    province = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    insurance_provider = models.ForeignKey(InsuranceProviders, models.DO_NOTHING, blank=True, null=True)
    insurance_number = models.CharField(max_length=100, blank=True, null=True)
    insurance_expiry_date = models.DateField(blank=True, null=True)
    allergies = models.TextField(blank=True, null=True)
    chronic_conditions = models.TextField(blank=True, null=True)
    profile_photo = models.TextField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'patients'


class Payments(models.Model):
    id = models.UUIDField(primary_key=True)
    invoice = models.ForeignKey(Invoices, models.DO_NOTHING)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=100)
    reference_code = models.CharField(max_length=100, blank=True, null=True)
    paid_at = models.DateTimeField(blank=True, null=True)
    received_by = models.ForeignKey(Employees, models.DO_NOTHING, db_column='received_by', blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'payments'


class Permissions(models.Model):
    id = models.UUIDField(primary_key=True)
    module = models.CharField(max_length=100)
    action = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'permissions'
        unique_together = (('module', 'action'),)


class PrescriptionItems(models.Model):
    id = models.UUIDField(primary_key=True)
    prescription = models.ForeignKey('Prescriptions', models.DO_NOTHING)
    medication = models.ForeignKey(Medications, models.DO_NOTHING)
    dosage = models.CharField(max_length=100, blank=True, null=True)
    frequency = models.CharField(max_length=100, blank=True, null=True)
    duration = models.CharField(max_length=100, blank=True, null=True)
    quantity = models.IntegerField()
    instructions = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'prescription_items'


class Prescriptions(models.Model):
    id = models.UUIDField(primary_key=True)
    medical_record = models.ForeignKey(MedicalRecords, models.DO_NOTHING, blank=True, null=True)
    doctor = models.ForeignKey(Employees, models.DO_NOTHING)
    patient = models.ForeignKey(Patients, models.DO_NOTHING)
    issue_date = models.DateField()
    expiry_date = models.DateField(blank=True, null=True)
    is_dispensed = models.BooleanField(blank=True, null=True)
    dispensed_at = models.DateTimeField(blank=True, null=True)
    dispensed_by = models.ForeignKey(Employees, models.DO_NOTHING, db_column='dispensed_by', related_name='prescriptions_dispensed_by_set', blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'prescriptions'


class RolePermissions(models.Model):
    id = models.UUIDField(primary_key=True)
    role = models.ForeignKey('Roles', models.DO_NOTHING)
    permission = models.ForeignKey(Permissions, models.DO_NOTHING)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'role_permissions'
        unique_together = (('role', 'permission'),)


class Roles(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(unique=True, max_length=100)
    description = models.TextField(blank=True, null=True)
    level = models.IntegerField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'roles'


class Rooms(models.Model):
    id = models.UUIDField(primary_key=True)
    room_number = models.CharField(unique=True, max_length=50)
    floor = models.CharField(max_length=50, blank=True, null=True)
    room_type = models.CharField(max_length=100, blank=True, null=True)
    department = models.ForeignKey(Departments, models.DO_NOTHING, blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    daily_cost = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'rooms'


class Specialties(models.Model):
    id = models.UUIDField(primary_key=True)
    name = models.CharField(unique=True, max_length=150)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'specialties'


class Surgeries(models.Model):
    id = models.UUIDField(primary_key=True)
    patient = models.ForeignKey(Patients, models.DO_NOTHING)
    lead_surgeon = models.ForeignKey(Employees, models.DO_NOTHING)
    room = models.ForeignKey(Rooms, models.DO_NOTHING, blank=True, null=True)
    admission = models.ForeignKey(Admissions, models.DO_NOTHING, blank=True, null=True)
    surgery_type = models.CharField(max_length=255)
    icd_code = models.CharField(max_length=50, blank=True, null=True)
    scheduled_at = models.DateTimeField()
    started_at = models.DateTimeField(blank=True, null=True)
    ended_at = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    anesthesia_type = models.CharField(max_length=100, blank=True, null=True)
    pre_op_notes = models.TextField(blank=True, null=True)
    post_op_notes = models.TextField(blank=True, null=True)
    complications = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'surgeries'


class SurgeryTeam(models.Model):
    id = models.UUIDField(primary_key=True)
    surgery = models.ForeignKey(Surgeries, models.DO_NOTHING)
    employee = models.ForeignKey(Employees, models.DO_NOTHING)
    role = models.CharField(max_length=100)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'surgery_team'
        unique_together = (('surgery', 'employee'),)


class UserSessions(models.Model):
    id = models.UUIDField(primary_key=True)
    user = models.ForeignKey('Users', models.DO_NOTHING)
    token_hash = models.TextField()
    ip_address = models.CharField(max_length=50, blank=True, null=True)
    user_agent = models.TextField(blank=True, null=True)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'user_sessions'


class Users(models.Model):
    id = models.UUIDField(primary_key=True)
    username = models.CharField(unique=True, max_length=100)
    email = models.CharField(unique=True, max_length=150)
    password_hash = models.TextField()
    first_name = models.CharField(max_length=100, blank=True, null=True)
    last_name = models.CharField(max_length=100, blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    profile_photo = models.TextField(blank=True, null=True)
    last_login = models.DateTimeField(blank=True, null=True)
    email_verified = models.BooleanField(blank=True, null=True)
    two_factor_enabled = models.BooleanField(blank=True, null=True)
    two_factor_secret = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    role = models.ForeignKey(Roles, models.DO_NOTHING, blank=True, null=True)
    employee = models.ForeignKey(Employees, models.DO_NOTHING, blank=True, null=True)
    patient = models.ForeignKey(Patients, models.DO_NOTHING, blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'users'


class VitalSigns(models.Model):
    id = models.UUIDField(primary_key=True)
    medical_record = models.ForeignKey(MedicalRecords, models.DO_NOTHING)
    patient = models.ForeignKey(Patients, models.DO_NOTHING)
    blood_pressure = models.CharField(max_length=50, blank=True, null=True)
    heart_rate = models.IntegerField(blank=True, null=True)
    respiratory_rate = models.IntegerField(blank=True, null=True)
    temperature = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    oxygen_saturation = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    weight = models.DecimalField(max_digits=6, decimal_places=2, blank=True, null=True)
    height = models.DecimalField(max_digits=6, decimal_places=2, blank=True, null=True)
    bmi = models.DecimalField(max_digits=6, decimal_places=2, blank=True, null=True)
    pain_scale = models.SmallIntegerField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    recorded_by = models.ForeignKey(Employees, models.DO_NOTHING, db_column='recorded_by', blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'vital_signs'
