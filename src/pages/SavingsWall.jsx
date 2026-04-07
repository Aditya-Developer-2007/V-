import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Award, Share2, RefreshCw, Zap, DollarSign, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getSavingsSummary, getLeaderboard, getGenericAlternatives } from '../services/api';
import './SavingsWall.css';

export default function SavingsWall() {
  const [summary, setSummary] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [altQuery, setAltQuery] = useState('Azithromycin');
  const [altLoading, setAltLoading] = useState(false);

  useEffect(() => {
    Promise.all([getSavingsSummary(), getLeaderboard()])
      .then(([s, l]) => { setSummary(s); setLeaderboard(l); })
      .finally(() => setLoading(false));
    fetchAlternatives('Azithromycin');
  }, []);

  const fetchAlternatives = async (q) => {
    setAltLoading(true);
    try {
      const data = await getGenericAlternatives(q);
      setAlternatives(data);
    } finally {
      setAltLoading(false);
    }
  };

  const handleShare = () => {
    const text = `I saved ₹${summary?.totalSaved?.toLocaleString()} using @Vedyam — India's Medicine Price Watchdog! 🇮🇳💊 #VedyamSavings #HealthForAll`;
    navigator.clipboard.writeText(text);
    toast.success('Savings card copied! Share it anywhere 🚀');
  };

  if (loading) return (
    <div className="page-container">
      <div className="loading-center" style={{ minHeight: 400 }}>
        <div className="spinner" />
        <span>Loading your savings dashboard…</span>
      </div>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>💰 Savings Wall</h1>
        <p>Track every rupee saved, every generic you switched to, and every bill you audited.</p>
      </div>

      {/* Top Stats */}
      <div className="savings-hero">
        <div className="savings-main-stat">
          <div className="savings-rupee">₹{summary?.totalSaved?.toLocaleString()}</div>
          <div className="savings-main-label">Total Saved This Year</div>
          <button className="btn btn-outline btn-sm" onClick={handleShare}>
            <Share2 size={14} /> Share My Savings
          </button>
        </div>
        <div className="savings-side-stats">
          <div className="ss-card">
            <FileText size={22} color="var(--primary)" />
            <div className="ss-val">{summary?.totalBillsAudited}</div>
            <div className="ss-lbl">Bills Audited</div>
          </div>
          <div className="ss-card">
            <Zap size={22} color="#8B5CF6" />
            <div className="ss-val">{summary?.overchargesFound}</div>
            <div className="ss-lbl">Overcharges Caught</div>
          </div>
          <div className="ss-card">
            <TrendingUp size={22} color="var(--secondary)" />
            <div className="ss-val">{summary?.genericSwitches}</div>
            <div className="ss-lbl">Generic Switches</div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="badges-row">
        {summary?.badges?.map((badge, i) => (
          <div key={i} className="badge-chip">
            <Award size={16} color="#F59E0B" />
            {badge}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Bar Chart */}
        <div className="card">
          <div className="card-header">
            <h3>Monthly Savings</h3>
            <span className="badge badge-success">Last 7 months</span>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={summary?.history} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                <Tooltip
                  formatter={(v) => [`₹${v}`, 'Saved']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }}
                />
                <Bar dataKey="savings" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart */}
        <div className="card">
          <div className="card-header">
            <h3>Generic Switches</h3>
            <span className="badge badge-info">Per Month</span>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={summary?.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }} />
                <Line type="monotone" dataKey="genericSwitch" stroke="#10B981" strokeWidth={2.5} dot={{ fill: '#10B981', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Generic Alternatives */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3>💊 Generic Alternatives</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              style={{ width: 220 }}
              placeholder="Medicine name…"
              value={altQuery}
              onChange={e => setAltQuery(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" onClick={() => fetchAlternatives(altQuery)} disabled={altLoading}>
              {altLoading ? <RefreshCw size={14} className="spin" /> : 'Find'}
            </button>
          </div>
        </div>
        <div className="card-body">
          {alternatives.length === 0 ? (
            <div className="loading-center" style={{ minHeight: 80 }}>No alternatives found</div>
          ) : (
            <div className="alt-grid">
              {alternatives.map((a, i) => (
                <div key={i} className="alt-card">
                  <div className="alt-name">{a.name}</div>
                  <div className="alt-meta">
                    <span>{a.manufacturer}</span>
                    <span>⭐ {a.rating}</span>
                  </div>
                  <div className="alt-prices">
                    <span className="alt-price">₹{a.mrp}</span>
                    <span className="alt-savings">Save ₹{a.savings}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* City Leaderboard */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3>🏆 City Savings Leaderboard</h3>
          <span className="badge badge-warning">All India</span>
        </div>
        <div className="card-body">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>City</th>
                <th>Total Saved</th>
                <th>Users</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row, i) => (
                <tr key={i} className={i === 0 ? 'top-row' : ''}>
                  <td className="rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${row.rank}`}</td>
                  <td className="city-name">{row.city}</td>
                  <td className="city-saved">{row.totalSaved}</td>
                  <td>{row.users.toLocaleString()} users</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CTA */}
      <div className="savings-cta">
        <h3>Ready to save more?</h3>
        <p>Audit your next bill or find a cheaper pharmacy nearby.</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/bill-audit" className="btn btn-primary">Audit a Bill <ArrowRight size={15} /></Link>
          <Link to="/map" className="btn btn-outline">Find Pharmacies</Link>
        </div>
      </div>
    </div>
  );
}
