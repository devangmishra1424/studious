# 🚀 Quick Start - Create Tasks Table (2 min)

## ⚠️ Error Fix Required

Previous SQL had an issue. Use this **updated version** that removes the broken table first:

```sql
DROP TABLE IF EXISTS tasks CASCADE;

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

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_user_completed ON tasks(user_id, completed);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY tasks_user_isolation ON tasks
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

---

## Current Status

✅ Dev server running: http://localhost:3000  
✅ Frontend code compiling without errors  
✅ Task page UI loaded and ready  
⏳ Database table: Waiting for SQLto be run  

Once you create the table above, everything will work!

---

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed troubleshooting.
