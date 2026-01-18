# 🥗 AI-Calorie Detector

> A smart nutrition tracking application using Multimodal AI to visually analyze food, estimate portions, and track macronutrients.

![Project Status](https://img.shields.io/badge/Status-MVP%20Complete-success)
![Tech Stack](https://img.shields.io/badge/Stack-Django%20%7C%20React%20%7C%20Gemini%20AI-blue)

## 💡 Overview

This project solves the friction of manual calorie logging. Instead of typing ingredients, users simply snap a photo. The system uses **Google Gemini 1.5 Pro/Flash** to perform computer vision analysis, identifying food items (even complex ones like burgers), visually estimating portion sizes (grams), and calculating Calories, Protein, Carbs, and Fats automatically.

It features a gamified experience with streaks and dynamic goals (Lose vs. Gain weight) to improve user retention.

## 🌟 Key Features

### 🧠 AI & Computer Vision
- **Visual Portion Estimation:** The AI doesn't just identify "Banana"—it distinguishes between a small (100g) and large (150g) banana based on the image.
- **Context-Aware Analysis:** Understands compound meals (e.g., grouping bun, meat, and lettuce into a single "Cheeseburger" entry).
- **Macro Tracking:** Automatically extracts Protein, Carbs, and Fat data.

### 🎮 Gamification Engine
- **Smart Streaks:** Tracks consistency based on hitting specific calorie targets, not just logging in.
- **Dynamic Goals:** Streak logic adapts based on user mode ("Deficit" vs. "Surplus").
- **Badges:** Automated achievement system (e.g., "Protein Powerhouse", "7-Day Streak").

### 💻 Modern UI/UX
- **Glassmorphism Design:** Dark mode UI built with raw CSS and React.
- **Interactive Dashboard:** Real-time progress bars and visual history.

## 🛠️ Technical Architecture

### Backend (Django REST Framework)
- **API Design:** RESTful endpoints for Meals, Profiles, and Auth.
- **Service Layer Pattern:** Business logic (AI, Gamification) is decoupled from Views for better maintainability.
- **Security:** JWT Authentication (SimpleJWT) and Environment Variable management.
- **Resilience:** Implemented Retry Logic and Model Fallback for the AI Service to handle API rate limits.

### Frontend (React + Vite)
- **State Management:** React Hooks (`useState`, `useEffect`) for real-time data fetching.
- **Routing:** Protected Routes via `react-router-dom` to secure user dashboards.
- **Styling:** CSS Modules with a centralized variable system for consistent theming.

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- Node.js & npm
- Google Gemini API Key

### 1. Backend Setup
```bash
cd ai_calorie_backend
# Create virtual env & install dependencies
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure Environment
# Create a .env file and add:
# SECRET_KEY=your_django_secret
# GOOGLE_API_KEY=your_gemini_key

# Run Migrations & Start
python manage.py migrate
python manage.py runserver
