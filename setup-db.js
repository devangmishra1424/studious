#!/usr/bin/env node

/**
 * Database Setup Script for Studious
 * Run with: node setup-db.js
 * 
 * This script needs:
 * - SUPABASE_URL environment variable
 * - SUPABASE_SERVICE_ROLE_KEY environment variable (admin key, not anon key)
 */

const postgres = require('postgres');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://aaochbwhqjodrercampo.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_ROLE_KEY) {
  console.error('❌ ERROR: SUPABASE_SERVICE_ROLE_KEY environment variable not set');
  console.error('');
  console.error('To get your service role key:');
  console.error('1. Go to https://supabase.com/dashboard/project/aaochbwhqjodrercampo/settings/api');
  console.error('2. Copy the "Service Role key" (NOT the anon key)');
  console.error('3. Run: SUPABASE_SERVICE_ROLE_KEY=<key> node setup-db.js');
  process.exit(1);
}

// Extract host from Supabase URL
const url = `postgresql://postgres:postgres@db.aaochbwhqjodrercampo.supabase.co:5432/postgres?sslmode=require`;

(async () => {
  try {
    console.log('🔗 Connecting to Supabase database...');
    const sql = postgres(process.env.DATABASE_URL || url);

    console.log('📋 Creating tasks table...');
    await sql`
      CREATE TABLE IF NOT EXISTS tasks (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL,
        title text NOT NULL,
        description text,
        priority text DEFAULT 'medium',
        completed boolean DEFAULT false,
        domain text DEFAULT 'General',
        domain_color text,
        due_date date,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now(),
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
      );
    `;
    console.log('✅ Tasks table created');

    // Create indexes
    console.log('📇 Creating indexes...');
    await sql`CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_tasks_user_completed ON tasks(user_id, completed)`;
    console.log('✅ Indexes created');

    // Create some test data
    console.log('🌱 Adding sample data...');
    const users = await sql`SELECT id, email FROM auth.users LIMIT 1`;
    if (users.length > 0) {
      const userId = users[0].id;
      const userEmail = users[0].email;
      
      await sql`
        INSERT INTO tasks (user_id, title, priority, domain, completed)
        VALUES 
          (${userId}, 'Welcome to Tasks', 'high', 'Dev', false),
          (${userId}, 'Complete onboarding', 'medium', 'Personal', false),
          (${userId}, 'Review habits tracker', 'medium', 'Learning', false)
        ON CONFLICT DO NOTHING
      `;
      console.log(`✅ Sample tasks added for user ${userEmail}`);
    }

    console.log('');
    console.log('✨ Database setup complete!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Reload your browser at http://localhost:3000/tasks');
    console.log('2. The tasks page should now load data from the database');
    console.log('3. Try adding a new task!');

    await sql.end();
  } catch (error) {
    console.error('❌ Error during setup:');
    console.error(error.message);
    process.exit(1);
  }
})();
