import uuid
from django.db import models
from django.utils import timezone

class InsuranceProviders(models.Model):
    """Catálogo de Aseguradoras Médicas y Convenios Institucionales"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name="Razón Social")
    contact_phone = models.CharField(max_length=50, blank=True, null=True, verbose_name="Teléfono de Validación")
    contact_email = models.CharField(max_length=150, blank=True, null=True, verbose_name="Correo de Validación")
    address = models.TextField(blank=True, null=True, verbose_name="Dirección Matriz")
    coverage_notes = models.TextField(blank=True, null=True, verbose_name="Notas de Cobertura")
    policy_notes = models.TextField(blank=True, null=True, verbose_name="Políticas de Convenio")
    
    # Auditoría y Estado
    is_active = models.BooleanField(default=True, verbose_name="Convenio Vigente")
    created_at = models.DateTimeField(auto_now_add=True, blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True, blank=True, null=True)
    deleted_at = models.DateTimeField(blank=True, null=True, editable=False)

    class Meta:
        db_table = 'insurance_providers'
        verbose_name = 'Proveedor de Seguro'
        verbose_name_plural = 'Proveedores de Seguros'
        ordering = ['name']

    def __str__(self):
        return self.name