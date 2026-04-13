# 🎓 Studious - Tasks Table Setup Guide

The Tasks feature is almost ready! We just need to create one database table. You have two options:

---

## ✨ OPTION 1: Automatic Setup (Recommended)

**Time required:** 2 minutes  
**Requirements:** Your Supabase service role key

### Steps:

1. **Get your Service Role Key:**
   - Go to: https://supabase.com/dashboard
   - Select project: `aaochbwhqjodrercampo`
   - Click: **Settings** → **API** (in left sidebar)
   - Find the section labeled **"service_role" (secret)**
   - Click the eye icon to reveal the key
   - Copy the entire key

2. **Run the setup script:**
   ```bash
   cd c:/Users/DEVANG\ MISHRA/OneDrive/Documents/Studious
   python setup_tasks.py
   ```

3. **When prompted:**
   - Choose option: `1` (Automatic)
   - Paste your service role key when asked
   - Wait for success message ✅

4. **Refresh the app:**
   - Go to: http://localhost:3000/tasks
   - Press F5 to refresh
   - Tasks page will load! 🎉

---

## 🔧 OPTION 2: Manual Setup (Always Works)

**Time required:** 5 minutes  
**Requirements:** Just access to Supabase web dashboard

### Steps:

1. **Go to Supabase SQL Editor:**
   - Open: https://supabase.com/dashboard
   - Select project: `aaochbwhqjodrercampo`
   - Click: **SQL Editor** (in left sidebar)

2. **Create a new query:**
   - Click: **+ New Query** button (top left)
   - A blank SQL editor will appear

3. **Copy the SQL:**
   - Open this file: [`tasks_table.sql`](./tasks_table.sql)
   - Or copy from below:

```sql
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
```

4. **Paste into the SQL Editor:**
   - Click in the editor window
   - Press: **Ctrl+V** (Windows/Linux) or **Cmd+V** (Mac)

5. **Run the query:**
   - Click the **Run** button (or press Ctrl+Enter)
   - You'll see: `Query successful` message
   - ✅ Table created!

6. **Test the app:**
   - Go back to: http://localhost:3000/tasks
   - Press **F5** to refresh
   - Try adding a task! 🎉

---

## 📊 What This Creates

The `tasks` table has these columns:

| Column | Type | Purpose |
|--------|------|---------|
| `id` | BIGINT | Primary key |
| `user_id` | UUID | Links to your account |
| `title` | VARCHAR | Task name |
| `description` | TEXT | Task details |
| `priority` | VARCHAR | urgent/high/medium/low |
| `completed` | BOOLEAN | Done or not? |
| `domain` | VARCHAR | Category (work/life/health/etc) |
| `domain_color` | VARCHAR | Color for badge |
| `due_date` | DATE | When it's due |
| `created_at` | TIMESTAMP | When created |
| `updated_at` | TIMESTAMP | When last changed |

Two indexes are created for fast queries.

---

## ✅ Verification

After setup, you should see:

1. **In Supabase Dashboard:**
   - Under **Database** → **public** → **Tables**
   - You'll see the new `tasks` table listed

2. **In the App:**
   - http://localhost:3000/tasks loads without "Loading..." message
   - "No tasks yet" or "All clear here" message appears
   - You can add new tasks ✨

---

## 🆘 Troubleshooting

**"Still seeing 'Loading tasks...'?"**
- Did you run the SQL? Check Supabase dashboard for the table
- Press F5 to refresh the browser
- Check browser console (F12) for error messages

**"Service role key not working?"**
- Use Option 2 (Manual) instead
- The service role key should be from Settings → API
- Make sure you copied the entire key with no spaces

**"SQL paste didn't work?"**
- Try manually typing it instead of pasting
- Or copy from the file `tasks_table.sql`
- Make sure you're in the Supabase SQL Editor, not another tool

---

## ⏱️ What's Next After Setup?

Once the tasks table is created:

1. ✅ Task CRUD operations work automatically
2. 🎯 Move to next feature: Habits, Focus, Diary, etc.
3. 📊 Build the Dashboard with readiness score
4. 🚀 Deploy to Vercel

---

**Need help?** Check the [README](./README.md) at project root or review [CLAUDE.md](./frontend/CLAUDE.md) for architecture details.

**Enjoy Studious! 🎓**
