import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

import Sidebar from './components/Sidebar';
import AccountTable from './components/AccountTable';
import RiskChart from './components/RiskChart';
import AccountReviewPanel from './components/AccountReviewPanel';
import EthicalAIFooter from './components/EthicalAIFooter';
import ModerationLog from './components/ModerationLog';
import Login from './components/Login';

import { AccountMetrics, calculateAllAccountMetrics } from './services/riskScoring';
import { analyzeBatchPosts } from './services/toxicityDetection';
import { sampleData, parseCsvData, generateCsvExport } from './utils/sampleData';
import { Download, TrendingUp, LogOut } from 'lucide-react';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [accounts, setAccounts] = useState<AccountMetrics[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<AccountMetrics[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState('all');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);

  // Check login status
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLoginSuccess = () => setIsLoggedIn(true);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setAccounts([]);
    setFilteredAccounts([]);
    setAnalysisComplete(false);
    setSelectedAccountId(null);
  };

  const processData = async (csvText: string) => {
    setIsAnalyzing(true);
    setAnalysisComplete(false);

    try {
      const parsedData = parseCsvData(csvText);

      const postsWithTimestamps = parsedData.map((post, index) => ({
        ...post,
        created_at: new Date(Date.now() - (parsedData.length - index) * 86400000).toISOString(),
      }));

      const analyzedPosts = await analyzeBatchPosts(postsWithTimestamps);

      for (const post of analyzedPosts) {
        await supabase.from('posts').insert({
          account_id: post.account_id,
          post_text: post.post_text,
          toxicity_score: post.toxicity_score,
          created_at: post.created_at,
          analyzed_at: new Date().toISOString(),
        });
      }

      const metrics = calculateAllAccountMetrics(analyzedPosts);

      for (const metric of metrics) {
        await supabase
          .from('account_risk_scores')
          .upsert({
            account_id: metric.account_id,
            avg_toxicity: metric.avg_toxicity,
            offense_rate: metric.offense_rate,
            recency_score: metric.recency_score,
            risk_score: metric.risk_score,
            risk_level: metric.risk_level,
            total_posts: metric.total_posts,
            toxic_posts: metric.toxic_posts,
            last_analyzed_at: new Date().toISOString(),
          }, { onConflict: 'account_id' });
      }

      setAccounts(metrics);
      setFilteredAccounts(metrics);
      setAnalysisComplete(true);
    } catch (error) {
      console.error('Error processing data:', error);
      alert(`Error processing data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      processData(text);
    };
    reader.readAsText(file);
  };

  const handleUseSampleData = () => {
    processData(sampleData);
  };

  const handleRiskFilterChange = (filter: string) => {
    setRiskFilter(filter);
    if (filter === 'all') {
      setFilteredAccounts(accounts);
    } else {
      setFilteredAccounts(accounts.filter((a) => a.risk_level === filter));
    }
  };

  const handleSelectAccount = (accountId: string) => {
    setSelectedAccountId(accountId);
  };

  const handleActionComplete = () => {
    setSelectedAccountId(null);
  };

  const handleDownloadResults = () => {
    const csv = generateCsvExport(accounts);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risk-scores-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const selectedAccount = accounts.find((a) => a.account_id === selectedAccountId) || null;

  const stats = {
    totalAccounts: accounts.length,
    highRiskCount: accounts.filter((a) => a.risk_level === 'high').length,
    avgRiskScore: accounts.length > 0
      ? accounts.reduce((sum, a) => sum + a.risk_score, 0) / accounts.length
      : 0,
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <Sidebar
        onFileUpload={handleFileUpload}
        onUseSampleData={handleUseSampleData}
        riskFilter={riskFilter}
        onRiskFilterChange={handleRiskFilterChange}
        isAnalyzing={isAnalyzing}
      />

      <div className="flex-1 flex flex-col">
        <div className="flex-1 p-8 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">AI Moderation Dashboard</h1>
                <p className="text-gray-600 mt-1">Detect and manage repeated hate speech accounts</p>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <LogOut size={18} />
                  Logout
                </button>

                {analysisComplete && (
                  <button
                    onClick={handleDownloadResults}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Download size={18} />
                    Export Results
                  </button>
                )}
              </div>
            </div>

            {analysisComplete && (
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Accounts</p>
                      <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalAccounts}</p>
                    </div>
                    <TrendingUp className="text-blue-600" size={32} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">High Risk Accounts</p>
                      <p className="text-3xl font-bold text-red-600 mt-1">{stats.highRiskCount}</p>
                    </div>
                    <TrendingUp className="text-red-600" size={32} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Avg Risk Score</p>
                      <p className="text-3xl font-bold text-gray-900 mt-1">{stats.avgRiskScore.toFixed(3)}</p>
                    </div>
                    <TrendingUp className="text-gray-600" size={32} />
                  </div>
                </div>
              </div>
            )}

            {!analysisComplete && (
              <div className="bg-white p-12 rounded-lg shadow text-center">
                <p className="text-gray-600 text-lg">
                  {isAnalyzing ? 'Analyzing posts with AI toxicity detection...' : 'Upload a CSV file or use sample data to begin analysis'}
                </p>
                {isAnalyzing && (
                  <div className="mt-4 flex justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  </div>
                )}
              </div>
            )}

            {analysisComplete && (
              <>
                <div className="grid grid-cols-2 gap-6">
                  <RiskChart accounts={filteredAccounts} />
                  <ModerationLog />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Account Risk Overview {riskFilter !== 'all' && `(${riskFilter} risk)`}
                  </h2>
                  <AccountTable
                    accounts={filteredAccounts}
                    onSelectAccount={handleSelectAccount}
                    selectedAccountId={selectedAccountId}
                  />
                </div>

                {selectedAccount && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Details & Actions</h2>
                    <AccountReviewPanel account={selectedAccount} onActionComplete={handleActionComplete} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <EthicalAIFooter />
      </div>
    </div>
  );
}

export default App;
