/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Cpu, 
  ShieldCheck, 
  Users, 
  CreditCard, 
  Settings, 
  BarChart3, 
  Terminal, 
  CheckCircle2, 
  Zap, 
  Activity, 
  DollarSign, 
  RefreshCw, 
  Send, 
  Copy, 
  Check, 
  FileText, 
  Crown, 
  Database,
  AlertCircle,
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  Globe,
  Lock
} from 'lucide-react';

interface PricingTier {
  id: string;
  name: string;
  price: number;
  credits: number;
  features: string[];
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  tier: string;
  creditsRemaining: number;
  status: string;
  joined: string;
}

interface UsageLog {
  id: string;
  user: string;
  model: string;
  task: string;
  tokens: number;
  cost: number;
  timestamp: string;
}

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'playground' | 'tools' | 'billing' | 'admin'>('playground');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // User & Credits State
  const [userTier, setUserTier] = useState<string>('pro');
  const [credits, setCredits] = useState<number>(42100);
  const [currentUserEmail, setCurrentUserEmail] = useState<string>('alex@alyai.com');
  const [isAdmin, setIsAdmin] = useState<boolean>(true);

  // Playground State
  const [prompt, setPrompt] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-4-hydrogen');
  const [systemInst, setSystemInst] = useState<string>('You are ALYA IA, an elite artificial intelligence assistant.');
  const [temperature, setTemperature] = useState<number>(0.7);
  const [output, setOutput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [tokensUsed, setTokensUsed] = useState<number>(0);

  // Expert Tool State
  const [selectedTool, setSelectedTool] = useState<'code' | 'summary' | 'copy' | 'sql'>('code');
  const [toolInput, setToolInput] = useState<string>('');
  const [toolOutput, setToolOutput] = useState<string>('');
  const [toolLoading, setToolLoading] = useState<boolean>(false);

  // Admin Stats & Management State
  const [adminStats, setAdminStats] = useState<{
    totalUsers: number;
    activePaidUsers: number;
    totalTokens: number;
    mrr: number;
    usageLogs: UsageLog[];
    users: UserProfile[];
    settings: any;
  } | null>(null);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);
  const [adminSubTab, setAdminSubTab] = useState<'overview' | 'users' | 'settings' | 'logs'>('overview');

  // Edit settings state
  const [platformNameInput, setPlatformNameInput] = useState<string>('ALYA IA');
  const [defaultModelInput, setDefaultModelInput] = useState<string>('gemini-4-hydrogen');
  const [maintenanceModeInput, setMaintenanceModeInput] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Fetch admin stats when admin tab is selected
  useEffect(() => {
    if (activeTab === 'admin') {
      fetchAdminStats();
    }
  }, [activeTab]);

  const fetchAdminStats = async () => {
    setAdminLoading(true);
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      setAdminStats(data);
      if (data.settings) {
        setPlatformNameInput(data.settings.platformName || 'ALYA IA');
        setDefaultModelInput(data.settings.defaultModel || 'gemini-4-hydrogen');
        setMaintenanceModeInput(data.settings.maintenanceMode || false);
      }
    } catch (e) {
      console.error('Failed to load admin stats', e);
    } finally {
      setAdminLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setOutput('');

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          model: selectedModel,
          systemInstruction: systemInst,
          temperature
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Generation failed');
      }

      setOutput(data.text);
      setTokensUsed(data.tokensUsed || Math.round(data.text.length / 4));
      setCredits(prev => Math.max(0, prev - Math.round(data.text.length / 10)));
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while communicating with Gemini API.');
    } finally {
      setLoading(false);
    }
  };

  const handleToolRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolInput.trim()) return;

    setToolLoading(true);
    setToolOutput('');

    let promptPrefix = '';
    if (selectedTool === 'code') promptPrefix = 'Write robust, clean, production-grade code with TypeScript and React for: ';
    if (selectedTool === 'summary') promptPrefix = 'Provide a structured executive summary with key takeaways and bullet points for: ';
    if (selectedTool === 'copy') promptPrefix = 'Write high-converting, premium commercial marketing copy for: ';
    if (selectedTool === 'sql') promptPrefix = 'Write optimized PostgreSQL query and Drizzle schema for: ';

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptPrefix + toolInput,
          model: selectedModel,
          systemInstruction: 'You are an expert specialist AI assistant in ALYA IA.'
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setToolOutput(data.text);
      setCredits(prev => Math.max(0, prev - 150));
    } catch (err: any) {
      setToolOutput('Error: ' + (err.message || 'Failed to execute tool'));
    } finally {
      setToolLoading(false);
    }
  };

  const handleCopyText = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platformName: platformNameInput,
          defaultModel: defaultModelInput,
          maintenanceMode: maintenanceModeInput
        })
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        fetchAdminStats();
      }
    } catch (e) {
      console.error('Failed to update settings', e);
    }
  };

  const handleUpgradeTier = (tierId: string, creditBonus: number) => {
    setUserTier(tierId);
    setCredits(prev => prev + creditBonus);
  };

  return (
    <div className={`min-h-screen font-sans ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* TOP BAR CONTRACT (Zone 1: Brand, Zone 2: Nav Links, Zone 3: Primary Action) */}
      <header className="sticky top-0 z-50 flex items-center justify-between gap-8 px-8 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {platformNameInput}
            </span>
            <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Paid AI Engine
            </span>
          </div>
        </div>

        {/* Zone 2: 4-5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
          <button 
            onClick={() => setActiveTab('playground')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 ${activeTab === 'playground' ? 'text-indigo-600 dark:text-indigo-400 font-semibold border-b-2 border-indigo-600 dark:border-indigo-400' : 'hover:text-slate-900 dark:hover:text-white'}`}
          >
            AI Playground
          </button>
          <button 
            onClick={() => setActiveTab('tools')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 ${activeTab === 'tools' ? 'text-indigo-600 dark:text-indigo-400 font-semibold border-b-2 border-indigo-600 dark:border-indigo-400' : 'hover:text-slate-900 dark:hover:text-white'}`}
          >
            Expert Tools
          </button>
          <button 
            onClick={() => setActiveTab('billing')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 ${activeTab === 'billing' ? 'text-indigo-600 dark:text-indigo-400 font-semibold border-b-2 border-indigo-600 dark:border-indigo-400' : 'hover:text-slate-900 dark:hover:text-white'}`}
          >
            Subscription Plans
          </button>
          <button 
            onClick={() => setActiveTab('admin')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 flex items-center gap-1.5 ${activeTab === 'admin' ? 'text-indigo-600 dark:text-indigo-400 font-semibold border-b-2 border-indigo-600 dark:border-indigo-400' : 'hover:text-slate-900 dark:hover:text-white'}`}
          >
            <Lock className="w-3.5 h-3.5" />
            Admin Console
          </button>
        </nav>

        {/* Zone 3: Primary action & User Credit status */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-slate-600 dark:text-slate-400">Credits:</span>
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">{credits.toLocaleString()}</span>
          </div>

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300"
            title="Toggle Theme"
          >
            {darkMode ? <Sparkles className="w-4 h-4 text-amber-400" /> : <Activity className="w-4 h-4 text-slate-700" />}
          </button>

          <button 
            onClick={() => setActiveTab('billing')}
            className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors whitespace-nowrap shadow-sm shadow-indigo-600/30 flex items-center gap-2"
          >
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span>{userTier.toUpperCase()} Plan</span>
          </button>
        </div>

      </header>

      {/* Mobile Subheader Navigation */}
      <div className="flex md:hidden items-center justify-around bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-medium">
        <button onClick={() => setActiveTab('playground')} className={activeTab === 'playground' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-400'}>Playground</button>
        <button onClick={() => setActiveTab('tools')} className={activeTab === 'tools' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-400'}>Tools</button>
        <button onClick={() => setActiveTab('billing')} className={activeTab === 'billing' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-400'}>Plans</button>
        <button onClick={() => setActiveTab('admin')} className={activeTab === 'admin' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-400'}>Admin</button>
      </div>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* ================= TAB 1: PLAYGROUND ================= */}
        {activeTab === 'playground' && (
          <div className="space-y-8">
            
            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-slate-900/50 border border-slate-200 dark:border-slate-800 p-8 md:p-10">
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="max-w-2xl relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-medium mb-4">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Powered by Gemini 4 Advanced Models</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3">
                  Enterprise AI Generation Engine
                </h1>
                <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
                  Execute complex reasoning, architectural synthesis, creative content creation, and code generation with ultra-low latency.
                </p>
              </div>
            </div>

            {/* Playground Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Configuration Panel */}
              <div className="space-y-6 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                    Model Parameters
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">v4.2 Pro</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Select Model</label>
                    <select 
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="gemini-4-hydrogen">Gemini 4 Hydrogen (Recommended)</option>
                      <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Fast & Efficient)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">System Instruction</label>
                    <textarea 
                      rows={3}
                      value={systemInst}
                      onChange={(e) => setSystemInst(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      <span>Temperature</span>
                      <span className="font-mono">{temperature}</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.1"
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-2">
                  <div className="flex justify-between">
                    <span>Account Tier:</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400 capitalize">{userTier}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Credit Cost / Query:</span>
                    <span className="font-mono">~10–50 credits</span>
                  </div>
                </div>
              </div>

              {/* Prompt & Output Section */}
              <div className="lg:col-span-2 space-y-6">
                
                <form onSubmit={handleGenerate} className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                      Enter Prompt or Request
                    </label>
                    <textarea 
                      rows={4}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Ask ALYA IA anything (e.g., 'Design a scalable real-time microservices architecture for financial transactions')..."
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-4 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-slate-500">
                      Press <kbd className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 rounded font-mono">Ctrl + Enter</kbd> to submit
                    </div>
                    <button 
                      type="submit"
                      disabled={loading || !prompt.trim()}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-sm rounded-xl transition-all shadow-md shadow-indigo-600/30 flex items-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Generate Output</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Error Banner */}
                {errorMsg && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Generation Error</p>
                      <p className="text-xs mt-0.5">{errorMsg}</p>
                    </div>
                  </div>
                )}

                {/* Result Display */}
                {(output || loading) && (
                  <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        <Terminal className="w-4 h-4 text-indigo-500" />
                        <span>AI Response Output</span>
                      </div>
                      
                      {output && (
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono text-slate-500 tabular-nums">{tokensUsed} tokens</span>
                          <button 
                            onClick={() => handleCopyText(output)}
                            className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline bg-indigo-500/10 px-2.5 py-1 rounded-lg"
                          >
                            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copied ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="min-h-[160px] max-h-[500px] overflow-y-auto text-sm text-slate-800 dark:text-slate-200 font-mono whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                      {loading ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-3">
                          <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                          <p className="text-xs">Synthesizing intelligence with Gemini...</p>
                        </div>
                      ) : (
                        output
                      )}
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* ================= TAB 2: EXPERT TOOLS ================= */}
        {activeTab === 'tools' && (
          <div className="space-y-8">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2">
                Specialized Expert AI Tools
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Pre-configured professional workflows for rapid software engineering, executive reporting, and marketing optimization.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button 
                onClick={() => setSelectedTool('code')}
                className={`p-5 rounded-2xl border text-left transition-all ${selectedTool === 'code' ? 'bg-indigo-600/10 border-indigo-600 text-indigo-900 dark:text-indigo-200 shadow-sm' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'}`}
              >
                <Terminal className="w-6 h-6 text-indigo-500 mb-3" />
                <h4 className="font-bold text-sm">Code Architect</h4>
                <p className="text-xs text-slate-500 mt-1">Generate React & TypeScript modules</p>
              </button>

              <button 
                onClick={() => setSelectedTool('summary')}
                className={`p-5 rounded-2xl border text-left transition-all ${selectedTool === 'summary' ? 'bg-indigo-600/10 border-indigo-600 text-indigo-900 dark:text-indigo-200 shadow-sm' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'}`}
              >
                <FileText className="w-6 h-6 text-indigo-500 mb-3" />
                <h4 className="font-bold text-sm">Executive Summary</h4>
                <p className="text-xs text-slate-500 mt-1">Distill long reports into insights</p>
              </button>

              <button 
                onClick={() => setSelectedTool('copy')}
                className={`p-5 rounded-2xl border text-left transition-all ${selectedTool === 'copy' ? 'bg-indigo-600/10 border-indigo-600 text-indigo-900 dark:text-indigo-200 shadow-sm' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'}`}
              >
                <Sparkles className="w-6 h-6 text-indigo-500 mb-3" />
                <h4 className="font-bold text-sm">Marketing Copy</h4>
                <p className="text-xs text-slate-500 mt-1">High-converting landing page copy</p>
              </button>

              <button 
                onClick={() => setSelectedTool('sql')}
                className={`p-5 rounded-2xl border text-left transition-all ${selectedTool === 'sql' ? 'bg-indigo-600/10 border-indigo-600 text-indigo-900 dark:text-indigo-200 shadow-sm' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'}`}
              >
                <Database className="w-6 h-6 text-indigo-500 mb-3" />
                <h4 className="font-bold text-sm">SQL & Drizzle</h4>
                <p className="text-xs text-slate-500 mt-1">Database schemas & queries</p>
              </button>
            </div>

            {/* Tool Execution Box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Tool Mode: <span className="text-indigo-600 dark:text-indigo-400 capitalize">{selectedTool} Specialist</span>
                </h3>
              </div>

              <form onSubmit={handleToolRun} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Enter Requirements or Source Text
                  </label>
                  <textarea 
                    rows={4}
                    value={toolInput}
                    onChange={(e) => setToolInput(e.target.value)}
                    placeholder={`Describe what you want the ${selectedTool} specialist to generate...`}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-4 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex justify-end">
                  <button 
                    type="submit"
                    disabled={toolLoading || !toolInput.trim()}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-sm rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    {toolLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>Execute Tool</span>
                  </button>
                </div>
              </form>

              {toolOutput && (
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 uppercase">Specialist Result</span>
                    <button 
                      onClick={() => handleCopyText(toolOutput)}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Result
                    </button>
                  </div>
                  <pre className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap overflow-x-auto max-h-[400px]">
                    {toolOutput}
                  </pre>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ================= TAB 3: SUBSCRIPTION PLANS ================= */}
        {activeTab === 'billing' && (
          <div className="space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Flexible Paid Tiers for ALYA IA
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Unlock high-tier Gemini models, higher token quotas, priority throughput, and dedicated engineering support.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Free Plan */}
              <div className={`rounded-2xl border p-8 bg-white dark:bg-slate-900 flex flex-col justify-between relative ${userTier === 'free' ? 'border-indigo-600 ring-2 ring-indigo-600/20' : 'border-slate-200 dark:border-slate-800'}`}>
                {userTier === 'free' && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold tracking-wider uppercase">
                    Current Plan
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Explorer</h3>
                  <p className="text-xs text-slate-500 mb-6">For casual hobbyists exploring AI generation.</p>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">$0</span>
                    <span className="text-xs text-slate-500">/ month</span>
                  </div>

                  <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300 mb-8">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 5,000 monthly credits</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Standard Gemini Flash model</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Community support access</li>
                  </ul>
                </div>

                <button 
                  onClick={() => handleUpgradeTier('free', 5000)}
                  disabled={userTier === 'free'}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  {userTier === 'free' ? 'Active Plan' : 'Downgrade to Free'}
                </button>
              </div>

              {/* Pro Plan */}
              <div className={`rounded-2xl border p-8 bg-white dark:bg-slate-900 flex flex-col justify-between relative ${userTier === 'pro' ? 'border-indigo-600 ring-2 ring-indigo-600/20' : 'border-indigo-500/50 shadow-lg'}`}>
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-indigo-600 text-white text-[10px] font-bold tracking-wider uppercase">
                  Most Popular
                </span>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Professional</h3>
                  <p className="text-xs text-slate-500 mb-6">For professional developers and content creators.</p>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">$29</span>
                    <span className="text-xs text-slate-500">/ month</span>
                  </div>

                  <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300 mb-8">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 50,000 monthly credits</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Gemini 4 Hydrogen access</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Priority throughput & speed</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Expert AI Tools Suite</li>
                  </ul>
                </div>

                <button 
                  onClick={() => handleUpgradeTier('pro', 50000)}
                  disabled={userTier === 'pro'}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-md shadow-indigo-600/30 disabled:opacity-50"
                >
                  {userTier === 'pro' ? 'Active Plan' : 'Upgrade to Professional'}
                </button>
              </div>

              {/* Enterprise Plan */}
              <div className={`rounded-2xl border p-8 bg-white dark:bg-slate-900 flex flex-col justify-between relative ${userTier === 'enterprise' ? 'border-indigo-600 ring-2 ring-indigo-600/20' : 'border-slate-200 dark:border-slate-800'}`}>
                {userTier === 'enterprise' && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold tracking-wider uppercase">
                    Current Plan
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Enterprise Ultra</h3>
                  <p className="text-xs text-slate-500 mb-6">For high-volume engineering teams & corporations.</p>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">$199</span>
                    <span className="text-xs text-slate-500">/ month</span>
                  </div>

                  <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300 mb-8">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 500,000 monthly credits</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Dedicated capacity & custom tuning</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 24/7 Priority engineering support</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Unlimited team member seats</li>
                  </ul>
                </div>

                <button 
                  onClick={() => handleUpgradeTier('enterprise', 500000)}
                  disabled={userTier === 'enterprise'}
                  className="w-full py-2.5 rounded-xl border border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {userTier === 'enterprise' ? 'Active Plan' : 'Upgrade to Enterprise'}
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ================= TAB 4: ADMIN CONSOLE ================= */}
        {activeTab === 'admin' && (
          <div className="space-y-8">
            
            {/* Admin Header & Sub-nav */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Integrated Administrator Dashboard</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  ALYA IA Administration Panel
                </h1>
              </div>

              {/* Admin Subtabs */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium">
                <button 
                  onClick={() => setAdminSubTab('overview')}
                  className={`px-3.5 py-2 rounded-lg transition-colors ${adminSubTab === 'overview' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  Overview
                </button>
                <button 
                  onClick={() => setAdminSubTab('users')}
                  className={`px-3.5 py-2 rounded-lg transition-colors ${adminSubTab === 'users' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  Users & Billing
                </button>
                <button 
                  onClick={() => setAdminSubTab('settings')}
                  className={`px-3.5 py-2 rounded-lg transition-colors ${adminSubTab === 'settings' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  Platform Config
                </button>
                <button 
                  onClick={() => setAdminSubTab('logs')}
                  className={`px-3.5 py-2 rounded-lg transition-colors ${adminSubTab === 'logs' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  Audit Logs
                </button>
              </div>
            </div>

            {adminLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                <p className="text-xs">Loading admin database metrics...</p>
              </div>
            ) : adminStats ? (
              <>
                {/* SUBTAB 1: OVERVIEW */}
                {adminSubTab === 'overview' && (
                  <div className="space-y-8">
                    
                    {/* KPI Metrics Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider">Total Revenue (MRR)</span>
                          <DollarSign className="w-4 h-4 text-emerald-500" />
                        </div>
                        <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                          ${adminStats.mrr.toLocaleString()}
                        </div>
                        <div className="text-xs text-emerald-500 mt-2 flex items-center gap-1 font-medium">
                          <TrendingUp className="w-3.5 h-3.5" /> +18.4% from last month
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider">Active Subscribers</span>
                          <Users className="w-4 h-4 text-indigo-500" />
                        </div>
                        <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {adminStats.activePaidUsers} <span className="text-xs text-slate-400 font-normal">/ {adminStats.totalUsers}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-2">
                          Paid conversion rate: 75%
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider">Token Consumption</span>
                          <Cpu className="w-4 h-4 text-amber-500" />
                        </div>
                        <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {adminStats.totalTokens.toLocaleString()}
                        </div>
                        <div className="text-xs text-slate-500 mt-2">
                          Gemini 4 Hydrogen Engine
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider">System Status</span>
                          <Activity className="w-4 h-4 text-emerald-500" />
                        </div>
                        <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                          Operational
                        </div>
                        <div className="text-xs text-slate-500 mt-2">
                          Uptime: 99.98% SLA
                        </div>
                      </div>

                    </div>

                    {/* Recent Activity Table Preview */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        Recent AI Generations & Telemetry
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-medium">
                              <th className="py-3 px-4">User</th>
                              <th className="py-3 px-4">Model</th>
                              <th className="py-3 px-4">Task Prompt</th>
                              <th className="py-3 px-4">Tokens</th>
                              <th className="py-3 px-4">Est. Cost</th>
                              <th className="py-3 px-4">Timestamp</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                            {adminStats.usageLogs.slice(0, 5).map(log => (
                              <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                <td className="py-3 px-4 font-sans font-semibold text-slate-900 dark:text-white">{log.user}</td>
                                <td className="py-3 px-4 text-indigo-600 dark:text-indigo-400">{log.model}</td>
                                <td className="py-3 px-4 font-sans text-slate-600 dark:text-slate-300 max-w-xs truncate">{log.task}</td>
                                <td className="py-3 px-4 tabular-nums">{log.tokens.toLocaleString()}</td>
                                <td className="py-3 px-4 tabular-nums text-emerald-600">${log.cost}</td>
                                <td className="py-3 px-4 text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

                {/* SUBTAB 2: USERS */}
                {adminSubTab === 'users' && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        Registered User Accounts ({adminStats.users.length})
                      </h3>
                      <span className="text-xs text-slate-500 font-mono">Managed via Admin Console</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-medium">
                            <th className="py-3 px-4">Name & Email</th>
                            <th className="py-3 px-4">Role</th>
                            <th className="py-3 px-4">Subscription Tier</th>
                            <th className="py-3 px-4">Credits Remaining</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Joined</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {adminStats.users.map((u: UserProfile) => (
                            <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                                <div className="text-slate-400 text-[11px]">{u.email}</div>
                              </td>
                              <td className="py-3 px-4 capitalize font-medium text-slate-700 dark:text-slate-300">
                                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${u.role === 'admin' ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-3 px-4 capitalize font-semibold text-indigo-600 dark:text-indigo-400">{u.tier}</td>
                              <td className="py-3 px-4 font-mono tabular-nums font-bold text-slate-900 dark:text-white">{u.creditsRemaining.toLocaleString()}</td>
                              <td className="py-3 px-4">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-medium">
                                  {u.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-slate-400 font-mono">{u.joined}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* SUBTAB 3: SETTINGS */}
                {adminSubTab === 'settings' && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-2xl space-y-6">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        Platform Configuration
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">Update global platform branding, default models, and system status.</p>
                    </div>

                    <form onSubmit={handleSaveSettings} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Platform Name</label>
                        <input 
                          type="text"
                          value={platformNameInput}
                          onChange={(e) => setPlatformNameInput(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Default Gemini Model</label>
                        <select 
                          value={defaultModelInput}
                          onChange={(e) => setDefaultModelInput(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white"
                        >
                          <option value="gemini-4-hydrogen">Gemini 4 Hydrogen</option>
                          <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">Maintenance Mode</h4>
                          <p className="text-[11px] text-slate-500">Disable non-admin user generation requests during system upgrades.</p>
                        </div>
                        <input 
                          type="checkbox"
                          checked={maintenanceModeInput}
                          onChange={(e) => setMaintenanceModeInput(e.target.checked)}
                          className="w-4 h-4 accent-indigo-600 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-4">
                        {saveSuccess && <span className="text-xs text-emerald-500 font-medium">Configuration saved successfully!</span>}
                        <button 
                          type="submit"
                          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition-all shadow-md ml-auto"
                        >
                          Save Changes
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* SUBTAB 4: LOGS */}
                {adminSubTab === 'logs' && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      Full System Audit Logs ({adminStats.usageLogs.length})
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-medium">
                            <th className="py-3 px-4">Log ID</th>
                            <th className="py-3 px-4">User</th>
                            <th className="py-3 px-4">Model</th>
                            <th className="py-3 px-4">Task</th>
                            <th className="py-3 px-4">Tokens</th>
                            <th className="py-3 px-4">Cost</th>
                            <th className="py-3 px-4">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
                          {adminStats.usageLogs.map(log => (
                            <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                              <td className="py-3 px-4 text-slate-400">{log.id}</td>
                              <td className="py-3 px-4 font-sans font-semibold text-slate-900 dark:text-white">{log.user}</td>
                              <td className="py-3 px-4 text-indigo-600 dark:text-indigo-400">{log.model}</td>
                              <td className="py-3 px-4 font-sans text-slate-600 dark:text-slate-300">{log.task}</td>
                              <td className="py-3 px-4 tabular-nums">{log.tokens.toLocaleString()}</td>
                              <td className="py-3 px-4 tabular-nums text-emerald-600">${log.cost}</td>
                              <td className="py-3 px-4 text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            ) : null}

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200 dark:border-slate-800 mt-20 text-center text-xs text-slate-500">
        <p>© 2026 {platformNameInput}. All rights reserved. Powered by Google Gemini AI & AI Studio.</p>
      </footer>

    </div>
  );
}
