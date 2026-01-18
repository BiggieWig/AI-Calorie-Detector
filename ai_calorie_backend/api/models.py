# FILE: api/models.py
from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver


class Profile(models.Model):
    GOAL_CHOICES = [
        ('LOSE', 'Lose Weight (Deficit)'),
        ('GAIN', 'Gain Weight (Surplus)'),
        ('MAINTAIN', 'Maintain Weight'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    daily_calorie_goal = models.IntegerField(default=2000)
    goal_type = models.CharField(max_length=10, choices=GOAL_CHOICES, default='LOSE')

    current_streak = models.IntegerField(default=0)

    # We now track when they successfully MET the goal, not just logged in
    last_goal_met_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.username}'s Profile"


# ... Keep Achievement, UserAchievement, Meal, and Signals exactly as they were ...
class Achievement(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    icon_name = models.CharField(max_length=50, default="trophy")

    def __str__(self): return self.name


class UserAchievement(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE)
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta: unique_together = ('user', 'achievement')


class Meal(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    image = models.ImageField(upload_to="meals/")
    calories = models.IntegerField()
    detected_foods = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created: Profile.objects.create(user=instance)


@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    instance.profile.save()