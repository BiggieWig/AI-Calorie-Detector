# FILE: api/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Meal, Profile

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    class Meta:
        model = User
        fields = ["username", "password"]
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password']
        )
        return user

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ['daily_calorie_goal', 'goal_type', 'current_streak']
        read_only_fields = ['current_streak']

class MealSerializer(serializers.ModelSerializer):
    class Meta:
        model = Meal
        fields = "__all__"
        read_only_fields = ["user", "created_at", "calories"]