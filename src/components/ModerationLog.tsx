import { useEffect, useState } from 'react';
import { supabase, ModerationAction } from '../lib/supabase';
import { format } from 'date-fns';

export default function ModerationLog() {
  const [actions, setActions] = useState<ModerationAction[]>([]);

  useEffect(() => {
    loadActions();
  }, []);

  const loadActions = async () => {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (!error && data) {
      setActions(data);
    }
  };

  const getActionBadge = (actionType: string) => {
    const colors = {
      confirm_violation: 'bg-red-100 text-red-800',
      dismiss: 'bg-green-100 text-green-800',
      escalate: 'bg-orange-100 text-orange-800',
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-semibold rounded-full ${
          colors[actionType as keyof typeof colors] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {actionType.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Moderation Actions</h3>
      {actions.length === 0 ? (
        <p className="text-gray-500 text-sm">No moderation actions recorded yet</p>
      ) : (
        <div className="space-y-3">
          {actions.map((action) => (
            <div key={action.id} className="flex items-start justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{action.account_id}</p>
                {action.moderator_notes && (
                  <p className="text-xs text-gray-600 mt-1">{action.moderator_notes}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {format(new Date(action.created_at), 'MMM d, yyyy HH:mm')}
                </p>
              </div>
              <div className="ml-4">{getActionBadge(action.action_type)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
