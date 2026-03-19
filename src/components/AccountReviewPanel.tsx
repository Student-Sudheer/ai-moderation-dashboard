import { useState } from 'react';
import { AccountMetrics } from '../services/riskScoring';
import { highlightToxicWords } from '../services/toxicityDetection';
import { supabase } from '../lib/supabase';
import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';

interface AccountReviewPanelProps {
  account: AccountMetrics | null;
  onActionComplete: () => void;
}

export default function AccountReviewPanel({ account, onActionComplete }: AccountReviewPanelProps) {
  const [notes, setNotes] = useState('');
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  if (!account) {
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-500 text-center">Select an account to review details</p>
      </div>
    );
  }

  const handleAction = async (actionType: 'confirm_violation' | 'dismiss' | 'escalate') => {
    try {
      const { error } = await supabase.from('moderation_actions').insert({
        account_id: account.account_id,
        action_type: actionType,
        moderator_notes: notes || null,
      });

      if (error) throw error;

      setActionStatus(`Action "${actionType}" recorded successfully`);
      setNotes('');
      setTimeout(() => {
        setActionStatus(null);
        onActionComplete();
      }, 2000);
    } catch (error) {
      console.error('Error recording action:', error);
      setActionStatus('Error recording action');
    }
  };

  const getRiskBadge = () => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
    };

    return (
      <span
        className={`px-3 py-1 text-sm font-semibold rounded-full ${colors[account.risk_level]}`}
      >
        {account.risk_level.toUpperCase()} RISK
      </span>
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Account Review: {account.account_id}</h3>
          {getRiskBadge()}
        </div>
        <div className="text-right text-sm text-gray-600">
          <p>Total Posts: {account.total_posts}</p>
          <p>Toxic Posts: {account.toxic_posts}</p>
          <p className="font-semibold mt-1">Risk Score: {account.risk_score.toFixed(3)}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div>
          <p className="text-xs text-gray-600 mb-1">Average Toxicity</p>
          <p className="text-lg font-semibold text-gray-900">{account.avg_toxicity.toFixed(3)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-600 mb-1">Offense Rate</p>
          <p className="text-lg font-semibold text-gray-900">{(account.offense_rate * 100).toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-600 mb-1">Recency Score</p>
          <p className="text-lg font-semibold text-gray-900">{account.recency_score.toFixed(3)}</p>
        </div>
      </div>

      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-3">Post History</h4>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {account.posts.map((post, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border ${
                post.toxicity_score >= 0.5 ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs text-gray-500">
                  {new Date(post.created_at).toLocaleDateString()}
                </span>
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded ${
                    post.toxicity_score >= 0.7
                      ? 'bg-red-200 text-red-900'
                      : post.toxicity_score >= 0.5
                      ? 'bg-yellow-200 text-yellow-900'
                      : 'bg-green-200 text-green-900'
                  }`}
                >
                  Toxicity: {post.toxicity_score.toFixed(3)}
                </span>
              </div>
              <p
                className="text-gray-700"
                dangerouslySetInnerHTML={{ __html: highlightToxicWords(post.post_text) }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="border-t pt-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-3">Moderator Actions</h4>

        <textarea
          className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
          placeholder="Add notes about this account (optional)..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex gap-3">
          <button
            onClick={() => handleAction('confirm_violation')}
            className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            <AlertCircle size={18} />
            Confirm Violation
          </button>
          <button
            onClick={() => handleAction('dismiss')}
            className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <CheckCircle size={18} />
            Dismiss
          </button>
          <button
            onClick={() => handleAction('escalate')}
            className="flex-1 flex items-center justify-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            <AlertTriangle size={18} />
            Escalate
          </button>
        </div>

        {actionStatus && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 text-sm">
            {actionStatus}
          </div>
        )}
      </div>
    </div>
  );
}
