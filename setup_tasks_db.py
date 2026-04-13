#!/usr/bin/env python3
"""
Quick setup for tasks table in Supabase
Copy the SQL below and run it in your Supabase dashboard
"""

import webbrowser
import time

# The SQL to create tasks table
SQL = """CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('urgent', 'high', 'medium', 'low')),
    completed BOOLEAN DEFAULT FALSE,
    domain VARCHAR(50) NOT NULL,
    domain_color VARCHAR(20),
    due_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_completed ON tasks(user_id, completed);"""

print("\n" + "="*70)
print("  TASKS TABLE SETUP FOR STUDIOUS")
print("="*70)
print("\n📋 COPY THIS SQL AND RUN IT IN SUPABASE:\n")
print("-" * 70)
print(SQL)
print("-" * 70)

print("\n✅ INSTRUCTIONS:")
print("  1. Go to: https://supabase.com/dashboard")
print("  2. Select project: aaochbwhqjodrercampo")
print("  3. Click 'SQL Editor' on the left sidebar")
print("  4. Click '+ New Query' button")
print("  5. PASTE the SQL above into the editor")
print("  6. Click 'Run' button (or Ctrl+Enter)")
print("  7. You'll see 'Query successful' message")
print("  8. Come back here and refresh your browser (F5)")
print("  9. Tasks page will load with the database table! ✨")

print("\n⏱️  Opening Supabase dashboard in 3 seconds...")
time.sleep(3)

webbrowser.open("https://supabase.com/dashboard/projects/aaochbwhqjodrercampo/sql")

print("\n✓ Supabase dashboard opened!")
print("📌 SQL is copied above in case browser didn't open.\n")
