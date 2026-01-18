# FILE: api/services/gamification_service.py
from datetime import timedelta
from django.utils.timezone import now
from django.db.models import Sum
from api.models import Profile, Achievement, UserAchievement, Meal


def update_gamification(user):
    profile = user.profile
    today = now().date()
    yesterday = today - timedelta(days=1)

    # 1. Calc Calories
    today_meals = Meal.objects.filter(user=user, created_at__date=today)
    total_calories = today_meals.aggregate(Sum("calories"))["calories__sum"] or 0

    goal = profile.daily_calorie_goal
    goal_type = profile.goal_type

    # 2. Goal Logic (Lose/Gain)
    goal_met = False
    if goal_type == 'LOSE':
        if total_calories > 0 and total_calories <= (goal + 100):
            goal_met = True
    elif goal_type == 'GAIN':
        if total_calories >= goal:
            goal_met = True
    else:  # Maintain
        if total_calories <= (goal + 100):
            goal_met = True

    # 3. Streak Update
    if goal_met:
        if profile.last_goal_met_date != today:
            if profile.last_goal_met_date == yesterday:
                profile.current_streak += 1
            elif profile.last_goal_met_date == today:
                pass
            else:
                profile.current_streak = 1
            profile.last_goal_met_date = today
    else:
        if profile.last_goal_met_date == today:
            profile.current_streak = max(0, profile.current_streak - 1)
            profile.last_goal_met_date = yesterday

    profile.save()

    # --- 4. NEW BADGE LOGIC ---
    new_badges = []

    def grant_badge(name, desc):
        badge, created = Achievement.objects.get_or_create(name=name, defaults={'description': desc})
        if not UserAchievement.objects.filter(user=user, achievement=badge).exists():
            UserAchievement.objects.create(user=user, achievement=badge)
            new_badges.append(name)

    # Existing Badges
    if Meal.objects.filter(user=user).count() >= 1:
        grant_badge("First Steps", "Logged your first meal")
    if profile.current_streak >= 3:
        grant_badge("Consistency is Key", "Reached a 3-day streak")
    if profile.current_streak >= 7:
        grant_badge("On Fire", "Reached a 7-day streak")

    # --- NEW INSTANT BADGES ---

    # 1. The Heavy Eater (Upload a meal > 1000 kcal)
    # Check the latest meal uploaded
    last_meal = Meal.objects.filter(user=user).last()
    if last_meal and last_meal.calories > 1000:
        grant_badge("Feast Mode", "Logged a meal over 1000 calories")

    # 2. The Healthy Snacker (Upload a meal < 300 kcal)
    if last_meal and last_meal.calories < 300 and last_meal.calories > 0:
        grant_badge("Light & Fresh", "Logged a healthy snack under 300 calories")

    # 3. Goal Crusher (Hit the daily goal)
    if goal_met:
        grant_badge("Goal Crusher", "Successfully hit your daily calorie target")

    # 4. Weekend Warrior (Log a meal on Saturday or Sunday)
    if today.weekday() >= 5:  # 5=Sat, 6=Sun
        grant_badge("Weekend Warrior", "Stayed on track during the weekend")

    return {
        "streak": profile.current_streak,
        "goal_met": goal_met,
        "total_calories": total_calories,
        "new_badges": new_badges
    }