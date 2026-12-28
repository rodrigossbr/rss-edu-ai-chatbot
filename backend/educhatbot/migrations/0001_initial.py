from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Feedback",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("session_id", models.IntegerField(blank=True, db_index=True, null=True)),
                ("user_question", models.TextField()),
                ("bot_answer", models.TextField()),
                ("helpful", models.BooleanField(blank=True, null=True)),
                ("detected_intent", models.CharField(blank=True, max_length=100, null=True)),
                ("consumed", models.BooleanField(default=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
    ]
