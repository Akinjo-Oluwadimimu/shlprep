/*
  # Fix Questions Insert Policy

  1. Changes
    - Add INSERT policy to allow question uploads
    - Allow anyone to insert questions (public admin feature)
*/

CREATE POLICY "Anyone can insert questions"
  ON questions FOR INSERT
  WITH CHECK (true);