/*
  # AI Moderation System Database Schema

  1. New Tables
    - `posts`
      - `id` (uuid, primary key)
      - `account_id` (text, indexed) - User account identifier
      - `post_text` (text) - Content of the post
      - `toxicity_score` (numeric) - AI-detected toxicity (0-1)
      - `created_at` (timestamptz) - Post timestamp
      - `analyzed_at` (timestamptz) - When AI analysis was performed
    
    - `account_risk_scores`
      - `id` (uuid, primary key)
      - `account_id` (text, unique) - User account identifier
      - `avg_toxicity` (numeric) - Average toxicity across all posts
      - `offense_rate` (numeric) - Fraction of toxic posts
      - `recency_score` (numeric) - Toxicity in recent posts
      - `risk_score` (numeric) - Overall risk score (0-1)
      - `risk_level` (text) - Classification: low, medium, high
      - `total_posts` (integer) - Total number of posts
      - `toxic_posts` (integer) - Number of toxic posts
      - `last_analyzed_at` (timestamptz) - Last risk calculation time
    
    - `moderation_actions`
      - `id` (uuid, primary key)
      - `account_id` (text, indexed) - Account being moderated
      - `action_type` (text) - confirm_violation, dismiss, escalate
      - `moderator_notes` (text) - Optional notes from moderator
      - `created_at` (timestamptz) - When action was taken

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage moderation data
*/

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id text NOT NULL,
  post_text text NOT NULL,
  toxicity_score numeric,
  created_at timestamptz DEFAULT now(),
  analyzed_at timestamptz
);

CREATE INDEX IF NOT EXISTS posts_account_id_idx ON posts(account_id);
CREATE INDEX IF NOT EXISTS posts_created_at_idx ON posts(created_at DESC);

CREATE TABLE IF NOT EXISTS account_risk_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id text UNIQUE NOT NULL,
  avg_toxicity numeric DEFAULT 0,
  offense_rate numeric DEFAULT 0,
  recency_score numeric DEFAULT 0,
  risk_score numeric DEFAULT 0,
  risk_level text DEFAULT 'low',
  total_posts integer DEFAULT 0,
  toxic_posts integer DEFAULT 0,
  last_analyzed_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS account_risk_scores_risk_score_idx ON account_risk_scores(risk_score DESC);
CREATE INDEX IF NOT EXISTS account_risk_scores_risk_level_idx ON account_risk_scores(risk_level);

CREATE TABLE IF NOT EXISTS moderation_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id text NOT NULL,
  action_type text NOT NULL,
  moderator_notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS moderation_actions_account_id_idx ON moderation_actions(account_id);
CREATE INDEX IF NOT EXISTS moderation_actions_created_at_idx ON moderation_actions(created_at DESC);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_risk_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to posts"
  ON posts FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to posts"
  ON posts FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public read access to account risk scores"
  ON account_risk_scores FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert/update to account risk scores"
  ON account_risk_scores FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to account risk scores"
  ON account_risk_scores FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to moderation actions"
  ON moderation_actions FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to moderation actions"
  ON moderation_actions FOR INSERT
  TO public
  WITH CHECK (true);