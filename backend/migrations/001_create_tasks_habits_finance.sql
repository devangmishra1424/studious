-- Studious Phase 1 Database Schema
-- Tasks, Habits, Finance (Envelopes & Transactions)
-- 2024-04-09

-- ============================================
-- TASKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  title TEXT NOT NULL CHECK (LENGTH(title) >= 3 AND LENGTH(title) <= 200),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('urgent', 'high', 'medium', 'low')),
  domain TEXT CHECK (domain IN ('Dev', 'Finance', 'Work', 'College', 'Career', 'Personal', 'Learning') OR domain IS NULL),
  
  due_date DATE,
  due_time TEXT, -- HH:MM format
  
  energy TEXT CHECK (energy IN ('high', 'medium', 'low') OR energy IS NULL),
  description TEXT,
  
  completed BOOLEAN DEFAULT FALSE,
  
  -- Calculated: todo, upcoming, anytime, someday
  bucket TEXT GENERATED ALWAYS AS (
    CASE 
      WHEN due_date IS NULL THEN 'anytime'
      WHEN due_date = CURRENT_DATE THEN 'today'
      WHEN due_date > CURRENT_DATE AND due_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'upcoming'
      WHEN due_date > CURRENT_DATE THEN 'anytime'
      ELSE 'someday'
    END
  ) STORED,
  
  goal_ids UUID[],
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP,
  
  CHECK (due_time IS NULL OR due_date IS NOT NULL)
);

CREATE INDEX idx_tasks_user_deleted ON tasks(user_id, deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_user_date ON tasks(user_id, due_date);
CREATE INDEX idx_tasks_completed ON tasks(user_id, completed) WHERE deleted_at IS NULL;

-- Enable RLS on tasks
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY tasks_user_isolation ON tasks 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- HABITS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL CHECK (LENGTH(name) >= 2 AND LENGTH(name) <= 100),
  emoji TEXT,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', '3xweek', 'weekly')),
  
  target NUMERIC NOT NULL CHECK (target > 0),
  unit TEXT NOT NULL,
  color TEXT,
  
  streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

CREATE INDEX idx_habits_user_deleted ON habits(user_id, deleted_at) WHERE deleted_at IS NULL;

ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
CREATE POLICY habits_user_isolation ON habits 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- HABIT LOGS TABLE (Daily tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS habit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  log_date DATE NOT NULL,
  value NUMERIC,
  completed BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(habit_id, log_date)
);

CREATE INDEX idx_habit_logs_user_date ON habit_logs(user_id, log_date);
CREATE INDEX idx_habit_logs_habit ON habit_logs(habit_id);

ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY habit_logs_user_isolation ON habit_logs 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- ENVELOPES TABLE (Budget containers)
-- ============================================
CREATE TABLE IF NOT EXISTS envelopes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  emoji TEXT,
  budget_amount DECIMAL(10, 2),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

CREATE INDEX idx_envelopes_user_deleted ON envelopes(user_id, deleted_at) WHERE deleted_at IS NULL;

ALTER TABLE envelopes ENABLE ROW LEVEL SECURITY;
CREATE POLICY envelopes_user_isolation ON envelopes 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- TRANSACTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  envelope_id UUID REFERENCES envelopes(id) ON DELETE SET NULL,
  
  merchant TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  category TEXT,
  
  trans_date DATE NOT NULL,
  note TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

CREATE INDEX idx_transactions_user_date ON transactions(user_id, trans_date);
CREATE INDEX idx_transactions_envelope ON transactions(envelope_id);
CREATE INDEX idx_transactions_user_deleted ON transactions(user_id, deleted_at) WHERE deleted_at IS NULL;

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY transactions_user_isolation ON transactions 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- HELPER FUNCTION: Calculate spent per envelope
-- ============================================
CREATE OR REPLACE FUNCTION get_envelope_spent(envelope_uuid UUID, current_month TIMESTAMPTZ DEFAULT NOW())
RETURNS DECIMAL AS $$
  SELECT COALESCE(SUM(amount), 0)
  FROM transactions
  WHERE envelope_id = envelope_uuid
    AND DATE_TRUNC('month', trans_date) = DATE_TRUNC('month', current_month)
    AND deleted_at IS NULL;
$$ LANGUAGE SQL STABLE;

-- ============================================
-- TRIGGER: Update task.updated_at on changes
-- ============================================
CREATE OR REPLACE FUNCTION update_tasks_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_update_timestamp
BEFORE UPDATE ON tasks FOR EACH ROW
EXECUTE FUNCTION update_tasks_timestamp();

-- ============================================
-- TRIGGER: Update habits.updated_at on changes
-- ============================================
CREATE OR REPLACE FUNCTION update_habits_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER habits_update_timestamp
BEFORE UPDATE ON habits FOR EACH ROW
EXECUTE FUNCTION update_habits_timestamp();

-- ============================================
-- TRIGGER: Update habit_logs.updated_at on changes
-- ============================================
CREATE OR REPLACE FUNCTION update_habit_logs_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER habit_logs_update_timestamp
BEFORE UPDATE ON habit_logs FOR EACH ROW
EXECUTE FUNCTION update_habit_logs_timestamp();

-- ============================================
-- TRIGGER: Update transactions.updated_at on changes
-- ============================================
CREATE OR REPLACE FUNCTION update_transactions_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER transactions_update_timestamp
BEFORE UPDATE ON transactions FOR EACH ROW
EXECUTE FUNCTION update_transactions_timestamp();

-- ============================================
-- COMMENTS
-- ============================================
COMMENT ON TABLE tasks IS 'User tasks with priority, domain, and due dates';
COMMENT ON TABLE habits IS 'Daily/weekly habits tracked with streaks';
COMMENT ON TABLE habit_logs IS 'Individual daily logs for habit tracking';
COMMENT ON TABLE envelopes IS 'Budget envelopes/categories for financial tracking';
COMMENT ON TABLE transactions IS 'Individual financial transactions within envelopes';
