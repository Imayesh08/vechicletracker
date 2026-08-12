import { useState, useEffect } from 'react';
import { api, formatCurrency, formatDate } from '../api/api';
import Modal from './Modal';
import ScrollReveal from './ScrollReveal';

export default function RepairHistory({ vehicleId }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [form, setForm] = useState({
    repair_date: '',
    issue_description: '',
    part_replaced: '',
    cost: '',
    workshop: '',
  });

  useEffect(() => {
    loadRecords();
  }, [vehicleId]);

  async function loadRecords() {
    try {
      const data = await api.getRepairRecords(vehicleId);
      setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditRecord(null);
    setForm({ repair_date: '', issue_description: '', part_replaced: '', cost: '', workshop: '' });
    setShowModal(true);
  }

  function openEdit(record) {
    setEditRecord(record);
    setForm({
      repair_date: record.repair_date,
      issue_description: record.issue_description,
      part_replaced: record.part_replaced || '',
      cost: record.cost,
      workshop: record.workshop || '',
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const body = {
      ...form,
      cost: parseFloat(form.cost) || 0,
    };

    try {
      if (editRecord) {
        await api.updateRepairRecord(vehicleId, editRecord.id, body);
      } else {
        await api.createRepairRecord(vehicleId, body);
      }
      setShowModal(false);
      loadRecords();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(recordId) {
    if (!confirm('Delete this repair record?')) return;
    try {
      await api.deleteRepairRecord(vehicleId, recordId);
      loadRecords();
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <div>Loading...</div>;

  return (
    <ScrollReveal variant="slide-right">
    <div className="panel">
      <div className="panel-header">
        <h3 className="panel-title">Repair History</h3>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          + Add Repair
        </button>
      </div>

      {records.length === 0 ? (
        <div className="empty-state">
          <p>No repair records yet.</p>
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Issue</th>
              <th>Part Replaced</th>
              <th>Cost</th>
              <th>Workshop</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.repair_date)}</td>
                <td>{r.issue_description}</td>
                <td>{r.part_replaced || '—'}</td>
                <td>{formatCurrency(r.cost)}</td>
                <td>{r.workshop || '—'}</td>
                <td>
                  <div className="table-actions">
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal id="repair-modal" title={editRecord ? 'Edit Repair' : 'Add Repair'} isOpen={showModal} onClose={() => setShowModal(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Repair Date</label>
              <input type="date" value={form.repair_date} onChange={(e) => setForm({ ...form, repair_date: e.target.value })} required max={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="form-group">
              <label>Cost (₹)</label>
              <input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} min="0" step="0.01" />
            </div>
          </div>
          <div className="form-group">
            <label>Issue Description</label>
            <textarea value={form.issue_description} onChange={(e) => setForm({ ...form, issue_description: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Part Replaced</label>
              <input value={form.part_replaced} onChange={(e) => setForm({ ...form, part_replaced: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Workshop</label>
              <input value={form.workshop} onChange={(e) => setForm({ ...form, workshop: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            {editRecord ? 'Update' : 'Add'} Repair
          </button>
        </form>
      </Modal>
    </div>
    </ScrollReveal>
  );
}
