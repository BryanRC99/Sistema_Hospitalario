from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.split if hasattr(admin.site, 'split') else admin.site.urls),
    path('api/auth/', include('authentication.urls')),
    path('api/', include('patients.urls')),
    path('api/', include('insurance.urls')),
    path('api/', include('employees.urls')),
    path('api/', include('appointments.urls')),
    path('api/clinical/', include('clinical.urls')),
]
