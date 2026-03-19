import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Post {
  id: string;
  account_id: string;
  post_text: string;
  toxicity_score: number | null;
  created_at: string;
  analyzed_at: string | null;
}

export interface AccountRiskScore {
  id: string;
  account_id: string;
  avg_toxicity: number;
  offense_rate: number;
  recency_score: number;
  risk_score: number;
  risk_level: 'low' | 'medium' | 'high';
  total_posts: number;
  toxic_posts: number;
  last_analyzed_at: string;
}

export interface ModerationAction {
  id: string;
  account_id: string;
  action_type: 'confirm_violation' | 'dismiss' | 'escalate';
  moderator_notes: string | null;
  created_at: string;
}
