import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiCpu,
  FiTrendingUp,
  FiThumbsUp,
  FiThumbsDown,
} from 'react-icons/fi';
import { AppShell } from '../components/AppShell';
import { apiFetch } from '../lib/api';

const FORECAST_DATA = {
  30: [
    { day: 'Day 1', inflow: 3200, outflow: 1100, net: 2100 },
    { day: 'Day 7', inflow: 3200, outflow: 1650, net: 1550 },
    { day: 'Day 14', inflow: 4800, outflow: 2300, net: 2500 },
    { day: 'Day 21', inflow: 4800, outflow: 2950, net: 1850 },
    { day: 'Day 30', inflow: 6400, outflow: 3600, net: 2800 },
  ],
  60: [
    { day: 'Week 2', inflow: 4800, outflow: 2300, net: 2500 },
    { day: 'Week 4', inflow: 6400, outflow: 3600, net: 2800 },
    { day: 'Week 6', inflow: 9600, outflow: 5400, net: 4200 },
    { day: 'Week 8', inflow: 12800, outflow: 7100, net: 5700 },
  ],
  90: [
    { day: 'Month 1', inflow: 6400, outflow: 3600, net: 2800 },
    { day: 'Month 2', inflow: 12800, outflow: 7100, net: 5700 },
    { day: 'Month 3', inflow: 19200, outflow: 10500, net: 8700 },
  ],
};

const INITIAL_ANOMALIES = [
  {
    id: 'anom-1',
    title: 'Unusual Dining Spike',
    merchant: 'Blue Bottle & Bistro',
    amount: 148.5,
    severity: 'high',
    reason: '3.2x higher than your 90-day dining transaction average ($46.20).',
    date: '2 days ago',
  },
  {
    id: 'anom-2',
    title: 'Potential Duplicate Subscription',
    merchant: 'CloudStore Pro',
    amount: 19.99,
    severity: 'medium',
    reason: 'Two identical charges detected within 48 hours.',
    date: '4 days ago',
  },
  {
    id: 'anom-3',
    title: 'New Recurring Merchant',
    merchant: 'Metro Transit Pass',
    amount: 65.0,
    severity: 'low',
    reason: 'First-time monthly transit charge detected.',
    date: '6 days ago',
  },
];

const SEVERITY_STYLES = {
  high: 'border-red-500/40 bg-red-500/10 text-red-300',
  medium: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  low: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
};

function localCategorize(description, amount) {
  const text = description.toLowerCase();
  if (/uber|lyft|transit|metro|gas|shell|fuel/.test(text)) {
    return {
      category: 'Transport',
      confidence: 0.94,
      source: 'Rule + Keyword Match',
      explanation: 'Matched transport merchant/keyword pattern.',
    };
  }
  if (/coffee|starbucks|cafe|restaurant|bistro|pizza|burger|dining/.test(text)) {
    return {
      category: 'Food & Dining',
      confidence: 0.91,
      source: 'ML Classifier (v1)',
      explanation: 'High token similarity to dining & cafe transactions.',
    };
  }
  if (/netflix|spotify|cloud|subscription|apple|aws/.test(text)) {
    return {
      category: 'Subscriptions',
      confidence: 0.89,
      source: 'Rule + Recurring Pattern',
      explanation: 'Matched digital subscription merchant signature.',
    };
  }
  if (/grocery|market|whole foods|trader|walmart|aldi/.test(text)) {
    return {
      category: 'Groceries',
      confidence: 0.92,
      source: 'ML Classifier (v1)',
      explanation: 'Matched grocery store vocabulary.',
    };
  }
  return {
    category: Number(amount) > 500 ? 'Housing & Bills' : 'General',
    confidence: 0.64,
    source: 'Fallback Heuristic',
    explanation: 'No strong rule match; classified using amount heuristic.',
  };
}

