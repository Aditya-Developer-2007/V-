import React, { useState, useCallback } from 'react';
import { Search, Package, Tag, AlertCircle, TrendingDown, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { searchMedicines } from '../services/api';
import './MedicineSearch.css';

const categoryColors = {
  antibiotic: { bg: '#FEE2E2', color: '#991B1B' },
  painkiller: { bg: '#FEF3C7', color: '#92400E' },
  antidiabetic: { bg: '#D1FAE5', color: '#065F46' },
  cardiac: { bg: '#FEE2E2', color: '#991B1B' },
  vitamin: { bg: '#E0F2FE', color: '#0C4A6E' },
  antacid: { bg: '#EDE9FE', color: '#5B21B6' },
  other: { bg: '#F1F5F9', color: '#475569' },
};

const QUICK_SEARCHES = ['Paracetamol', 'Azithromycin', 'Metformin', 'Atorvastatin', 'Pantoprazole', 'Vitamin D'];

export default function MedicineSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState(null);

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) return;
    setLoading(true);
    setSelected(null);
    try {
      const data = await searchMedicines(q);
      setResults(data);
      setSearched(true);
      if (data.length === 0) toast('No medicines found', { icon: '🔍' });
    } catch {
      toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = (e) => { e.preventDefault(); doSearch(query); };

  const savings = selected ? ((selected.mrp - selected.nppaCeiling) / selected.mrp * 100).toFixed(0) : 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔎 Medicine Search</h1>
        <p>Search across 2.5 lakh+ SKUs. Compare MRP vs NPPA ceiling prices instantly.</p>
      </div>

      {/* Search Bar */}
      <form className="search-hero" onSubmit={handleSubmit}>
        <div className="search-bar">
          <Search size={20} className="sb-icon" />
          <input
            className="sb-input"
            placeholder="Search by medicine name or generic name…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
        <div className="quick-searches">
          {QUICK_SEARCHES.map(q => (
            <button key={q} type="button" className="quick-chip"
              onClick={() => { setQuery(q); doSearch(q); }}>
              {q}
            </button>
          ))}
        </div>
      </form>

      {/* Results + Detail */}
      {searched && (
        <div className="search-layout">
          {/* Results List */}
          <div className="results-panel">
            <div className="results-header">
              <span>{results.length} results</span>
            </div>
            {results.length === 0 ? (
              <div className="loading-center">
                <AlertCircle size={32} color="var(--text-muted)" />
                <span>No medicines found for "{query}"</span>
              </div>
            ) : (
              results.map(med => {
                const cat = categoryColors[med.category] || categoryColors.other;
                const isSelected = selected?._id === med._id;
                return (
                  <div
                    key={med._id}
                    className={`result-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelected(med)}
                  >
                    <div className="result-main">
                      <div>
                        <div className="result-name">{med.name}</div>
                        <div className="result-generic">{med.genericName}</div>
                      </div>
                      <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div className="result-meta">
                      <span className="result-mfr">{med.manufacturer}</span>
                      <span className="cat-tag" style={{ background: cat.bg, color: cat.color }}>
                        {med.category}
                      </span>
                      {med.isScheduledH && <span className="rx-tag">Rx</span>}
                    </div>
                    <div className="result-prices">
                      <div className="price-item">
                        <span className="price-lbl">MRP</span>
                        <span className="price-val">₹{med.mrp}</span>
                      </div>
                      {med.nppaCeiling && (
                        <div className="price-item nppa">
                          <span className="price-lbl">NPPA Ceiling</span>
                          <span className="price-val green">₹{med.nppaCeiling}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Detail Panel */}
          {selected ? (
            <div className="detail-panel">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3>{selected.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>{selected.genericName}</p>
                  </div>
                  {selected.isScheduledH && <span className="badge badge-warning">Prescription Required</span>}
                </div>
                <div className="card-body">
                  {/* Price Comparison */}
                  <div className="detail-prices">
                    <div className="dp-box">
                      <div className="dp-label">MRP</div>
                      <div className="dp-value">₹{selected.mrp}</div>
                    </div>
                    {selected.nppaCeiling && (
                      <>
                        <div className="dp-arrow"><TrendingDown size={24} color="var(--secondary)" /></div>
                        <div className="dp-box nppa-box">
                          <div className="dp-label">NPPA Ceiling</div>
                          <div className="dp-value green">₹{selected.nppaCeiling}</div>
                          <div className="dp-save">Save {savings}%</div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Details */}
                  <div className="detail-info">
                    <div className="di-row">
                      <span><Package size={14} /> Manufacturer</span>
                      <strong>{selected.manufacturer}</strong>
                    </div>
                    <div className="di-row">
                      <span><Tag size={14} /> Composition</span>
                      <strong>{selected.composition}</strong>
                    </div>
                    <div className="di-row">
                      <span>Category</span>
                      <strong style={{ textTransform: 'capitalize' }}>{selected.category}</strong>
                    </div>
                  </div>

                  {/* Savings box */}
                  {selected.nppaCeiling && (
                    <div className="savings-box">
                      <div className="savings-box-title">💡 NPPA Tip</div>
                      <p>You are legally entitled to buy this medicine at ₹{selected.nppaCeiling} or less.
                        If a pharmacy charges more, report it to NPPA at <strong>1800-111-255</strong>.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="detail-placeholder">
              <Search size={40} color="var(--border)" />
              <p>Select a medicine to see full details</p>
            </div>
          )}
        </div>
      )}

      {!searched && (
        <div className="search-empty">
          <div className="empty-icon">💊</div>
          <h3>Search 2.5 Lakh+ Medicines</h3>
          <p>Find NPPA mandated prices, generic alternatives, and more.</p>
        </div>
      )}
    </div>
  );
}
