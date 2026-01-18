# FILE: api/views.py
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils.timezone import now
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from .models import Meal, UserAchievement
from .serializers import MealSerializer, UserSerializer, ProfileSerializer

# Services
from .services.gemini_service import analyze_meal
from .services.gamification_service import update_gamification


# --- AUTH ---
@api_view(["POST"])
@permission_classes([AllowAny])
def register_user(request):
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "User created successfully"}, status=201)
    return Response(serializer.errors, status=400)


# --- PROFILE & SETTINGS ---
@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_profile(request):
    """
    Update goal type (LOSE/GAIN) and calorie target.
    """
    user = request.user
    serializer = ProfileSerializer(user.profile, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        # Recalculate streak immediately based on new settings
        game_stats = update_gamification(user)
        return Response({
            "profile": serializer.data,
            "gamification": game_stats
        })
    return Response(serializer.errors, status=400)


# --- MEALS ---
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def meal_history(request):
    meals = Meal.objects.filter(user=request.user).order_by("-created_at")
    serializer = MealSerializer(meals, many=True)
    return Response(serializer.data)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_meal(request, meal_id):
    """
    Deletes a meal and recalculates gamification
    (e.g., if you delete a big meal, you might get your streak back in 'LOSE' mode)
    """
    meal = get_object_or_404(Meal, id=meal_id, user=request.user)
    meal.delete()

    # Recalculate stats
    game_stats = update_gamification(request.user)

    return Response({
        "message": "Meal deleted",
        "gamification": game_stats
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def upload_meal(request):
    image = request.FILES.get("image")
    if not image:
        return Response({"error": "No image provided"}, status=400)

    image_bytes = image.read()
    ai_result = analyze_meal(image_bytes)
    total_calories = ai_result.get("total_calories", 0)
    food_items = ai_result.get("food_items", [])

    image.seek(0)
    meal = Meal.objects.create(
        user=request.user,
        image=image,
        calories=total_calories,
        detected_foods=food_items
    )

    game_stats = update_gamification(request.user)

    return Response({
        "id": meal.id,
        "image": meal.image.url,
        "calories": total_calories,
        "foods": food_items,
        "gamification": game_stats
    }, status=201)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    today = now().date()

    meals_today = Meal.objects.filter(user=user, created_at__date=today)
    total_calories = meals_today.aggregate(Sum("calories"))["calories__sum"] or 0

    # We run update_gamification on load to ensure streak status is accurate
    # (e.g. if a day passed)
    game_stats = update_gamification(user)

    badges = UserAchievement.objects.filter(user=user).values_list('achievement__name', flat=True)

    return Response({
        "date": today,
        "meals_today": meals_today.count(),
        "calories_today": total_calories,
        "calorie_goal": user.profile.daily_calorie_goal,
        "goal_type": user.profile.goal_type,
        "streak": user.profile.current_streak,
        "goal_met": game_stats['goal_met'],
        "badges": list(badges)
    })