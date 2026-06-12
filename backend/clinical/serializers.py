from rest_framework import serializers
from django.db import transaction
from .models import MedicalRecord, VitalSigns, Diagnoses, Patients, Employees

# ============================================================
# SERIALIZADORES DE APOYO (ANIDADOS)
# ============================================================

class VitalSignsSerializer(serializers.ModelSerializer):
    class Meta:
        model = VitalSigns
        fields = [
            'blood_pressure', 'heart_rate', 'respiratory_rate', 
            'temperature', 'oxygen_saturation', 'weight', 'height', 
            'bmi', 'pain_scale', 'notes'
        ]
        # bmi es calculado nativamente por PostgreSQL, se bloquea la escritura
        read_only_fields = ['bmi']
        extra_kwargs = {
            'bmi': {'required': False, 'allow_null': True}
        }


class DiagnosesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Diagnoses
        fields = ['icd_code', 'diagnosis_name', 'diagnosis_type', 'is_chronic', 'notes']


# ============================================================
# SERIALIZADOR DE LECTURA (Para la Tabla Principal en Next.js)
# ============================================================

class MedicalRecordListSerializer(serializers.ModelSerializer):
    """Traductor optimizado para listados clínicos (Solo lectura, alta performance)"""
    patient_full_name = serializers.SerializerMethodField()
    doctor_full_name = serializers.SerializerMethodField()
    appointment_date = serializers.CharField(source='appointment.appointment_date', read_only=True, default=None)

    class Meta:
        model = MedicalRecord
        fields = [
            'id', 'patient_full_name', 'doctor_full_name', 'appointment_date',
            'status', 'is_confidential', 'created_at'
        ]

    def get_patient_full_name(self, obj):
        if obj.patient:
            return f"{obj.patient.first_name} {obj.patient.last_name}"
        return "Paciente no identificado"

    def get_doctor_full_name(self, obj):
        if obj.doctor:
            return f"{obj.doctor.first_name} {obj.doctor.last_name}"
        return "Médico no asignado"


# ============================================================
# SERIALIZADOR MAESTRO DE ESCRITURA Y DETALLE
# ============================================================

class MedicalRecordCreateSerializer(serializers.ModelSerializer):
    """Serializador transaccional que crea/actualiza la consulta con sus datos anidados"""
    vital_signs = VitalSignsSerializer(required=False)
    diagnoses = DiagnosesSerializer(many=True, required=False)

    # 🛠️ Hacemos que de entrada no sean obligatorios en el JSON si viene una cita
    patient = serializers.PrimaryKeyRelatedField(queryset=Patients.objects.all(), required=False, allow_null=True)
    doctor = serializers.PrimaryKeyRelatedField(queryset=Employees.objects.all(), required=False, allow_null=True)

    class Meta:
        model = MedicalRecord
        fields = [
            'id', 'patient', 'doctor', 'appointment', 'chief_complaint', 
            'current_illness', 'physical_examination', 'diagnosis', 
            'treatment_plan', 'observations', 'follow_up_date', 
            'status', 'is_confidential', 'vital_signs', 'diagnoses'
        ]

    def validate(self, data):
        # 1. Validación de Negocio Estricta
        chief_complaint = data.get('chief_complaint')
        if not chief_complaint or len(chief_complaint.strip()) == 0:
            raise serializers.ValidationError({"chief_complaint": "El motivo de consulta no puede estar vacío."})
        
        # 🛠️ 2. DEDUCCIÓN AUTOMÁTICA DE PACIENTE Y DOCTOR MEDIANTE LA CITA (Atomicidad Blindada)
        appointment = data.get('appointment')
        if appointment:
            if not data.get('patient'):
                data['patient'] = appointment.patient
            if not data.get('doctor'):
                data['doctor'] = appointment.doctor

        # Validación de seguridad por si no hay cita y tampoco mandaron paciente
        if not data.get('patient'):
            raise serializers.ValidationError({"patient": "Este campo es requerido o se necesita una cita válida."})
        if not data.get('doctor'):
            raise serializers.ValidationError({"doctor": "Este campo es requerido o se necesita una cita válida."})

        return data

    def create(self, validated_data):
        # Extraemos los datos estructurados hijos del JSON principal
        vital_signs_data = validated_data.pop('vital_signs', None)
        diagnoses_data = validated_data.pop('diagnoses', [])

        # Activamos el bloque transaccional atómico de la base de datos
        with transaction.atomic():
            # 1. Crear el registro médico base
            medical_record = MedicalRecord.objects.create(**validated_data)

            # 2. Guardar e interconectar signos vitales de triaje
            if vital_signs_data:
                # 🛠️ LIMPIEZA AGRESIVA EN PYTHON: 
                # Nos aseguramos bajo cualquier circunstancia de extirpar el campo 'bmi'
                if 'bmi' in vital_signs_data:
                    del vital_signs_data['bmi']

                # Adicionalmente limpiamos si el frontend mandó un string vacío o nulo
                vital_signs_data.pop('bmi', None)

                # Si tu modelo VitalSigns no tiene un autogenerador en Python para su ID (uuid.uuid4)
                # y Postgres espera que lo mandes o lo cree, nos aseguramos aquí:
                import uuid
                if not vital_signs_data.get('id'):
                    vital_signs_data['id'] = uuid.uuid4()

                VitalSigns.objects.create(
                    medical_record=medical_record,
                    patient=medical_record.patient,
                    recorded_by=medical_record.doctor,  # Mapeado con db_column con éxito
                    **vital_signs_data
                )

            # 3. Insertar la colección de diagnósticos médicos
            for diag in diagnoses_data:
                Diagnoses.objects.create(
                    medical_record=medical_record,
                    **diag
                )
            
            # 4. Modificar de forma automática el estado de la cita médica a COMPLETED
            if medical_record.appointment:
                appointment = medical_record.appointment
                appointment.status = 'COMPLETED'
                appointment.save()

        return medical_record