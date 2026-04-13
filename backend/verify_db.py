import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")
supabase: Client = create_client(url, key)

tables = [
    "tasks", "goals", "habits", "habit_completions", 
    "focus_sessions", "diary_entries", "transactions", 
    "budgets", "readiness_scores"
]

for table in tables:
    try:
        response = supabase.table(table).select("count", count="exact").limit(1).execute()
        print(f"[OK] {table}: {response.count} rows")
    except Exception as e:
        print(f"[ERR] {table}: {e}")
