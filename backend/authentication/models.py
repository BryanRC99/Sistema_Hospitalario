import uuid
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

# =====================================================================
# 1. MODELOS DE ROLES Y PERMISOS (SISTEMA RBAC)
# =====================================================================

class Roles(models.Model):
    """Catálogo de roles para el control de accesos basado en roles (RBAC)"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(unique=True, max_length=100)
    description = models.TextField(blank=True, null=True)
    level = models.IntegerField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(blank=True, null=True, editable=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        managed = False
        db_table = 'roles'
        verbose_name = 'Rol'
        verbose_name_plural = 'Roles'

    def __str__(self):
        return self.name


class Permissions(models.Model):
    """Catálogo atómico de permisos del sistema por módulo y acción"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    module = models.CharField(max_length=100)
    action = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'permissions'
        unique_together = (('module', 'action'),)
        verbose_name = 'Permiso'
        verbose_name_plural = 'Permisos'

    def __str__(self):
        return f"{self.module}:{self.action}"


class RolePermissions(models.Model):
    """Tabla intermedia para asociar los permisos específicos a cada Rol"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.ForeignKey(Roles, models.DO_NOTHING)
    permission = models.ForeignKey(Permissions, models.DO_NOTHING)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'role_permissions'
        unique_together = (('role', 'permission'),)
        verbose_name = 'Permiso de Rol'
        verbose_name_plural = 'Permisos de Roles'


# =====================================================================
# 2. GESTOR DE USUARIOS PERSONALIZADO (USER MANAGER)
# =====================================================================

class HospitalUserManager(BaseUserManager):
    """Manejador elástico para la creación de usuarios y superusuarios"""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('El usuario debe tener un correo electrónico obligatorio.')
        
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)  # Cifra y mapea automáticamente hacia password_hash
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, *args, **extra_fields):
        """
        Crea un superusuario de forma elástica para evitar incompatibilidades
        con los comandos interactivos nativos de Django.
        """
        # Rescata la contraseña sin importar el flujo de entrada posicional de Django
        if not password:
            password = extra_fields.pop('password', None)
        if not password and args:
            password = args[0]

        if not password:
            raise ValueError('El superusuario debe tener una contraseña obligatoria.')

        # Forzar estados requeridos y remover banderas inexistentes en la base de datos física
        extra_fields.setdefault('is_active', True)
        extra_fields.pop('is_staff', None)
        extra_fields.pop('is_superuser', None)
        extra_fields.pop('username', None)

        return self.create_user(email=email, password=password, **extra_fields)


# =====================================================================
# 3. MODELO DE USUARIO CENTRAL (CUSTOM USER MODEL)
# =====================================================================

class Users(AbstractBaseUser):
    """Modelo de Usuario adaptado de la base de datos física compatible con Django Admin"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    username = models.CharField(unique=True, max_length=100)
    email = models.EmailField(unique=True, max_length=150)
    password_hash = models.CharField(max_length=255, db_column='password_hash')
    first_name = models.CharField(max_length=100, blank=True, null=True)
    last_name = models.CharField(max_length=100, blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    profile_photo = models.TextField(blank=True, null=True)
    last_login = models.DateTimeField(blank=True, null=True)
    email_verified = models.BooleanField(blank=True, null=True)
    two_factor_enabled = models.BooleanField(blank=True, null=True)
    two_factor_secret = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, blank=True, null=True)
    
    # Llaves foráneas a otros módulos del sistema
    role = models.ForeignKey(Roles, models.DO_NOTHING, blank=True, null=True)
    employee = models.ForeignKey('core.Employees', models.DO_NOTHING, blank=True, null=True)
    patient = models.ForeignKey('patients.Patients', models.DO_NOTHING, blank=True, null=True)
    
    # Auditoría
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(blank=True, null=True, editable=False)
    is_active = models.BooleanField(default=True)

    # Configuración de Autenticación Core de Django
    USERNAME_FIELD = 'email'      
    REQUIRED_FIELDS = []          

    objects = HospitalUserManager()

    class Meta:
        managed = False
        db_table = 'users'
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'

    def __str__(self):
        return f"{self.email} ({self.first_name or 'Sin Nombre'})"

    # 🔗 Redirección de contraseña (mecanismo de traducción interna de Django a tu BD)
    @property
    def password(self):
        return self.password_hash

    @password.setter
    def password(self, value):
        self.password_hash = value

    # 💡 Propiedades y métodos virtuales de compatibilidad con Django Admin
    @property
    def is_staff(self):
        """Permite el acceso al panel administrativo a todos los usuarios activos"""
        return self.is_active

    @property
    def is_superuser(self):
        """Otorga superpermisos en la interfaz gráfica del backend"""
        return self.is_active

    def has_perm(self, perm, obj=None):
        return True

    def has_module_perms(self, app_label):
        return True


# =====================================================================
# 4. AUDITORÍA DE SESIONES ACTIVAS
# =====================================================================

class UserSessions(models.Model):
    """Registro histórico y control de tokens de sesiones de usuario"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(Users, models.DO_NOTHING)
    token_hash = models.TextField()
    ip_address = models.CharField(max_length=50, blank=True, null=True)
    user_agent = models.TextField(blank=True, null=True)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'user_sessions'
        verbose_name = 'Sesión de Usuario'
        verbose_name_plural = 'Sesiones de Usuarios'