from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PatientsViewSet, InsuranceProviderViewSet

router = DefaultRouter()
router.register(r'patients', PatientsViewSet, basename='patient')
router.register(r'insurances', InsuranceProviderViewSet, basename='insurance')

urlpatterns = [
    path('', include(router.urls)),
]