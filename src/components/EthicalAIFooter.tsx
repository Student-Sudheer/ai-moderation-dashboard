import { Shield, AlertCircle } from 'lucide-react';

export default function EthicalAIFooter() {
  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-t border-blue-200 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <Shield className="text-blue-600" size={32} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
              Responsible AI Moderation
              <AlertCircle className="text-blue-600" size={20} />
            </h3>
            <div className="text-sm text-gray-700 space-y-2">
              <p>
                <strong>Human-in-the-Loop:</strong> This system assists human moderators by identifying accounts
                with patterns of toxic behavior. It does not automatically ban or delete content.
              </p>
              <p>
                <strong>Transparency:</strong> All risk scores show the underlying metrics (average toxicity,
                offense rate, and recency) to help moderators understand why an account was flagged.
              </p>
              <p>
                <strong>Context Matters:</strong> Moderators should review the full context of posts before taking
                action. Automated toxicity detection may have false positives.
              </p>
              <p>
                <strong>Appeals Process:</strong> All moderation decisions should be part of a larger system that
                allows users to appeal and contest actions taken against their accounts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
