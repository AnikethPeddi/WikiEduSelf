---
title: WordTalk
emoji: 🧠
colorFrom: blue
colorTo: purple
sdk: streamlit
app_file: main_app.py
pinned: true
license: mit
short_description: Gamified Word Tool.
---

# 🧠 WikiEduSelf

**WikiEduSelf** is a smart study tool that helps users learn effectively by integrating Wikipedia content with gamification, AI-based scoring, and vocabulary assistance.

Built with **Python + Streamlit**, this interactive app allows users to explore concepts, understand word meanings, and improve knowledge through a dynamic, engaging interface.

---

## 🚀 Features

- 🌐 Pulls real-time Wikipedia content
- 🎮 Gamification logic for better learning retention
- 🧪 AI-powered scoring system
- 📊 Leaderboards to track progress
- 🧠 Word explanations and vocabulary support
- 👥 Authentication and user-specific tracking

---

## 📂 Folder Structure

```bash
.
├── app.py                # Main Streamlit app
├── auth.py              # Authentication logic
├── gamification.py      # Core logic for quizzes/games
├── scoring.py           # AI-based score calculation
├── leaderboard.py       # Leaderboard generation
├── words.py             # Word list and definitions
├── word_explanation.py  # Word meaning logic
├── language.py          # Multilingual support logic
├── config.py            # App configuration
├── style.css            # Custom styles for Streamlit
├── user_data.csv        # CSV for tracking user performance
├── requirements.txt     # All dependencies
├── README.md            # This file
