import { useState, useEffect } from 'react';
import { api, formatCurrency, formatDate } from '../api/api';
import StatusBadge from './StatusBadge';
import ScrollReveal from './ScrollReveal';

export default function InsurancePuc({ vehicleId, onUpdate }) {
  const [insurance, setInsurance] = useState(null);
  const [puc, setPuc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [insForm, setInsForm] = useState({
    provider: '',
    policy_number: '',
    start_date: '',
    expiry_date: '',
    premium_amount: '',
  });
  const [pucForm, setPucForm] = useState({
    certificate_number: '',
    issue_date: '',
    expiry_date: '',
  });
  const [insFile, setInsFile] = useState(null);
  const [pucFile, setPucFile] = useState(null);

  useEffect(() => {
    loadData();
  }, [vehicleId]);

  async function loadData() {
    try {
      const [ins, p] = await Promise.all([api.getInsurance(vehicleId), api.getPuc(vehicleId)]);
      setInsurance(ins);
      setPuc(p);
      if (ins) {
        setInsForm({
          provider: ins.provider,
          policy_number: ins.policy_number,
          start_date: ins.start_date,
          expiry_date: ins.expiry_date,
          premium_amount: ins.premium_amount,
        });
      }
      if (p) {
        setPucForm({
          certificate_number: p.certificate_number,
          issue_date: p.issue_date,
          expiry_date: p.expiry_date,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function saveInsurance(e) {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(insForm).forEach(([k, v]) => fd.append(k, v));
    if (insFile) fd.append('document', insFile);

    try {
      const result = await api.upsertInsurance(vehicleId, fd);
      setInsurance(result);
      onUpdate?.();
      alert('Insurance saved');
    } catch (err) {
      alert(err.message);
    }
  }

  async function savePuc(e) {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(pucForm).forEach(([k, v]) => fd.append(k, v));
    if (pucFile) fd.append('document', pucFile);

    try {
      const result = await api.upsertPuc(vehicleId, fd);
      setPuc(result);
      onUpdate?.();
      alert('PUC saved');
    } catch (err) {
      alert(err.message);
    }
  }

  function getExpiryBadge(expiryDate) {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const days = Math.floor((expiry - today) / (1000 * 60 * 60 * 24));
    if (days < 0) return <StatusBadge status="expired" />;
    if (days <= 30) return <StatusBadge status="expiring_soon" />;
    return <StatusBadge status="valid" />;
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div className="chart-grid">
      <ScrollReveal variant="slide-left">
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Insurance</h3>
          {insurance && getExpiryBadge(insurance.expiry_date)}
        </div>
        <form onSubmit={saveInsurance}>
          <div className="form-group">
            <label>Provider</label>
            <input value={insForm.provider} onChange={(e) => setInsForm({ ...insForm, provider: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Policy Number</label>
            <input value={insForm.policy_number} onChange={(e) => setInsForm({ ...insForm, policy_number: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Start Date</label>
              <input type="date" value={insForm.start_date} onChange={(e) => setInsForm({ ...insForm, start_date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Expiry Date</label>
              <input type="date" value={insForm.expiry_date} onChange={(e) => setInsForm({ ...insForm, expiry_date: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Premium (₹)</label>
            <input type="number" value={insForm.premium_amount} onChange={(e) => setInsForm({ ...insForm, premium_amount: e.target.value })} min="0" />
          </div>
          <div className="form-group">
            <label>Document (PDF/Image)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setInsFile(e.target.files[0])} />
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            Save Insurance
          </button>
        </form>
      </div>
      </ScrollReveal>

      <ScrollReveal variant="slide-right" delay={120}>
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">PUC Certificate</h3>
          {puc && getExpiryBadge(puc.expiry_date)}
        </div>
        <form onSubmit={savePuc}>
          <div className="form-group">
            <label>Certificate Number</label>
            <input value={pucForm.certificate_number} onChange={(e) => setPucForm({ ...pucForm, certificate_number: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Issue Date</label>
              <input type="date" value={pucForm.issue_date} onChange={(e) => setPucForm({ ...pucForm, issue_date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Expiry Date</label>
              <input type="date" value={pucForm.expiry_date} onChange={(e) => setPucForm({ ...pucForm, expiry_date: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Document (PDF/Image)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setPucFile(e.target.files[0])} />
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            Save PUC
          </button>
        </form>
      </div>
      </ScrollReveal>
    </div>
  );
}
