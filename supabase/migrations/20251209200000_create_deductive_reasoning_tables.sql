/*
  # SHL Deductive Reasoning Practice App Database Schema

  1. New Tables
    - `questions`
      - `id` (uuid, primary key)
      - `question_text` (text) - The deductive reasoning scenario
      - `options` (jsonb) - Array of answer options
      - `correct_answer` (integer) - Index of correct answer (0-based)
      - `explanation` (text) - Detailed explanation of the correct answer
      - `difficulty` (text) - 'easy', 'medium', 'hard'
      - `category` (text) - Type of deductive reasoning question
      - `created_at` (timestamptz)
    
    - `user_attempts`
      - `id` (uuid, primary key)
      - `question_id` (uuid, foreign key to questions)
      - `selected_answer` (integer) - User's selected answer index
      - `is_correct` (boolean) - Whether answer was correct
      - `time_taken` (integer) - Time in seconds
      - `difficulty` (text) - Difficulty level of the question
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on both tables
    - Questions are publicly readable (no auth required)
    - User attempts can be created by anyone (practice mode)
    - User attempts are readable by anyone (for stats display)
  
  3. Indexes
    - Index on difficulty for filtering questions
    - Index on created_at for performance tracking
*/

CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text text NOT NULL,
  options jsonb NOT NULL,
  correct_answer integer NOT NULL,
  explanation text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  category text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  selected_answer integer NOT NULL,
  is_correct boolean NOT NULL DEFAULT false,
  time_taken integer NOT NULL DEFAULT 0,
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Questions are viewable by everyone"
  ON questions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert attempts"
  ON user_attempts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Attempts are viewable by everyone"
  ON user_attempts FOR SELECT
  USING (true);

CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_attempts_created_at ON user_attempts(created_at);
CREATE INDEX IF NOT EXISTS idx_attempts_question_id ON user_attempts(question_id);