from django.contrib import admin
from .models import InsuranceProviders

@admin.register(InsuranceProviders)
class InsuranceProvidersAdmin(admin.ModelAdmin):
    list_display = ('name', 'contact_phone', 'contact_email', 'is_active', 'created_at')
    search_fields = ('name', 'contact_phone', 'contact_email')
    list_filter = ('is_active', 'created_at')
    readonly_fields = ('created_at', 'updated_at', 'deleted_at')
