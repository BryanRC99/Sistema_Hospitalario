from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from .serializers import LoginSerializer

class LoginView(APIView):
    permission_classes = [AllowAny] # Cualquier persona puede intentar loguearse

    def post(self, request, *args, **kwargs):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            user = serializer.validated_data['user']
            
            # Aquí extraemos los datos básicos para el Frontend
            # Adapté los nombres de los campos asumiendo que tienes 'first_name', 'last_name' y la relación 'role'
            # Si tus campos en la tabla users se llaman diferente (ej. 'nombre', 'apellido'), cámbialos aquí:
            user_data = {
                'id': str(user.id),
                'email': user.email,
                'first_name': getattr(user, 'first_name', ''),
                'last_name': getattr(user, 'last_name', ''),
                'role': user.role.name if user.role else 'Sin Rol'
            }
            
            # Nota: Más adelante añadiremos aquí la generación del Token JWT dinámico.
            # Por ahora, devolvemos un mensaje de éxito para probar que la API responda.
            return Response({
                'message': 'Inicio de sesión exitoso',
                'user': user_data,
                'token': 'mock-jwt-token-provisional' # Temporal para la primera prueba
            }, status=status.HTTP_200_OK)
            
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)