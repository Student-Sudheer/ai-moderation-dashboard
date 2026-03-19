export const sampleData = `account_id,post_text
user_001,I love this community! Everyone is so supportive and kind.
user_001,Great discussion today. Thanks for sharing your thoughts.
user_001,This is absolutely stupid and worthless trash.
user_001,You people are all idiots and I hate you.
user_001,Kill this idea. It's complete garbage.
user_002,Interesting perspective. I'd like to learn more about this topic.
user_002,Thanks for the helpful information!
user_002,I disagree but I respect your opinion.
user_003,You're all pathetic losers. This place is disgusting filth.
user_003,I hope you all fail miserably. Worthless scum.
user_003,Attack these ideas. They're trash from idiots.
user_003,Hate everything about this stupid community.
user_003,You should be ashamed. Absolute garbage people.
user_004,This is a really thoughtful post.
user_004,I appreciate the time you took to explain this.
user_004,Well said! I couldn't agree more.
user_005,Another stupid post from worthless people.
user_005,This community has some great resources.
user_005,Thanks for being welcoming to newcomers!
user_006,What a pathetic attempt. You're all idiots.
user_006,I hate everything about this discussion.
user_007,Looking forward to more conversations like this.
user_007,Great job moderating this community.
user_008,This is the worst idea I've ever seen. Complete trash.
user_008,You people disgust me with your pathetic opinions.`;

export function parseCsvData(csvText: string): Array<{ account_id: string; post_text: string }> {
  if (!csvText || csvText.trim().length === 0) {
    return [];
  }

  const lines = csvText.trim().split('\n').filter(line => line.trim());

  if (lines.length < 2) {
    return [];
  }

  const data: Array<{ account_id: string; post_text: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const firstComma = line.indexOf(',');

    if (firstComma === -1) continue;

    const accountId = line.substring(0, firstComma).trim();
    const postText = line.substring(firstComma + 1).trim();

    if (accountId && postText && postText.length > 0) {
      data.push({
        account_id: accountId,
        post_text: postText,
      });
    }
  }

  if (data.length === 0) {
    throw new Error('No valid posts found in CSV file. Expected format: account_id,post_text');
  }

  return data;
}

export function generateCsvExport(data: Array<{
  account_id: string;
  avg_toxicity: number;
  offense_rate: number;
  recency_score: number;
  risk_score: number;
  risk_level: string;
  total_posts: number;
  toxic_posts: number;
}>): string {
  const headers = 'Account ID,Avg Toxicity,Offense Rate,Recency Score,Risk Score,Risk Level,Total Posts,Toxic Posts\n';

  const rows = data.map(row =>
    `${row.account_id},${row.avg_toxicity.toFixed(3)},${row.offense_rate.toFixed(3)},${row.recency_score.toFixed(3)},${row.risk_score.toFixed(3)},${row.risk_level},${row.total_posts},${row.toxic_posts}`
  ).join('\n');

  return headers + rows;
}
