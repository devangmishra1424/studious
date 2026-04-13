#!/usr/bin/env python3
"""
Script to clear all data from Supabase database
"""

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv("backend/.env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Tables to clear
TABLES = [
    "habit_logs",
    "focus_sessions",
    "transactions",
    "envelopes",
    "calendar_events",
    "diary_entries",
    "habits",
    "goals",
    "tasks",
]

def clear_database():
    try:
        import httpx
        
        print(f"Connecting to Supabase: {SUPABASE_URL}")
        
        rest_url = f"{SUPABASE_URL}/rest/v1"
        headers = {
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {SUPABASE_KEY}",
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
        }
        
        client = httpx.Client()
        
        # Clear each table using raw DELETE request with filter that matches all
        for table in TABLES:
            try:
                print(f"Clearing table: {table}...", end=" ")
                # DELETE all records - use id=not.is.null to match all rows
                url = f"{rest_url}/{table}?id=not.is.null"
                response = client.delete(url, headers=headers)
                
                if response.status_code in [200, 204]:
                    print(f"✓ Done")
                elif response.status_code == 406:
                    # Table doesn't exist
                    print(f"⊘ Skipped (table doesn't exist)")
                else:
                    print(f"⚠ Error ({response.status_code}): {response.text}")
                    
            except Exception as e:
                print(f"⚠ Error: {e}")
        
        client.close()
        print("\n✅ Database cleared successfully!")
        
    except Exception as e:
        print(f"❌ Failed to clear database: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    clear_database()
