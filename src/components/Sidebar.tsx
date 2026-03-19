import { Upload, Filter } from 'lucide-react';

interface SidebarProps {
  onFileUpload: (file: File) => void;
  onUseSampleData: () => void;
  riskFilter: string;
  onRiskFilterChange: (filter: string) => void;
  isAnalyzing: boolean;
}

export default function Sidebar({
  onFileUpload,
  onUseSampleData,
  riskFilter,
  onRiskFilterChange,
  isAnalyzing,
}: SidebarProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <div className="w-80 bg-white shadow-lg p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Moderation Dashboard</h2>
        <p className="text-sm text-gray-600">Detect and manage repeat hate speech accounts</p>
      </div>

      <div className="border-t pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Upload size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Upload Data</h3>
        </div>

        <label className="block">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors cursor-pointer">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              disabled={isAnalyzing}
            />
            <p className="text-sm text-gray-600">
              {isAnalyzing ? 'Processing...' : 'Click to upload CSV'}
            </p>
            <p className="text-xs text-gray-500 mt-1">Format: account_id, post_text</p>
          </div>
        </label>

        <button
          onClick={onUseSampleData}
          disabled={isAnalyzing}
          className="w-full mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
        >
          {isAnalyzing ? 'Analyzing...' : 'Use Sample Data'}
        </button>
      </div>

      <div className="border-t pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filter by Risk</h3>
        </div>

        <div className="space-y-2">
          {['all', 'low', 'medium', 'high'].map((level) => (
            <label key={level} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="risk-filter"
                value={level}
                checked={riskFilter === level}
                onChange={(e) => onRiskFilterChange(e.target.value)}
                className="mr-3"
              />
              <span className="text-gray-700 capitalize">{level === 'all' ? 'All Accounts' : `${level} Risk`}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Risk Score Formula</h3>
        <div className="text-xs text-gray-600 space-y-1">
          <p>Risk = 0.4 × Avg Toxicity</p>
          <p className="ml-8">+ 0.3 × Offense Rate</p>
          <p className="ml-8">+ 0.3 × Recency Score</p>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Risk Thresholds</h3>
        <div className="text-xs text-gray-600 space-y-1">
          <p className="flex justify-between">
            <span>High Risk:</span>
            <span className="font-semibold">≥ 0.60</span>
          </p>
          <p className="flex justify-between">
            <span>Medium Risk:</span>
            <span className="font-semibold">0.30 - 0.59</span>
          </p>
          <p className="flex justify-between">
            <span>Low Risk:</span>
            <span className="font-semibold">&lt; 0.30</span>
          </p>
        </div>
      </div>
    </div>
  );
}
