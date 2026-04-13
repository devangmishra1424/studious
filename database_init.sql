-- STUDIOUS DATABASE INITIALIZATION
-- Run these SQL commands in Supabase SQL Editor
-- Date: April 7, 2026

-- ============================================================
-- READINESS SCORES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS readiness_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  mood_score int CHECK (mood_score BETWEEN 1 AND 5),
  sleep_score int CHECK (sleep_score BETWEEN 1 AND 5),
  focus_completion_rate decimal CHECK (focus_completion_rate BETWEEN 0 AND 100),
  habit_completion_rate decimal CHECK (habit_completion_rate BETWEEN 0 AND 100),
  calculated_score int CHECK (calculated_score BETWEEN 0 AND 100),
  primary_factor text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

CREATE INDEX IF NOT EXISTS idx_readiness_user_date 
  ON readiness_scores(user_id, date DESC);

-- ============================================================
-- DASHBOARD PREFERENCES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS dashboard_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users UNIQUE NOT NULL,
  widgets_order jsonb DEFAULT '["readiness", "brief", "priorities", "streaks", "on_this_day"]',
  hidden_widgets jsonb DEFAULT '[]',
  widget_sizes jsonb DEFAULT '{}',
  morning_brief_time time DEFAULT '08:00:00+05:30',
  evening_reminder_time time DEFAULT '22:00:00+05:30',
  nostalgia_opt_out boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dashboard_prefs_user 
  ON dashboard_preferences(user_id);

-- ============================================================
-- MORNING BRIEFS CACHE TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS morning_briefs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  content jsonb NOT NULL,
  generated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

CREATE INDEX IF NOT EXISTS idx_morning_briefs_user_date 
  ON morning_briefs(user_id, date DESC);

-- ============================================================
-- TASKS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  description text,
  checklist jsonb DEFAULT '[]',
  due_date date,
  due_time time,
  priority int CHECK (priority IN (1, 2, 3)),
  energy_level text CHECK (energy_level IN ('high', 'medium', 'low')),
  goal_id uuid,
  tags text[] DEFAULT '{}',
  recurrence_rule text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived', 'waiting')),
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_status 
  ON tasks(user_id, status);

CREATE INDEX IF NOT EXISTS idx_tasks_due_date 
  ON tasks(user_id, due_date);

-- ============================================================
-- GOALS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  description text,
  category text CHECK (category IN ('academic', 'career', 'health', 'personal', 'financial')),
  target_date date,
  status text DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'abandoned')),
  progress_percent int DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_goals_user_status 
  ON goals(user_id, status);

-- ============================================================
-- KEY RESULTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS key_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid REFERENCES goals NOT NULL,
  description text NOT NULL,
  target_value numeric NOT NULL,
  current_value numeric DEFAULT 0,
  unit text,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- HABITS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  icon text,
  schedule_type text CHECK (schedule_type IN ('daily', 'weekdays', 'weekends', 'custom')),
  schedule_days int[] DEFAULT '{}',
  reminder_time time,
  goal_id uuid REFERENCES goals,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_habits_user 
  ON habits(user_id);

-- ============================================================
-- HABIT COMPLETIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS habit_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id uuid REFERENCES habits NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  completed_date date NOT NULL,
  completed_at timestamptz DEFAULT now(),
  note text,
  UNIQUE(habit_id, completed_date)
);

CREATE INDEX IF NOT EXISTS idx_habit_completions_user_date 
  ON habit_completions(user_id, completed_date DESC);

-- ============================================================
-- FOCUS SESSIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS focus_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  task_id uuid REFERENCES tasks,
  intention text,
  planned_duration int NOT NULL,
  actual_duration int,
  mode text CHECK (mode IN ('pomodoro', 'extended', 'deep_work', 'custom')),
  energy_pre int CHECK (energy_pre BETWEEN 1 AND 10),
  energy_post int CHECK (energy_post BETWEEN 1 AND 10),
  focus_quality text CHECK (focus_quality IN ('excellent', 'good', 'okay', 'poor')),
  interruptions int DEFAULT 0,
  accomplishment_notes text,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_date 
  ON focus_sessions(user_id, started_at DESC);

