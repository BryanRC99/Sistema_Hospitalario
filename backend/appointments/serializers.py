import datetime
from rest_framework import serializers
from django.utils import timezone
from .models import Appointment
from patients.models import Patients
from employees.models import Employees, Specialties, EmployeeSchedules

class AppointmentListSerializer(serializers.ModelSerializer):
    """Traductor optimizado para listados (Solo lectura, alta performance)"""
    patient_full_name = serializers.SerializerMethodField()
    doctor_full_name = serializers.SerializerMethodField()
    specialty_name = serializers.CharField(source='specialty.name', read_only=True)
    
    patient_id = serializers.ReadOnlyField(source='patient.id')
    doctor_id = serializers.ReadOnlyField(source='doctor.id')

    class Meta:
        model = Appointment
        fields = [
            'id', 
            'appointment_date', 
            'start_time', 
            'end_time', 
            'status', 
            'patient_id',          
            'doctor_id',           
            'patient_full_name', 
            'doctor_full_name', 
            'specialty_name'
        ]

    def get_patient_full_name(self, obj):
        # Mapea dinámicamente usando la propiedad @property full_name que definiste en Patients
        return obj.patient.full_name if obj.patient else "Paciente no registrado"

    def get_doctor_full_name(self, obj):
        # Mapea usando las columnas first_name y last_name de tu modelo Employees (plural)
        if obj.doctor:
            return f"{obj.doctor.first_name} {obj.doctor.last_name}"
        return "Médico no asignado"

class AppointmentDetailSerializer(serializers.ModelSerializer):
    """Traductor blindado con validaciones de negocio estrictas"""
    
    # Añadimos estos campos de lectura opcionales para que al responder un POST/PUT con éxito, 
    # el modal reciba los nombres de inmediato sin pedir otro GET secundario.
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.first_name', read_only=True)
    specialty_name = serializers.CharField(source='specialty.name', read_only=True)

    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = [
            'id', 'created_at', 'updated_at', 'deleted_at', 
            'created_by', 'checked_in_at', 'completed_at'
        ]

    def validate(self, data):
        """
        Validación cruzada de datos para integridad del sistema y reglas de negocio del hospital.
        """
        # Recuperamos datos en operaciones POST (crear), u obtenemos el valor actual si es un PUT/PATCH (editar)
        doctor = data.get('doctor', self.instance.doctor if self.instance else None)
        appointment_date = data.get('appointment_date', self.instance.appointment_date if self.instance else None)
        start_time = data.get('start_time', self.instance.start_time if self.instance else None)
        end_time = data.get('end_time', self.instance.end_time if self.instance else None)
        specialty = data.get('specialty', self.instance.specialty if self.instance else None)

        # 1. Validación de Rango Horario básico
        if start_time and end_time and start_time >= end_time:
            raise serializers.ValidationError({"end_time": "La hora de fin debe ser posterior a la de inicio."})

        # 2. Validación de Fecha (No permitir citas en el pasado)
        if appointment_date and appointment_date < timezone.now().date():
            raise serializers.ValidationError({"appointment_date": "No se pueden agendar citas en fechas pasadas."})

        # 3. Validación: Consistencia estricta de Especialidad y Médico
        # Valida que el doctor pertenezca a la especialidad seleccionada en el modal
        if doctor and specialty:
            if doctor.specialty != specialty:
                raise serializers.ValidationError({
                    "doctor": f"El médico {doctor.first_name} {doctor.last_name} no pertenece a la especialidad de '{specialty.name}'."
                })

        # 4. VALIDACIONES DE AGENDA LABORAL DEL MÉDICO (Solo si se ingresan fecha, doctor y horas)
        if doctor and appointment_date and start_time and end_time:
            
            # Conversión matemática del día al estándar exacto de tu DB (0=Domingo, 1=Lunes, ..., 6=Sábado)
            python_weekday = appointment_date.weekday() # Lunes=0, ..., Domingo=6
            db_weekday = (python_weekday + 1) % 7       # Ajuste: Domingo=0, Lunes=1, ..., Sábado=6

            # Buscar el horario registrado del empleado en 'employee_schedules'
            schedule = EmployeeSchedules.objects.filter(
                employee=doctor,
                day_of_week=db_weekday,
                is_active=True
            ).first()

            # A) ¿Trabaja el médico ese día de la semana?
            if not schedule:
                dias_dict = {0: 'Domingo', 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado'}
                raise serializers.ValidationError({
                    "appointment_date": f"El médico seleccionado no labora los días {dias_dict[db_weekday]}."
                })

            # B) ¿Las horas solicitadas están dentro de su turno laboral?
            if start_time < schedule.start_time or end_time > schedule.end_time:
                raise serializers.ValidationError({
                    "start_time": f"El horario solicitado está fuera del turno del médico. Su jornada para este día es de {schedule.start_time.strftime('%H:%M')} a {schedule.end_time.strftime('%H:%M')}."
                })

            # 5. PREVENCIÓN DE CRUCES DE HORARIOS (Overlap / Overbooking)
            # Regla: (Nueva_HoraInicio < Cita_Existente_HoraFin) Y (Nueva_HoraFin > Cita_Existente_HoraInicio)
            overlapping_appointments = Appointment.objects.filter(
                doctor=doctor,
                appointment_date=appointment_date,
                is_active=True
            ).exclude(
                id=self.instance.id if self.instance else None  # Excluir la misma cita si estamos editándola
            ).filter(
                start_time__lt=end_time,
                end_time__gt=start_time
            )

            if overlapping_appointments.exists():
                raise serializers.ValidationError({
                    "start_time": "El médico ya cuenta con otra cita programada en ese rango de horario."
                })

        return data

    def validate_status(self, value):
        """Prevenir cambios de estado ilógicos"""
        if self.instance and self.instance.status == 'COMPLETED':
            raise serializers.ValidationError("No se puede modificar una cita que ya ha sido completada.")
        return value