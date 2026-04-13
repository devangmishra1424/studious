-- Fix RLS policy issue - allow authenticated users to query their own tasks

-- First, disable RLS temporarily
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS tasks_user_isolation ON tasks;

-- Enable RLS again
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create correct RLS policies
-- Allow users to see their own tasks
CREATE POLICY tasks_select ON tasks
  FOR SELECT
  USING (auth.uid() = user_id);

-- Allow users to insert their own tasks
CREATE POLICY tasks_insert ON tasks
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own tasks
CREATE POLICY tasks_update ON tasks
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own tasks
CREATE POLICY tasks_delete ON tasks
  FOR DELETE
  USING (auth.uid() = user_id);
