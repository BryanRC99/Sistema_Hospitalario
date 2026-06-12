from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import Users

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(write_only=True)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        if email and password:
            # Autenticamos usando la función nativa de Django adaptada a tu modelo
            user = authenticate(request=self.context.get('request'), email=email, password=password)
            
            if not user:
                raise serializers.ValidationError(
                    'No se pudo iniciar sesión con las credenciales proporcionadas. Verifica tu correo y contraseña.'
                )
            if not user.is_active:
                raise serializers.ValidationError('Este usuario ha sido deshabilitado.')
        else:
            raise serializers.ValidationError('Debes incluir "email" y "password".')

        # Si todo está correcto, guardamos el usuario en los datos validados
        data['user'] = user
        return data