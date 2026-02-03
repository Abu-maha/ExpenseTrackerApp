-- Supabase Schema for Expense Tracker
-- Run these SQL statements in the Supabase SQL Editor to set up the database

-- Drop existing views, table and policies if they exist
DROP VIEW IF EXISTS expense_summary_by_category;
DROP VIEW IF EXISTS monthly_expense_summary;
DROP POLICY IF EXISTS "Users can view own expenses" ON expenses;
DROP POLICY IF EXISTS "Users can insert own expenses" ON expenses;
DROP POLICY IF EXISTS "Users can update own expenses" ON expenses;
DROP POLICY IF EXISTS "Users can delete own expenses" ON expenses;
DROP POLICY IF EXISTS "Users can view categories" ON categories;
DROP POLICY IF EXISTS "Users can insert categories" ON categories;
DROP POLICY IF EXISTS "Users can update categories" ON categories;
DROP POLICY IF EXISTS "Users can delete categories" ON categories;
DROP TABLE IF EXISTS expenses CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

-- Create expenses table with TEXT user_id for development
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);

-- Enable Row Level Security (RLS)
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Simplified RLS policies for development (allow all operations)
CREATE POLICY "Users can view expenses" ON expenses
  FOR SELECT USING (true);

CREATE POLICY "Users can insert expenses" ON expenses
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update expenses" ON expenses
  FOR UPDATE USING (true);

CREATE POLICY "Users can delete expenses" ON expenses
  FOR DELETE USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name VARCHAR(50) NOT NULL,
  icon VARCHAR(10) DEFAULT '📦',
  color VARCHAR(20) DEFAULT '#64748b',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- RLS policies for categories
CREATE POLICY "Users can view categories" ON categories
  FOR SELECT USING (true);

CREATE POLICY "Users can insert categories" ON categories
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update categories" ON categories
  FOR UPDATE USING (true);

CREATE POLICY "Users can delete categories" ON categories
  FOR DELETE USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_categories_updated_at_column()
RETURNS TRIGGER AS $
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION update_categories_updated_at_column();

-- Insert default categories for new users
-- This is handled by the application on first login

-- Optional: Create a view for expense summary by category
CREATE OR REPLACE VIEW expense_summary_by_category AS
SELECT
  user_id,
  category,
  ROUND(SUM(amount)::numeric, 2) as total,
  COUNT(*) as expense_count
FROM expenses
GROUP BY user_id, category
ORDER BY total DESC;

-- Optional: Create a view for monthly expense summary
CREATE OR REPLACE VIEW monthly_expense_summary AS
SELECT
  user_id,
  DATE_TRUNC('month', date) as month,
  ROUND(SUM(amount)::numeric, 2) as total,
  COUNT(*) as expense_count
FROM expenses
GROUP BY user_id, DATE_TRUNC('month', date)
ORDER BY month DESC;

-- Insert some sample data (optional)
INSERT INTO expenses (user_id, amount, description, category, date)
VALUES (
  'user-1',
  25.50,
  'Sample expense',
  'Food',
  CURRENT_DATE
);