-- ============================================================
-- FOCUS STREAKS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS focus_streaks (
  user_id uuid PRIMARY KEY REFERENCES auth.users,
  current_streak int DEFAULT 0,
  best_streak int DEFAULT 0,
  last_focus_date date,
  updated_at timestamptz DEFAULT now()
);

-- ============================================================
-- DIARY ENTRIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS diary_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  content text NOT NULL,
  mood text CHECK (mood IN ('very_low', 'low', 'neutral', 'good', 'very_good')),
  energy int CHECK (energy BETWEEN 1 AND 10),
  stress int CHECK (stress BETWEEN 1 AND 10),
  tags text[] DEFAULT '{}',
  media_urls text[] DEFAULT '{}',
  voice_transcript text,
  ai_extracted_goals uuid[] DEFAULT '{}',
  ai_sentiment text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_diary_user_date 
  ON diary_entries(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_diary_mood 
  ON diary_entries(user_id, mood);

-- ============================================================
-- TRANSACTIONS TABLE (FINANCE)
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  amount numeric NOT NULL,
  currency text DEFAULT 'INR',
  merchant text,
  category text,
  payment_method text,
  transaction_date date NOT NULL,
  note text,
  is_manual boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date 
  ON transactions(user_id, transaction_date DESC);

-- ============================================================
-- BUDGETS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  category text NOT NULL,
  monthly_limit numeric NOT NULL,
  alert_threshold int DEFAULT 80,
  UNIQUE(user_id, category)
);

-- ============================================================
-- AI SUGGESTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  suggestion_type text,
  title text NOT NULL,
  description text,
  related_entity_type text,
  related_entity_id uuid,
  confidence_score numeric,
  dismissed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_suggestions_user 
  ON ai_suggestions(user_id, created_at DESC);

-- ============================================================
-- AI EXTRACTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_extractions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  source_type text,
  source_id uuid,
  extracted_type text,
  extracted_value text,
  confidence_score numeric,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- ANALYTICS DAILY SNAPSHOTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS analytics_daily_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  tasks_completed int DEFAULT 0,
  focus_minutes int DEFAULT 0,
  habits_completed int DEFAULT 0,
  avg_mood text,
  UNIQUE(user_id, date)
);

CREATE INDEX IF NOT EXISTS idx_analytics_snapshots_user_date 
  ON analytics_daily_snapshots(user_id, date DESC);

-- ============================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE readiness_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE dashboard_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE morning_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE key_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE focus_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_extractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_daily_snapshots ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES - Users can only access their own data
-- ============================================================

-- Readiness Scores
CREATE POLICY "Users can access own readiness scores"
  ON readiness_scores FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Dashboard Preferences
CREATE POLICY "Users can access own dashboard preferences"
  ON dashboard_preferences FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Morning Briefs
CREATE POLICY "Users can access own morning briefs"
  ON morning_briefs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Tasks
CREATE POLICY "Users can access own tasks"
  ON tasks FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Goals
CREATE POLICY "Users can access own goals"
  ON goals FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Habits
CREATE POLICY "Users can access own habits"
  ON habits FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Habit Completions
CREATE POLICY "Users can access own habit completions"
  ON habit_completions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Focus Sessions
CREATE POLICY "Users can access own focus sessions"
  ON focus_sessions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Focus Streaks
CREATE POLICY "Users can access own focus streaks"
  ON focus_streaks FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Diary Entries
CREATE POLICY "Users can access own diary entries"
  ON diary_entries FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Transactions
CREATE POLICY "Users can access own transactions"
  ON transactions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Budgets
CREATE POLICY "Users can access own budgets"
  ON budgets FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- AI Suggestions
CREATE POLICY "Users can access own AI suggestions"
  ON ai_suggestions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- AI Extractions
CREATE POLICY "Users can access own AI extractions"
  ON ai_extractions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Analytics Daily Snapshots
CREATE POLICY "Users can access own analytics snapshots"
  ON analytics_daily_snapshots FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- DATABASE INITIALIZATION COMPLETE
-- ============================================================
-- Run this entire script in Supabase SQL Editor
-- All tables created with indexes and RLS policies enabled
-- Total: 16 tables, 20+ indexes, RLS on all tables
