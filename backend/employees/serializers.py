from rest_framework import serializers
from .models import Specialties, Employees, EmployeeSchedules

# ==========================================
# 1. SERIALIZADORES DE ESPECIALIDADES
# ==========================================
class SpecialtyListSerializer(serializers.ModelSerializer):
    """Traductor optimizado SOLO para listados en tablas de especialidades"""
    class Meta:
        model = Specialties
        fields = ['id', 'name', 'is_active']


class SpecialtyDetailSerializer(serializers.ModelSerializer):
    """Traductor completo para ver, crear y editar Especialidades"""
    class Meta:
        model = Specialties
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at', 'deleted_at']


# ==========================================
# 2. SERIALIZADORES DE HORARIOS (SCHEDULES)
# ==========================================
class EmployeeScheduleSerializer(serializers.ModelSerializer):
    """Traductor para gestionar los horarios individuales de cada empleado"""
    id = serializers.UUIDField(required=False)  # <-- CRUCIAL: Permite recibir el ID al editar para no duplicar turnos
    day_of_week_display = serializers.CharField(source='get_day_of_week_display', read_only=True)
    shift_type_display = serializers.CharField(source='get_shift_type_display', read_only=True)

    class Meta:
        model = EmployeeSchedules
        # Quitamos 'employee' de los fields obligatorios porque se asocia automáticamente al guardar el padre
        fields = ['id', 'shift_type', 'shift_type_display', 'day_of_week', 'day_of_week_display', 'start_time', 'end_time', 'is_active']
        read_only_fields = ['created_at']


# ==========================================
# 3. SERIALIZADORES DE EMPLEADOS
# ==========================================
class EmployeeListSerializer(serializers.ModelSerializer):
    """Traductor optimizado SOLO para listados en tablas (Carga ultra veloz)"""
    specialty_name = serializers.CharField(source='specialty.name', read_only=True)
    employee_type_display = serializers.CharField(source='get_employee_type_display', read_only=True)
    supervisor_name = serializers.SerializerMethodField()

    class Meta:
        model = Employees
        fields = [
            'id', 'employee_code', 'first_name', 'last_name', 
            'employee_type', 'employee_type_display', 'position', 
            'specialty_name', 'supervisor_name', 'email', 'phone', 'status', 'is_active'
        ]

    def get_supervisor_name(self, obj):
        if obj.supervisor:
            return f"{obj.supervisor.last_name}, {obj.supervisor.first_name}"
        return None


class EmployeeDetailSerializer(serializers.ModelSerializer):
    """Traductor completo para ver expedientes, crear y editar TODOS los campos del personal"""
    # 1. Le quitamos el read_only=True para que acepte datos desde React
    schedules = EmployeeScheduleSerializer(many=True, required=False)
    
    # 2. Mapeamos explícitamente specialty_id como una Write-Only key vinculada al modelo Specialties
    specialty_id = serializers.PrimaryKeyRelatedField(
        queryset=Specialties.objects.all(),
        source='specialty', # Hace que impacte directo en la relación 'specialty' de tu modelo Django
        required=False,
        allow_null=True
    )

    class Meta:
        model = Employees
        fields = '__all__'  
        read_only_fields = ['id', 'created_at', 'updated_at', 'deleted_at']

    def create(self, validated_data):
        # Extraemos el bloque de horarios antes de registrar el empleado base
        schedules_data = validated_data.pop('schedules', [])
        
        # Creamos el registro del empleado en la tabla principal
        employee = Employees.objects.create(**validated_data)
        
        # Insertamos de forma masiva los horarios asociados a este nuevo ID
        for schedule_item in schedules_data:
            # Quitamos cualquier ID basura que intente venir en la creación
            schedule_item.pop('id', None) 
            EmployeeSchedules.objects.create(employee=employee, **schedule_item)
            
        return employee

    def update(self, instance, validated_data):
        # 1. Extraemos los horarios enviados desde el modal de React
        schedules_data = validated_data.pop('schedules', None)
        
        # 2. Actualizamos los campos directos del colaborador (Nombres, DNI, etc.)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # 3. Lógica de sincronización atómica para la grilla de horarios
        if schedules_data is not None:
            keep_schedule_ids = []
            
            for schedule_item in schedules_data:
                schedule_id = schedule_item.get('id', None)
                
                if schedule_id:
                    # Si el horario ya tiene ID, se actualiza el renglón existente en la base
                    try:
                        schedule_instance = EmployeeSchedules.objects.get(id=schedule_id, employee=instance)
                        for attr, value in schedule_item.items():
                            setattr(schedule_instance, attr, value)
                        schedule_instance.save()
                        keep_schedule_ids.append(schedule_instance.id)
                    except EmployeeSchedules.DoesNotExist:
                        # Por seguridad, si el ID no corresponde, lo tratamos como nuevo
                        new_sched = EmployeeSchedules.objects.create(employee=instance, **schedule_item)
                        keep_schedule_ids.append(new_sched.id)
                else:
                    # Si el horario es una nueva fila añadida en React, se registra de cero
                    new_sched = EmployeeSchedules.objects.create(employee=instance, **schedule_item)
                    keep_schedule_ids.append(new_sched.id)
            
            # ELIMINACIÓN REACTIVA: Si un horario existía en la BD pero el usuario lo borró 
            # pulsando el basurero en el modal de React, se elimina físicamente de PostgreSQL
            EmployeeSchedules.objects.filter(employee=instance).exclude(id__in=keep_schedule_ids).delete()

        return instance