-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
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

-- Create index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);

-- Create index for user_id + completed lookups
CREATE INDEX IF NOT EXISTS idx_tasks_user_completed ON tasks(user_id, completed);
