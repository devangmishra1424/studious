-- Drop any existing broken table and recreate fresh
DROP TABLE IF EXISTS tasks CASCADE;

-- Create tasks table for Studious app
-- Run this in Supabase SQL Editor at: https://supabase.com/dashboard/projects/aaochbwhqjodrercampo/sql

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

-- Enable Row Level Security for data privacy
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Users can only access their own tasks
CREATE POLICY tasks_user_isolation ON tasks
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
