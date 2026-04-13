"""
Quick Database Setup for Tasks Table
Run: python setup_tasks_table.py
"""

import json
import sys

print("""
╔════════════════════════════════════════════════════════════════╗
║  Studious Database Fix - Add Tasks Table                      ║
╚════════════════════════════════════════════════════════════════╝

ISSUE: Tasks table is missing from the database.
SOLUTION: Execute SQL in Supabase SQL Editor

STEP-BY-STEP INSTRUCTIONS:
═════════════════════════════════════════════════════════════════

1. Go to Supabase Dashboard:
   https://supabase.com/dashboard/project/aaochbwhqjodrercampo/sql/new

2. Copy and paste this SQL:
   ─────────────────────────────────────────────────────────────
""")

sql = """CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  description text,
  priority text DEFAULT 'medium',
  completed boolean DEFAULT false,
  domain text DEFAULT 'General',
  domain_color text,
  due_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_completed ON tasks(user_id, completed);"""

print(sql)

print("""   ─────────────────────────────────────────────────────────────

3. Click "Run" button (or press Ctrl+Enter)

4. You should see:
   ✓ Create table tasks
   ✓ Create index idx_tasks_user_id
   ✓ Create index idx_tasks_user_completed

5. Then go back to the browser tab at localhost:3000/tasks
   and refresh the page. It should now show:
   - "0 / 0 tasks" with "0%" progress
   - "All clear here" (no tasks yet)
   - The "Add a task..." input field

6. Try adding your first task!

═════════════════════════════════════════════════════════════════

After running the SQL, you can also verify with this test query:
   SELECT * FROM tasks;

Should return an empty list (no error).

═════════════════════════════════════════════════════════════════
""")
