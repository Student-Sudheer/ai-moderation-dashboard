import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { AccountMetrics } from '../services/riskScoring';

interface RiskChartProps {
  accounts: AccountMetrics[];
}

export default function RiskChart({ accounts }: RiskChartProps) {
  const riskCounts = {
    low: accounts.filter(a => a.risk_level === 'low').length,
    medium: accounts.filter(a => a.risk_level === 'medium').length,
    high: accounts.filter(a => a.risk_level === 'high').length,
  };

  const data = [
    { name: 'Low Risk', count: riskCounts.low, color: '#10b981' },
    { name: 'Medium Risk', count: riskCounts.medium, color: '#f59e0b' },
    { name: 'High Risk', count: riskCounts.high, color: '#ef4444' },
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="count" name="Number of Accounts">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
