#!/usr/bin/env python3
"""
Script to create the tasks table in Supabase.
Run this script with: python create_tasks_table.py
"""

import os
from supabase import create_client
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join('.', 'backend', '.env'))

SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_KEY = os.getenv('SUPABASE_KEY')

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Error: SUPABASE_URL or SUPABASE_KEY not found in .env")
    print("Please add these to backend/.env and try again.")
    exit(1)

print("Connecting to Supabase...")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# SQL to create tasks table
create_table_sql = """
CREATE TABLE IF NOT EXISTS tasks (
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
CREATE INDEX IF NOT EXISTS idx_tasks_user_completed ON tasks(user_id, completed);
"""

print("\n📋 SQL that will be executed:")
print("-" * 60)
print(create_table_sql)
print("-" * 60)

try:
    print("\n⏳ Executing SQL...")
    
    # Try to execute using RPC or raw SQL
    # Note: This requires service_role key access
    # If using anon key, you'll need to run SQL in Supabase dashboard directly
    
    result = supabase.rpc('execute_sql', {
        'sql': create_table_sql
    }).execute()
    
    print("✅ Tasks table created successfully!")
    print(f"Result: {result}")
    
except Exception as e:
    print(f"\n⚠️  Unable to create table using current credentials.")
    print(f"Error: {str(e)}")
    print("\n" + "=" * 60)
    print("MANUAL SETUP REQUIRED")
    print("=" * 60)
    print("\nPlease follow these steps:")
    print("1. Go to: https://supabase.com/dashboard")
    print("2. Open your project: aaochbwhqjodrercampo")
    print("3. Go to SQL Editor")
    print("4. Click 'New Query'")
    print("5. Copy and paste the SQL above")
    print("6. Click 'Run'")
    print("\nThen the app will work immediately!")
