export interface PostData {
  account_id: string;
  post_text: string;
  toxicity_score: number;
  created_at: string;
}

export interface AccountMetrics {
  account_id: string;
  avg_toxicity: number;
  offense_rate: number;
  recency_score: number;
  risk_score: number;
  risk_level: 'low' | 'medium' | 'high';
  total_posts: number;
  toxic_posts: number;
  posts: PostData[];
}

const TOXICITY_THRESHOLD = 0.6;
const RECENT_POST_COUNT = 3;

export function calculateAccountMetrics(posts: PostData[]): AccountMetrics {
  const accountMap = new Map<string, PostData[]>();

  for (const post of posts) {
    if (!accountMap.has(post.account_id)) {
      accountMap.set(post.account_id, []);
    }
    accountMap.get(post.account_id)!.push(post);
  }

  const metrics: AccountMetrics[] = [];

  for (const [accountId, accountPosts] of accountMap.entries()) {
    const sortedPosts = accountPosts.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const totalPosts = sortedPosts.length;
    const toxicPosts = sortedPosts.filter(p => p.toxicity_score >= TOXICITY_THRESHOLD).length;

    const avgToxicity = sortedPosts.reduce((sum, p) => sum + p.toxicity_score, 0) / totalPosts;

    const offenseRate = toxicPosts / totalPosts;

    const recentPosts = sortedPosts.slice(0, Math.min(RECENT_POST_COUNT, totalPosts));
    const recencyScore = recentPosts.reduce((sum, p) => sum + p.toxicity_score, 0) / recentPosts.length;

    const riskScore = 0.4 * avgToxicity + 0.3 * offenseRate + 0.3 * recencyScore;

    const riskLevel = getRiskLevel(riskScore);

    metrics.push({
      account_id: accountId,
      avg_toxicity: avgToxicity,
      offense_rate: offenseRate,
      recency_score: recencyScore,
      risk_score: riskScore,
      risk_level: riskLevel,
      total_posts: totalPosts,
      toxic_posts: toxicPosts,
      posts: sortedPosts,
    });
  }

  return metrics[0];
}

export function calculateAllAccountMetrics(posts: PostData[]): AccountMetrics[] {
  const accountMap = new Map<string, PostData[]>();

  for (const post of posts) {
    if (!accountMap.has(post.account_id)) {
      accountMap.set(post.account_id, []);
    }
    accountMap.get(post.account_id)!.push(post);
  }

  const metrics: AccountMetrics[] = [];

  for (const [accountId, accountPosts] of accountMap.entries()) {
    const sortedPosts = accountPosts.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const totalPosts = sortedPosts.length;
    const toxicPosts = sortedPosts.filter(p => p.toxicity_score >= TOXICITY_THRESHOLD).length;

    const avgToxicity = sortedPosts.reduce((sum, p) => sum + p.toxicity_score, 0) / totalPosts;

    const offenseRate = toxicPosts / totalPosts;

    const recentPosts = sortedPosts.slice(0, Math.min(RECENT_POST_COUNT, totalPosts));
    const recencyScore = recentPosts.reduce((sum, p) => sum + p.toxicity_score, 0) / recentPosts.length;

    const riskScore = 0.4 * avgToxicity + 0.3 * offenseRate + 0.3 * recencyScore;

    const riskLevel = getRiskLevel(riskScore);

    metrics.push({
      account_id: accountId,
      avg_toxicity: avgToxicity,
      offense_rate: offenseRate,
      recency_score: recencyScore,
      risk_score: riskScore,
      risk_level: riskLevel,
      total_posts: totalPosts,
      toxic_posts: toxicPosts,
      posts: sortedPosts,
    });
  }

  return metrics.sort((a, b) => b.risk_score - a.risk_score);
}

export function getRiskLevel(riskScore: number): 'low' | 'medium' | 'high' {
  if (riskScore >= 0.6) return 'high';
  if (riskScore >= 0.3) return 'medium';
  return 'low';
}

export function getSuggestedAction(riskLevel: 'low' | 'medium' | 'high'): string {
  switch (riskLevel) {
    case 'high':
      return 'Send for human review';
    case 'medium':
      return 'Warn or restrict';
    case 'low':
      return 'Monitor only';
  }
}
