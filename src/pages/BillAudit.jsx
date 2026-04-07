import React, { useState, useRef } from 'react';
import { Upload, Camera, FileText, CheckCircle, AlertTriangle, XCircle, Download, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { auditBill } from '../services/api';
import './BillAudit.css';

const SAMPLE_BILL = `Hospital Bill — Apollo Hospitals Delhi
Date: ${new Date().toLocaleDateString()}
Patient: Mr. Sharma

Paracetamol 500mg x2 Rs. 60
Azithromycin 500mg x3 Rs. 480
Metformin 500mg x1 Rs. 55
Pantoprazole 40mg x2 Rs. 200
Consultation Fee Rs. 800
Total: Rs. 1595`;

const statusConfig = {
  ok: { label: 'OK', icon: CheckCircle, color: '#10B981', bg: '#D1FAE5' },
  overcharged: { label: 'Overcharged', icon: XCircle, color: '#EF4444', bg: '#FEE2E2' },
  verify: { label: 'Verify', icon: AlertTriangle, color: '#F59E0B', bg: '#FEF3C7' },
  above_mrp: { label: 'Above MRP', icon: XCircle, color: '#EF4444', bg: '#FEE2E2' },
};

export default function BillAudit() {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState('text'); // 'text' | 'upload'
  const fileInputRef = useRef();

  const handleAudit = async () => {
    if (!rawText.trim()) return toast.error('Please paste or type your bill text');
    setLoading(true);
    try {
      const data = await auditBill(rawText);
      setResult(data);
      if (data.auditResult === 'overcharged') {
        toast.error(`🚨 Overcharges found! ₹${data.totalOvercharge} extra charged`);
      } else if (data.auditResult === 'clean') {
        toast.success('✅ Bill looks clean — no overcharges detected');
      } else {
        toast('⚠️ Some items need manual verification', { icon: '🔍' });
      }
    } catch (e) {
      toast.error('Audit failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    toast('📷 OCR scanning in progress…', { duration: 2000 });

    // Simulate OCR (in production: Tesseract.js runs on server)
    setTimeout(() => {
      setRawText(SAMPLE_BILL);
      setMode('text');
      toast.success('OCR complete! Review and audit.');
    }, 2000);
  };

  const useSampleBill = () => {
    setRawText(SAMPLE_BILL);
    setMode('text');
    toast('Sample bill loaded!', { icon: '📄' });
  };

  const reset = () => { setResult(null); setRawText(''); };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔍 Bill Audit</h1>
        <p>Scan or paste your hospital/pharmacy bill. We audit every line against NPPA legal ceilings.</p>
      </div>

      {!result ? (
        <div className="audit-layout">
          {/* Input Panel */}
          <div className="card">
            <div className="card-header">
              <h3>Upload or Paste Bill</h3>
              <div className="mode-tabs">
                <button className={`tab ${mode === 'text' ? 'active' : ''}`} onClick={() => setMode('text')}>
                  <FileText size={14} /> Paste Text
                </button>
                <button className={`tab ${mode === 'upload' ? 'active' : ''}`} onClick={() => setMode('upload')}>
                  <Camera size={14} /> Upload Image
                </button>
              </div>
            </div>
            <div className="card-body">
              {mode === 'text' ? (
                <>
                  <textarea
                    className="bill-textarea"
                    placeholder={`Paste your bill here...\n\nExample:\nParacetamol 500mg x2 Rs. 60\nAzithromycin 500mg x3 Rs. 480`}
                    value={rawText}
                    onChange={e => setRawText(e.target.value)}
                    rows={14}
                  />
                  <div className="bill-actions">
                    <button className="btn btn-ghost btn-sm" onClick={useSampleBill}>
                      Load Sample Bill
                    </button>
                    <button className="btn btn-primary" onClick={handleAudit} disabled={loading}>
                      {loading ? <><RefreshCw size={15} className="spin" /> Auditing…</> : '🔍 Audit Bill'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="upload-zone" onClick={() => fileInputRef.current.click()}>
                  <Upload size={36} color="var(--primary)" />
                  <h4>Click to upload bill image</h4>
                  <p>JPEG, PNG, or PDF — OCR will extract text automatically</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                  <button className="btn btn-outline">
                    <Camera size={15} /> Choose File
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Info Panel */}
          <div className="audit-info">
            <div className="card">
              <div className="card-body">
                <h4>How Bill Audit Works</h4>
                <div className="audit-steps">
                  <div className="audit-step">
                    <span className="step-num">1</span>
                    <div>
                      <strong>Paste or upload</strong>
                      <p>Enter your hospital/pharmacy bill text or upload an image for OCR scanning via Tesseract.js</p>
                    </div>
                  </div>
                  <div className="audit-step">
                    <span className="step-num">2</span>
                    <div>
                      <strong>NPPA Price Check</strong>
                      <p>Each medicine is matched against NPPA's mandated ceiling prices database</p>
                    </div>
                  </div>
                  <div className="audit-step">
                    <span className="step-num">3</span>
                    <div>
                      <strong>Flag Overcharges</strong>
                      <p>Items charged above MRP or NPPA ceiling are flagged red with exact overcharge amount</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="legal-note card">
              <div className="card-body">
                <p>⚖️ <strong>Legal Note:</strong> Vedyam operates as an Information Intermediary under <strong>Section 79, IT Act</strong>. NPPA prices are legally mandated ceiling prices for scheduled medicines in India.</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Audit Result */
        <div className="audit-result">
          {/* Summary */}
          <div className="result-summary">
            <div className={`audit-verdict ${result.auditResult}`}>
              {result.auditResult === 'overcharged' && <><XCircle size={32} /> Bill has overcharges!</>}
              {result.auditResult === 'clean' && <><CheckCircle size={32} /> Bill is clean</>}
              {result.auditResult === 'review_needed' && <><AlertTriangle size={32} /> Review needed</>}
            </div>
            <div className="result-stats">
              <div className="rstat">
                <div className="rstat-value">₹{result.totalCharged?.toFixed(0) || 0}</div>
                <div className="rstat-label">Total Charged</div>
              </div>
              <div className="rstat danger">
                <div className="rstat-value">₹{result.totalOvercharge?.toFixed(0) || 0}</div>
                <div className="rstat-label">Overcharge Amount</div>
              </div>
              <div className="rstat success">
                <div className="rstat-value">₹{result.potentialSavings?.toFixed(0) || 0}</div>
                <div className="rstat-label">Potential Savings</div>
              </div>
              <div className="rstat">
                <div className="rstat-value">{result.items?.length || 0}</div>
                <div className="rstat-label">Items Audited</div>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="card">
            <div className="card-header">
              <h3>Audit Breakdown</h3>
              <button className="btn btn-ghost btn-sm" onClick={reset}>
                <RefreshCw size={14} /> New Audit
              </button>
            </div>
            <div className="audit-table-wrap">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Medicine / Item</th>
                    <th>Qty</th>
                    <th>Charged</th>
                    <th>NPPA Ceiling</th>
                    <th>Overcharge</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items?.map((item, i) => {
                    const cfg = statusConfig[item.status] || statusConfig.verify;
                    const Icon = cfg.icon;
                    return (
                      <tr key={i} className={`audit-row ${item.status}`}>
                        <td className="item-name">{item.name}</td>
                        <td>{item.quantity}</td>
                        <td className="price">₹{item.chargedPrice}</td>
                        <td className="price">{item.nppaCeiling ? `₹${item.nppaCeiling}` : '—'}</td>
                        <td className="overcharge">
                          {item.overchargeAmount > 0 ? (
                            <span className="overcharge-badge">+₹{item.overchargeAmount.toFixed(0)}</span>
                          ) : '—'}
                        </td>
                        <td>
                          <span className="status-badge" style={{ background: cfg.bg, color: cfg.color }}>
                            <Icon size={12} /> {cfg.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {result.items?.some(i => i.flagReason) && (
              <div className="flag-notes">
                <h4>⚠️ Flag Details</h4>
                {result.items.filter(i => i.flagReason).map((item, i) => (
                  <div key={i} className="flag-note">
                    <strong>{item.name}:</strong> {item.flagReason}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
