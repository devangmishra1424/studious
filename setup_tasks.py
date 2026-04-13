#!/usr/bin/env python3
"""
STUDIOUS - SETUP TASKS TABLE

This script will help you set up Supabase for the Tasks feature.
You have two options:

OPTION 1: Automatic (requires service role key)
OPTION 2: Manual (5 minutes, using Supabase dashboard)

Follow the steps below!
"""

import os
import sys
import subprocess

def option1_automatic():
    """Try to set up using service role key"""
    print("\n" + "="*70)
    print("OPTION 1: AUTOMATIC SETUP")
    print("="*70)
    
    service_role_key = input("\nEnter your Supabase SERVICE ROLE KEY (or press Enter to skip): ").strip()
    
    if not service_role_key:
        print("⏭️  Skipping automatic setup. Moving to manual setup...\n")
        return False
    
    print("⏳ Setting up tasks table...")
    
    from supabase import create_client
    from supabase.lib.client_options import ClientOptions
    
    SUPABASE_URL = "https://aaochbwhqjodrercampo.supabase.co"
    supabase = create_client(
        SUPABASE_URL, 
        service_role_key,
        options=ClientOptions(
            auto_refresh_token=True,
            persist_session=True,
            storage=None
        )
    )
    
    sql = """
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
    
    try:
        # Execute SQL using Supabase RPC
        result = supabase.rpc('execute_sql', {'sql': sql}).execute()
        print("✅ SUCCESS! Tasks table created automatically!")
        return True
    except Exception as e:
        print(f"⚠️  Error: {e}")
        print("Moving to manual setup...\n")
        return False

def option2_manual():
    """Manual setup using Supabase dashboard"""
    print("\n" + "="*70)
    print("OPTION 2: MANUAL SETUP (Recommended)")
    print("="*70)
    
    sql_content = """CREATE TABLE IF NOT EXISTS tasks (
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
    
    print("\n✅ STEPS TO CREATE TASKS TABLE:")
    print("\n1️⃣  Go to: https://supabase.com/dashboard")
    print("2️⃣  Login and select project: 'aaochbwhqjodrercampo'")
    print("3️⃣  In left sidebar, click: SQL Editor")
    print("4️⃣  Click: '+ New Query' button (top left)")
    print("5️⃣  COPY the SQL below (Ctrl+C or Cmd+C)")
    print("6️⃣  PASTE into the SQL editor window")
    print("7️⃣  Click: 'Run' button (or press Ctrl+Enter)")
    print("8️⃣  Wait for 'Query successful' message")
    print("9️⃣  Refresh your browser (F5)")
    print("🔟  Tasks page will work! ✨\n")
    
    print("="*70)
    print("SQL TO PASTE INTO SUPABASE:")
    print("="*70)
    print(sql_content)
    print("="*70)
    
    # Save to clipboard
    try:
        import pyperclip
        pyperclip.copy(sql_content)
        print("\n✓ SQL copied to clipboard! (Ctrl+V to paste)")
    except:
        print("\nℹ️  Clipboard copy failed. Just copy-paste manually from above.")
    
    print("\n📌 SQL file also saved at: tasks_table.sql")
    
    return True

def main():
    print("\n" + "="*70)
    print("🎓 STUDIOUS - TASKS TABLE SETUP")
    print("="*70)
    
    print("\nChoose setup method:")
    print("  1 = Automatic (if you have service role key)")
    print("  2 = Manual (use Supabase dashboard)")
    
    choice = input("\nEnter choice (1 or 2): ").strip()
    
    if choice == "1":
        success = option1_automatic()
        if not success:
            option2_manual()
    elif choice == "2":
        option2_manual()
    else:
        print("Invalid choice. Using manual setup...")
        option2_manual()
    
    print("\n" + "="*70)
    print("NEXT STEPS:")
    print("="*70)
    print("1. Set up the tasks table (follow steps above)")
    print("2. Refresh http://localhost:3000/tasks")
    print("3. Tasks page will load! ✨")
    print("4. Try adding a task")
    print("\nNeed help? Check the README.md at project root")
    print("="*70 + "\n")

if __name__ == "__main__":
    main()
