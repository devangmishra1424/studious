#!/usr/bin/env python3
"""
Create tasks table using Supabase PostgreSQL connection
Run: python auto_create_tasks_table.py SERVICE_ROLE_KEY

Or leave SERVICE_ROLE_KEY empty to get manual instructions
"""

import sys
import os
import json

# Try to get service role key from argument or environment
service_role_key = None

if len(sys.argv) > 1:
    service_role_key = sys.argv[1].strip()
elif 'SUPABASE_SERVICE_ROLE_KEY' in os.environ:
    service_role_key = os.environ['SUPABASE_SERVICE_ROLE_KEY']

if not service_role_key:
    print("""
    No service role key provided.
    
    Usage:
        python auto_create_tasks_table.py "your_service_role_key_here"
    
    How to get your service role key:
        1. Go to: https://supabase.com/dashboard
        2. Select project: aaochbwhqjodrercampo
        3. Click: Settings → API
        4. Find: "service_role" (secret)
        5. Click eye icon to reveal
        6. Copy the entire key
        7. Run this script with the key
    
    Or use the manual setup:
        - See: QUICKSTART.md
        - Or: SETUP_GUIDE.md
    """)
    sys.exit(0)

try:
    from supabase_admin import create_client
    from supabase.lib.client_options import ClientOptions
except:
    try:
        from supabase import create_client
        from supabase.lib.client_options import ClientOptions
    except:
        print("Installing supabase Python client...")
        os.system("pip install supabase-py --quiet")
        from supabase import create_client
        from supabase.lib.client_options import ClientOptions

print("\n⏳ Connecting to Supabase with service role key...")

SUPABASE_URL = "https://aaochbwhqjodrercampo.supabase.co"

try:
    client = create_client(
        SUPABASE_URL,
        service_role_key,
        options=ClientOptions(
            auto_refresh_token=True,
            persist_session=False
        )
    )
    
    print("✅ Connected!")
    print("\n⏳ Creating tasks table...")
    
    # Try to query an RPC function
    result = client.rpc('execute_sql', {
        'sql': open('tasks_table.sql').read()
    }).execute()
    
    print("✅ SUCCESS! Tasks table created!")
    print(f"Result: {result}")
    
except Exception as e:
    error_str = str(e)
    print(f"❌ Error: {error_str}")
    
    if 'execute_sql' in error_str:
        print("""
        The execute_sql RPC function doesn't exist in your database.
        Please use the manual method:
        
        1. Go to: https://supabase.com/dashboard
        2. SQL Editor → + New Query
        3. Copy-paste SQL from: tasks_table.sql
        4. Click Run
        """)
    else:
        print("""
        Error details above. Check your service role key:
        
        For help, see:
        - QUICKSTART.md (fastest)
        - SETUP_GUIDE.md (detailed)
        """)
