import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  PlusCircle,
  BarChart3,
  Bot,
  Sparkles,
  ArrowRightLeft,
  Trash2,
  Calendar,
  Layers,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

const COLORS = ['#0F3375', '#3267D6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('finapp_token'));
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);

  // Form states
  const [txnTitle, setTxnTitle] = useState('');
  const [txnAmount, setTxnAmount] = useState('');
  const [txnType, setTxnType] = useState('expense');
  const [txnAccount, setTxnAccount] = useState('');
  const [txnCategory, setTxnCategory] = useState('General');
  const [aiPredicting, setAiPredicting] = useState(false);

  // Auth states
  const [isLogin, setIsLogin] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authName, setAuthName] = useState('');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  useEffect(() => {
    if (token) {
      fetchUserData();
      fetchAccounts();
      fetchTransactions();
      fetchBudgets();
      fetchForecast();
    }
  }, [token]);

  async function fetchUserData() {
    try {
      const res = await fetch('/api/auth/me', { headers });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        handleLogout();
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchAccounts() {
    try {
      const res = await fetch('/api/accounts', { headers });
      if (res.ok) setAccounts(await res.json());
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchTransactions() {
    try {
      const res = await fetch('/api/transactions?limit=20', { headers });
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchBudgets() {
    try {
      const res = await fetch('/api/budgets', { headers });
      if (res.ok) setBudgets(await res.json());
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchForecast() {
    try {
      const res = await fetch('/api/ai/forecast', { headers });
      if (res.ok) {
        const data = await res.json();
        setForecast(data.forecast || []);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function handleAuth(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const url = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin ? { email: authEmail, password: authPass } : { name: authName, email: authEmail, password: authPass };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('finapp_token', data.token);
        setToken(data.token);
        setUser(data.user);
      } else {
        alert(data.error || 'Authentication error');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('finapp_token');
    setToken(null);
    setUser(null);
  }

  // AI-Assisted Auto Categorization as user types
  async function handleTitleChange(val) {
    setTxnTitle(val);
    if (val.trim().length >= 3) {
      try {
        setAiPredicting(true);
        const res = await fetch('/api/ai/categorize', {
          method: 'POST',
          headers,
          body: JSON.stringify({ title: val, amount: Number(txnAmount) || 0 }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.category && data.category !== 'General') {
            setTxnCategory(data.category);
          }
        }
      } catch (e) {
        // silent
      } finally {
        setAiPredicting(false);
      }
    }
  }

  async function handleCreateTransaction(e) {
    e.preventDefault();
    if (!txnAccount && accounts.length > 0) {
      setTxnAccount(accounts[0]._id);
    }
    const accId = txnAccount || (accounts[0] ? accounts[0]._id : null);
    if (!accId) {
      alert('Please create or select an account first');
      return;
    }

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: txnTitle,
          amount: Number(txnAmount),
          type: txnType,
          accountId: accId,
          category: txnCategory,
        }),
      });

      if (res.ok) {
        setTxnTitle('');
        setTxnAmount('');
        fetchAccounts();
        fetchTransactions();
        fetchBudgets();
        fetchForecast();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create transaction');
      }
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleDeleteTransaction(id) {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        fetchAccounts();
        fetchTransactions();
      }
    } catch (e) {
      alert(e.message);
    }
  }

  // Calculate Metrics
  const totalNetWorth = accounts.reduce((acc, a) => acc + (a.balance || 0), 0);
  const totalExpenseThisMonth = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);
  const totalIncomeThisMonth = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  // Category Pie Data
  const categoryMap = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + Math.abs(t.amount);
    });
  const pieData = Object.keys(categoryMap).map((k) => ({ name: k, value: categoryMap[k] }));

  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-finapp-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 max-w-md w-full border border-white/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-finapp-700 text-white rounded-xl shadow-md">
              <Wallet className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">FinApp</h1>
              <p className="text-sm text-slate-500">React + Node + FastAPI + MongoDB</p>
            </div>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Alex Doe"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-finapp-500 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-finapp-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Password</label>
              <input
                type="password"
                required
                value={authPass}
                onChange={(e) => setAuthPass(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-finapp-500 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-finapp-700 hover:bg-finapp-800 text-white font-medium rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 text-sm"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In to FinApp' : 'Create Free Account'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="font-semibold text-finapp-600 hover:text-finapp-700 underline"
            >
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between border-r border-slate-800">
        <div>
          <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <div className="p-2 bg-finapp-500 text-white rounded-lg">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg leading-tight">FinApp</h2>
              <span className="text-xs text-emerald-400 font-mono">React + FastAPI</span>
            </div>
          </div>

          <nav className="p-4 space-y-1.5 text-sm">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors ${
                activeTab === 'dashboard' ? 'bg-finapp-700 text-white font-medium shadow-sm' : 'hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-4 h-4" /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors ${
                activeTab === 'transactions' ? 'bg-finapp-700 text-white font-medium shadow-sm' : 'hover:bg-slate-800'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4" /> Transactions
            </button>
            <button
              onClick={() => setActiveTab('budgets')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors ${
                activeTab === 'budgets' ? 'bg-finapp-700 text-white font-medium shadow-sm' : 'hover:bg-slate-800'
              }`}
            >
              <PiggyBank className="w-4 h-4" /> Budgets
            </button>
            <button
              onClick={() => setActiveTab('ai-forecast')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors ${
                activeTab === 'ai-forecast' ? 'bg-finapp-700 text-white font-medium shadow-sm' : 'hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" /> AI Forecasting
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between mb-3 px-2">
            <div>
              <p className="text-xs font-semibold text-white">{user?.name || 'User'}</p>
              <p className="text-xs text-slate-400 truncate max-w-[130px]">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-400 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-xl font-bold text-slate-900 capitalize">{activeTab.replace('-', ' ')}</h1>
            <p className="text-xs text-slate-500">Connected to Node.js Mongoose API & FastAPI ML Engine</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                fetchAccounts();
                fetchTransactions();
                fetchBudgets();
                fetchForecast();
              }}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-7xl mx-auto">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Net Worth</span>
                <div className="p-2 bg-blue-50 text-finapp-700 rounded-xl">
                  <Wallet className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">${totalNetWorth.toLocaleString()}</h3>
              <p className="text-xs text-slate-500 mt-1">{accounts.length} Active Accounts</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Monthly Inflow</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-3xl font-extrabold text-emerald-600 mt-2">+${totalIncomeThisMonth.toLocaleString()}</h3>
              <p className="text-xs text-slate-500 mt-1">Total revenue logged</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Monthly Expenses</span>
                <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                  <TrendingDown className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-3xl font-extrabold text-rose-600 mt-2">-${totalExpenseThisMonth.toLocaleString()}</h3>
              <p className="text-xs text-slate-500 mt-1">Discretionary & fixed spend</p>
            </div>
          </div>

          {activeTab === 'dashboard' && (
            <>
              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 lg:col-span-2">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900">30-Day Cash Flow Forecast</h3>
                    <span className="text-xs font-medium bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> FastAPI Model
                    </span>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={forecast}>
                        <defs>
                          <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0F3375" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#0F3375" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="projectedBalance" stroke="#0F3375" strokeWidth={2.5} fillOpacity={1} fill="url(#colorBalance)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
                  <h3 className="font-bold text-slate-900 mb-4">Spending by Category</h3>
                  <div className="h-64 flex items-center justify-center">
                    {pieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={pieData} innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value">
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-sm text-slate-400">No expense transactions yet</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Transaction Entry Form */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <PlusCircle className="w-5 h-5 text-finapp-600" /> Quick Add Transaction
                  </h3>
                  {aiPredicting && (
                    <span className="text-xs text-finapp-600 animate-pulse flex items-center gap-1">
                      <Bot className="w-3.5 h-3.5" /> AI Categorizing...
                    </span>
                  )}
                </div>

                <form onSubmit={handleCreateTransaction} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Title / Merchant</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Starbucks, Uber, Salary"
                      value={txnTitle}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-finapp-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="45.00"
                      value={txnAmount}
                      onChange={(e) => setTxnAmount(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-finapp-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Type</label>
                    <select
                      value={txnType}
                      onChange={(e) => setTxnType(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-finapp-500"
                    >
                      <option value="expense">Expense (-)</option>
                      <option value="income">Income (+)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
                    <input
                      type="text"
                      value={txnCategory}
                      onChange={(e) => setTxnCategory(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-finapp-500"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2 bg-finapp-700 hover:bg-finapp-800 text-white font-medium rounded-lg text-sm shadow transition"
                    >
                      Log Entry
                    </button>
                  </div>
                </form>
              </div>

              {/* Recent Transactions Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">Recent Transactions</h3>
                  <button onClick={() => setActiveTab('transactions')} className="text-xs font-semibold text-finapp-600 hover:underline">
                    View All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3">Description</th>
                        <th className="px-6 py-3">Category</th>
                        <th className="px-6 py-3">Account</th>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3 text-right">Amount</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {transactions.slice(0, 8).map((t) => (
                        <tr key={t._id} className="hover:bg-slate-50/80 transition">
                          <td className="px-6 py-3.5 font-medium text-slate-900">{t.title}</td>
                          <td className="px-6 py-3.5">
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">
                              {t.category}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-slate-500">{t.accountId?.name || 'General'}</td>
                          <td className="px-6 py-3.5 text-slate-400 text-xs">
                            {new Date(t.date).toLocaleDateString()}
                          </td>
                          <td
                            className={`px-6 py-3.5 text-right font-semibold ${
                              t.type === 'expense' ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {t.type === 'expense' ? '-' : '+'}${Math.abs(t.amount).toFixed(2)}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              onClick={() => handleDeleteTransaction(t._id)}
                              className="text-slate-400 hover:text-red-500 transition p-1"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {transactions.length === 0 && (
                        <tr>
                          <td colSpan="6" className="text-center py-8 text-slate-400">
                            No transactions recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'budgets' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {budgets.map((b) => (
                  <div key={b._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-900">{b.name}</h4>
                      <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 rounded text-slate-600">{b.category}</span>
                    </div>
                    <div className="flex items-baseline justify-between text-sm mb-2">
                      <span className="text-slate-500">${b.spent} spent</span>
                      <span className="font-semibold text-slate-800">${b.limitAmount} limit</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-500 ${
                          b.percentage > 90 ? 'bg-rose-500' : b.percentage > 70 ? 'bg-amber-500' : 'bg-finapp-600'
                        }`}
                        style={{ width: `${b.percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">${b.remaining} remaining this month</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'ai-forecast' && (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/80 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">AI Cash-Flow Forecasting & Anomaly Engine</h3>
                  <p className="text-xs text-slate-500">FastAPI backend computes real-time regression and statistical risk detection</p>
                </div>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecast}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="projectedBalance" stroke="#F59E0B" fill="#FEF3C7" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
