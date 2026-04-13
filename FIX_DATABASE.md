# Fix: Tasks Table Missing from Database

## Problem Identified
The tasks table was never created in the Supabase database. The database_simple.sql file has 15 tables but tasks is missing.

## Solution

### Step 1: Run SQL in Supabase
1. Go to https://supabase.com/dashboard
2. Select your Studious project (aaochbwhqjodrercampo)
3. Click "SQL Editor" 
4. Click "New Query"
5. Copy and paste the contents of `add_tasks_table.sql`
6. Click "Run" button
7. You should see success message

### Step 2: Verify Table Created
Run this query in the SQL editor:
```sql
SELECT * FROM tasks LIMIT 1;
```

Then insert a test task:
```sql
INSERT INTO tasks (user_id, title, priority, domain, completed)
VALUES ('YOUR_USER_ID', 'Test Task', 'high', 'Dev', false);
```

To find your user_id, run:
```sql
SELECT id, email FROM auth.users;
```

### Step 3: Reload Frontend
After the table is created:
1. Close and reopen browser tab at localhost:3000/tasks
2. The page should transition from "Loading tasks..." to showing tasks
3. Try adding a new task using the input field

## Technical Details
- Table: tasks
- Columns: id, user_id, title, description, priority, completed, domain, domain_color, due_date, created_at, updated_at
- Indexes: user_id (for fast lookups), user_id+completed
- Your user email: devangmishra1424@gmail.com (you'll find the UUID in auth.users)
