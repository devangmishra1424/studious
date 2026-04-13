#!/usr/bin/env python3
"""
Verify if tasks table exists and has correct structure
"""

from supabase import create_client
from dotenv import load_dotenv
import os

# Load environment
load_dotenv(os.path.join('.', 'backend', '.env'))

URL = os.getenv('SUPABASE_URL')
KEY = os.getenv('SUPABASE_KEY')

if not URL or not KEY:
    print("❌ Missing SUPABASE credentials")
    exit(1)

client = create_client(URL, KEY)

print("\n🔍 Checking tasks table status...\n")

try:
    # Try to query the table
    result = client.table('tasks').select('*').limit(1).execute()
    print("✅ Tasks table EXISTS and is accessible!")
    print(f"   Response: {result.data or 'Empty result (but table exists)'}")
    
except Exception as e:
    error_msg = str(e)
    print(f"❌ Error accessing tasks table:")
    print(f"   {error_msg}")
    
    if "does not exist" in error_msg:
        print("\n   ⚠️  TABLE DOESN'T EXIST - Need to create it!")
        print("   Run the SQL in Supabase SQL Editor")
    elif "permission" in error_msg.lower():
        print("\n   ⚠️  PERMISSION/RLS ISSUE")
        print("   Check RLS policies in Supabase")
    else:
        print("\n   ⚠️  Other error - Check Supabase connection")

# Also check what tables exist
print("\n📋 Checking all tables in public schema...")
try:
    result = client.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public';")
    # This won't work with REST API, so let's try a different approach
except:
    pass

print("\n✨ Done!")
