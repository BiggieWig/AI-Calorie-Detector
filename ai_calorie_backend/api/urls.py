# FILE: api/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import upload_meal, meal_history, register_user, dashboard_stats, update_profile, delete_meal

urlpatterns = [
    path("register/", register_user, name="register"),
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    path("meals/upload/", upload_meal, name="upload_meal"),
    path("meals/", meal_history, name="meal_history"),
    path("meals/<int:meal_id>/", delete_meal, name="delete_meal"),  # NEW

    path("profile/update/", update_profile, name="update_profile"),  # NEW
    path("dashboard/", dashboard_stats),
]