import uuid
from django.db import models

class Department(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Puedes dejarlo solo con el ID por ahora, o añadir el campo name
    name = models.CharField(max_length=100)

    class Meta:
        db_table = 'departments'