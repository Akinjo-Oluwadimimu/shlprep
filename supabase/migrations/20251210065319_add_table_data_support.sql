/*
  # Add Table Data Support to Questions

  1. Changes
    - `questions` table
      - Add `table_data` (jsonb) - Optional structured table data for questions
      - Add `question_type` (text) - Type of question: 'text', 'table'
  
  2. Details
    - `table_data` stores table structure as JSON: { headers: [], rows: [] }
    - `question_type` helps frontend render appropriately
    - Supports both simple text-based and complex table-based scenarios
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'questions' AND column_name = 'table_data'
  ) THEN
    ALTER TABLE questions ADD COLUMN table_data jsonb DEFAULT NULL;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'questions' AND column_name = 'question_type'
  ) THEN
    ALTER TABLE questions ADD COLUMN question_type text DEFAULT 'text' CHECK (question_type IN ('text', 'table'));
  END IF;
END $$;