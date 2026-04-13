-- STUDIOUS DATABASE - SIMPLIFIED CREATION (No RLS, No Comments)
-- Just tables and indexes for faster execution

CREATE TABLE readiness_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  mood_score int,
  sleep_score int,
  focus_completion_rate decimal,
  habit_completion_rate decimal,
  calculated_score int,
  primary_factor text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

CREATE TABLE dashboard_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users UNIQUE NOT NULL,
  widgets_order jsonb,
  hidden_widgets jsonb,
  widget_sizes jsonb,
  morning_brief_time time,
  evening_reminder_time time,
  nostalgia_opt_out boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE morning_briefs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  content jsonb NOT NULL,
  generated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

CREATE TABLE goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  description text,
  category text,
  target_date date,
  status text DEFAULT 'active',
  progress_percent int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE key_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid REFERENCES goals NOT NULL,
  description text NOT NULL,
  target_value numeric NOT NULL,
  current_value numeric DEFAULT 0,
  unit text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  icon text,
  schedule_type text,
  schedule_days int[],
  reminder_time time,
  goal_id uuid REFERENCES goals,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE habit_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id uuid REFERENCES habits NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  completed_date date NOT NULL,
  completed_at timestamptz DEFAULT now(),
  note text,
  UNIQUE(habit_id, completed_date)
);

CREATE TABLE focus_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  task_id uuid,
  intention text,
  planned_duration int NOT NULL,
  actual_duration int,
  mode text,
  energy_pre int,
  energy_post int,
  focus_quality text,
  interruptions int DEFAULT 0,
  accomplishment_notes text,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz
);

CREATE TABLE focus_streaks (
  user_id uuid PRIMARY KEY REFERENCES auth.users,
  current_streak int DEFAULT 0,
  best_streak int DEFAULT 0,
  last_focus_date date,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE diary_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  content text NOT NULL,
  mood text,
  energy int,
  stress int,
  tags text[],
  media_urls text[],
  voice_transcript text,
  ai_extracted_goals uuid[],
  ai_sentiment text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE transactions (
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

CREATE TABLE budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  category text NOT NULL,
  monthly_limit numeric NOT NULL,
  alert_threshold int DEFAULT 80,
  UNIQUE(user_id, category)
);

CREATE TABLE ai_suggestions (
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

CREATE TABLE ai_extractions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  source_type text,
  source_id uuid,
  extracted_type text,
  extracted_value text,
  confidence_score numeric,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE analytics_daily_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  tasks_completed int DEFAULT 0,
  focus_minutes int DEFAULT 0,
  habits_completed int DEFAULT 0,
  avg_mood text,
  UNIQUE(user_id, date)
);
