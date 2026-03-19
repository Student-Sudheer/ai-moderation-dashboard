import { InferenceClient } from '@huggingface/inference';

const hf = new InferenceClient(import.meta.env.VITE_HUGGINGFACE_TOKEN!);

export interface ToxicityResult {
  score: number;
  label: string;
}

const toxicKeywords = [
  'hate', 'kill', 'attack', 'stupid', 'idiot', 'idiots', 'worthless', 'trash', 'garbage',
  'disgusting', 'pathetic', 'loser', 'scum', 'filth', 'hate speech', 'racist', 'sexist',
  'homophobic', 'abuse', 'harass', 'bully', 'die', 'fuck', 'f**k', 'shit', 'crap',
  'damn', 'hell', 'clown', 'sucks', 'corrupt', 'lazy', 'weak', 'dirty', 'rude',
  'annoying', 'evil', 'obese'
];

const intensifiers = ['!!!', '!!', '!', 'damn', 'hell', 'crap'];

export async function analyzeToxicity(text: string): Promise<number> {
  if (!text || text.trim().length === 0) {
    return 0;
  }

  try {
    const result = await hf.textClassification({
      model: 'unitary/toxic-bert',
      inputs: text.substring(0, 512),
    });

    if (Array.isArray(result) && result.length > 0) {
      const toxicLabel = result.find((r: any) =>
        r.label.toLowerCase().includes('toxic') ||
        r.label.toLowerCase().includes('abuse') ||
        r.label.toLowerCase().includes('hate')
      );

      if (toxicLabel) {
        return Math.min(Math.max(toxicLabel.score, 0), 1);
      }

      return Math.min(Math.max(result[0].score, 0), 1);
    }

    return keywordBasedToxicity(text);
  } catch (error) {
    console.warn('Hugging Face API error, falling back to keywords:', error);
    return keywordBasedToxicity(text);
  }
}

function keywordBasedToxicity(text: string): number {
  const lowerText = text.toLowerCase();
  let toxicScore = 0;

  for (const keyword of toxicKeywords) {
    if (lowerText.includes(keyword)) {
      toxicScore += 0.15;
    }
  }

  for (const intensifier of intensifiers) {
    if (lowerText.includes(intensifier)) {
      toxicScore += 0.08;
    }
  }

  const baseScore = Math.min(toxicScore, 0.95);

  if (lowerText.length < 20) {
    return baseScore * 0.8;
  }

  return baseScore;
}

export function highlightToxicWords(text: string): string {
  if (!text) return text;

  let highlightedText = text;

  for (const keyword of toxicKeywords) {
    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'gi');

    highlightedText = highlightedText.replace(
      regex,
      `<span class="bg-red-200 text-red-900 px-1 rounded font-semibold">$&</span>`
    );
  }

  return highlightedText;
}

export async function analyzeBatchPosts(
  posts: Array<{ account_id: string; post_text: string; created_at?: string }>
): Promise<Array<{
  account_id: string;
  post_text: string;
  toxicity_score: number;
  created_at: string;
}>> {
  const results = [];

  for (const post of posts) {
    const toxicityScore = await analyzeToxicity(post.post_text);
    results.push({
      account_id: post.account_id,
      post_text: post.post_text,
      toxicity_score: toxicityScore,
      created_at: post.created_at || new Date().toISOString(),
    });
  }

  return results;
}