#!/usr/bin/env python3
"""
Script to seed test data into Supabase for verifying frontend-backend integration
"""

import os
import httpx
from dotenv import load_dotenv
import time

# Load environment variables
load_dotenv("backend/.env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
BASE_URL = "http://localhost:8000/api"

def seed_data():
    """Add test data via backend API"""
    
    print("🌱 Seeding test data...\n")
    
    # Test health first
    print("Testing backend connection...", end=" ")
    try:
        health = httpx.get(f"{BASE_URL}/health")
        print(f"✓ Backend is responding")
    except Exception as e:
        print(f"⚠ Backend not responding: {e}")
        return
    
    # 3. Create test transactions
    print("Creating transactions...", end=" ")
    transactions = [
        {"merchant": "Starbucks", "amount": 5.50, "category": "Coffee", "trans_date": "2026-04-13"},
        {"merchant": "Amazon", "amount": 45.99, "category": "Books", "trans_date": "2026-04-12"},
        {"merchant": "Grocery Store", "amount": 67.32, "category": "Food", "trans_date": "2026-04-11"},
    ]
    for txn in transactions:
        try:
            httpx.post(f"{BASE_URL}/transactions", json=txn)
        except Exception as e:
            print(f"Error: {e}")
            return
    print(f"✓ Created {len(transactions)} transactions")
    
    # 4. Create envelopes (budget categories)
    print("Creating envelopes...", end=" ")
    envelopes = [
        {"name": "Food & Dining", "emoji": "🍔", "budget_amount": 4000},
        {"name": "Transport", "emoji": "🚗", "budget_amount": 2000},
        {"name": "Learning", "emoji": "📚", "budget_amount": 1500},
    ]
    for env in envelopes:
        try:
            httpx.post(f"{BASE_URL}/envelopes", json=env)
        except Exception as e:
            print(f"Error: {e}")
            return
    print(f"✓ Created {len(envelopes)} envelopes")
    
    # 5. Create tasks
    print("Creating tasks...", end=" ")
    tasks = [
        {"title": "Review API documentation", "priority": "high", "domain": "Dev", "bucket": "today"},
        {"title": "Run 5km", "priority": "medium", "domain": "Health", "bucket": "today"},
        {"title": "Complete chapter 3 of FastAPI book", "priority": "high", "domain": "Learning", "bucket": "today"},
    ]
    for task in tasks:
        try:
            resp = httpx.post(f"{BASE_URL}/tasks", json=task, timeout=5.0)
            if resp.status_code >= 400:
                print(f"\nError creating task: {resp.status_code} - {resp.text}")
                return
        except Exception as e:
            print(f"Error: {e}")
            return
    print(f"✓ Created {len(tasks)} tasks")
    
    # 6. Create a habit
    print("Creating habits...", end=" ")
    habits = [
        {"name": "Morning meditation", "emoji": "🧘", "frequency": "daily", "target": 20, "unit": "min"},
        {"name": "Coding", "emoji": "💻", "frequency": "daily", "target": 2, "unit": "hours"},
    ]
    for habit in habits:
        try:
            httpx.post(f"{BASE_URL}/habits", json=habit)
        except Exception as e:
            print(f"Error: {e}")
            return
    print(f"✓ Created {len(habits)} habits")
    
    # 7. Create a diary entry
    print("Creating diary entry...", end=" ")
    try:
        httpx.post(f"{BASE_URL}/diary", json={
            "content": "Great day! Made progress on FastAPI. Feeling productive and motivated.",
            "mood": "😊",
            "energy": 8,
            "stress": 2,
        })
        print("✓ Created")
    except Exception as e:
        print(f"Error: {e}")
        return
    
    # 8. Create a calendar event
    print("Creating calendar event...", end=" ")
    try:
        httpx.post(f"{BASE_URL}/calendar", json={
            "title": "Deep Work — FastAPI",
            "start_time": "09:00",
            "end_time": "11:30",
            "description": "Focus session on FastAPI development",
            "color": "blue",
        })
        print("✓ Created")
    except Exception as e:
        print(f"Error: {e}")
        return
    
    print("\n✅ All test data seeded successfully!")
    print("\nYou can now:")
    print("1. Open the app in your browser")
    print("2. Check Finance page — should see transactions and envelopes")
    print("3. Check Tasks page — should see the tasks")  
    print("4. Check Calendar, Diary, and Habits pages for their data")

if __name__ == "__main__":
    seed_data()
