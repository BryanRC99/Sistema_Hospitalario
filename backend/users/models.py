import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

# Si vas a usar un modelo de usuario personalizado heredando de Django Auth:
class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    class Meta:
        db_table = 'users'