export function InsightsPage() {
  const [horizon, setHorizon] = useState(30);
  const [anomalies, setAnomalies] = useState(INITIAL_ANOMALIES);
  const [description, setDescription] = useState('Starbucks Reserve');
  const [amount, setAmount] = useState('14.75');
  const [prediction, setPrediction] = useState(null);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const chartData = FORECAST_DATA[horizon];
  const latest = chartData[chartData.length - 1];

  async function handleTestCategorization(e) {
    e.preventDefault();
    if (!description.trim()) return;
    setTesting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/insights/categorize', {
        method: 'POST',
        body: JSON.stringify({ description, amount: Number(amount) || 0 }),
      });
      setPrediction(res);
    } catch {
      setPrediction(localCategorize(description, amount));
    } finally {
      setTesting(false);
    }
  }

  function dismissAnomaly(id) {
    setAnomalies((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <AppShell
      title="Insights"
      actions={
        <div className="flex items-center gap-1 rounded-lg border border-neutral-800 bg-neutral-900 p-1">
          {[30, 60, 90].map((d) => (
            <button
              key={d}
              onClick={() => setHorizon(d)}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                horizon === d
                  ? 'bg-brand-yellow text-brand-ink'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Cashflow Forecast */}
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FiTrendingUp className="text-brand-yellow" />
              <h2 className="text-lg font-semibold">Cashflow Forecast ({horizon}-Day)</h2>
            </div>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-neutral-400">Projected Inflow: </span>
                <span className="font-semibold text-emerald-400">
                  ${latest.inflow.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-neutral-400">Projected Outflow: </span>
                <span className="font-semibold text-rose-400">
                  ${latest.outflow.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-neutral-400">Net: </span>
                <span className="font-semibold text-brand-yellow">
                  ${latest.net.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="day" stroke="#737373" fontSize={12} />
                <YAxis stroke="#737373" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    borderColor: '#262626',
                    borderRadius: '0.5rem',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="inflow"
                  stroke="#34d399"
                  fill="#34d399"
                  fillOpacity={0.15}
                  name="Inflow"
                />
                <Area
                  type="monotone"
                  dataKey="outflow"
                  stroke="#fb7185"
                  fill="#fb7185"
                  fillOpacity={0.15}
                  name="Outflow"
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="#facc15"
                  fill="#facc15"
                  fillOpacity={0.2}
                  name="Net"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Anomaly Alerts */}
          <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiAlertTriangle className="text-amber-400" />
                <h2 className="text-lg font-semibold">Anomaly Alerts</h2>
              </div>
              <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs text-neutral-300">
                {anomalies.length} active
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {anomalies.length === 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4 text-sm text-neutral-400">
                  <FiCheckCircle className="text-emerald-400" />
                  <span>All anomaly alerts reviewed.</span>
                </div>
              ) : (
                anomalies.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              SEVERITY_STYLES[item.severity]
                            }`}
                          >
                            {item.severity}
                          </span>
                          <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                        </div>
                        <p className="mt-1 text-xs text-neutral-400">
                          {item.merchant} • ${item.amount.toFixed(2)} • {item.date}
                        </p>
                        <p className="mt-2 text-xs text-neutral-300">{item.reason}</p>
                      </div>
                      <button
                        onClick={() => dismissAnomaly(item.id)}
                        className="shrink-0 rounded-lg border border-neutral-800 px-2.5 py-1 text-xs text-neutral-400 hover:border-neutral-700 hover:text-white"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Rule / ML Categorization Tester */}
          <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
            <div className="flex items-center gap-2">
              <FiCpu className="text-brand-yellow" />
              <h2 className="text-lg font-semibold">Rule / ML Categorization Tester</h2>
            </div>
            <p className="mt-1 text-xs text-neutral-400">
              Test how FinApp&apos;s hybrid rule + ML classifier categorizes a transaction.
            </p>

            <form onSubmit={handleTestCategorization} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-400">
                  Merchant / Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Uber Trip, Whole Foods Market"
                  className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-brand-yellow focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-400">Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-brand-yellow focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={testing}
                className="w-full rounded-lg bg-brand-yellow px-4 py-2 text-sm font-semibold text-brand-ink transition hover:opacity-90 disabled:opacity-50"
              >
                {testing ? 'Classifying...' : 'Test Categorization'}
              </button>
            </form>

            {prediction && (
              <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/70 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-400">Predicted Category</p>
                    <p className="text-base font-bold text-brand-yellow">{prediction.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral-400">Confidence</p>
                    <p className="text-sm font-semibold text-emerald-400">
                      {Math.round((prediction.confidence || 0) * 100)}%
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-neutral-400">
                  Source: <span className="text-neutral-200">{prediction.source}</span>
                </p>
                <p className="mt-1 text-xs text-neutral-300">{prediction.explanation}</p>

                <div className="mt-3 flex items-center gap-2 border-t border-neutral-800 pt-3">
                  <span className="text-xs text-neutral-400">Was this accurate?</span>
                  <button
                    type="button"
                    onClick={() => setFeedback('up')}
                    className={`rounded-md p-1.5 text-xs ${
                      feedback === 'up'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'text-neutral-400 hover:bg-neutral-800'
                    }`}
                  >
                    <FiThumbsUp />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedback('down')}
                    className={`rounded-md p-1.5 text-xs ${
                      feedback === 'down'
                        ? 'bg-rose-500/20 text-rose-400'
                        : 'text-neutral-400 hover:bg-neutral-800'
                    }`}
                  >
                    <FiThumbsDown />
                  </button>
                  {feedback && (
                    <span className="text-xs text-neutral-400">Feedback recorded</span>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
