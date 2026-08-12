import { useState, useEffect } from 'react';
import { api, formatCurrency, formatDate } from '../api/api';
import Modal from './Modal';
import ScrollReveal from './ScrollReveal';

export default function ServiceHistory({ vehicleId, onUpdate }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [form, setForm] = useState({
    service_date: '',
    mileage_at_service: '',
    description: '',
    cost: '',
    service_center: '',
    next_service_due_date: '',
    next_service_due_mileage: '',
  });

  useEffect(() => {
    loadRecords();
  }, [vehicleId]);

  async function loadRecords() {
    try {
      const data = await api.getServiceRecords(vehicleId);
      setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditRecord(null);
    setForm({
      service_date: '',
      mileage_at_service: '',
      description: '',
      cost: '',
      service_center: '',
      next_service_due_date: '',
      next_service_due_mileage: '',
    });
    setShowModal(true);
  }

  function openEdit(record) {
    setEditRecord(record);
    setForm({
      service_date: record.service_date,
      mileage_at_service: record.mileage_at_service,
      description: record.description,
      cost: record.cost,
      service_center: record.service_center || '',
      next_service_due_date: record.next_service_due_date || '',
      next_service_due_mileage: record.next_service_due_mileage || '',
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const body = {
      ...form,
      mileage_at_service: parseInt(form.mileage_at_service, 10),
      cost: parseFloat(form.cost) || 0,
      next_service_due_mileage: form.next_service_due_mileage
        ? parseInt(form.next_service_due_mileage, 10)
        : undefined,
    };

    try {
      if (editRecord) {
        await api.updateServiceRecord(vehicleId, editRecord.id, body);
      } else {
        await api.createServiceRecord(vehicleId, body);
      }
      setShowModal(false);
      loadRecords();
      onUpdate?.();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(recordId) {
    if (!confirm('Delete this service record?')) return;
    try {
      await api.deleteServiceRecord(vehicleId, recordId);
      loadRecords();
      onUpdate?.();
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <div>Loading...</div>;

  return (
    <ScrollReveal variant="slide-left">
    <div className="panel">
      <div className="panel-header">
        <h3 className="panel-title">Service History</h3>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          + Add Service
        </button>
      </div>

      {records.length === 0 ? (
        <div className="empty-state">
          <p>No service records yet.</p>
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Mileage</th>
              <th>Description</th>
              <th>Cost</th>
              <th>Center</th>
              <th>Next Due</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.service_date)}</td>
                <td>{r.mileage_at_service?.toLocaleString()} km</td>
                <td>{r.description}</td>
                <td>{formatCurrency(r.cost)}</td>
                <td>{r.service_center || '—'}</td>
                <td>{formatDate(r.next_service_due_date)}</td>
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

      <Modal id="service-modal" title={editRecord ? 'Edit Service' : 'Add Service'} isOpen={showModal} onClose={() => setShowModal(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Service Date</label>
              <input type="date" value={form.service_date} onChange={(e) => setForm({ ...form, service_date: e.target.value })} required max={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="form-group">
              <label>Mileage (km)</label>
              <input type="number" value={form.mileage_at_service} onChange={(e) => setForm({ ...form, mileage_at_service: e.target.value })} required min="0" />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Cost (₹)</label>
              <input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} min="0" step="0.01" />
            </div>
            <div className="form-group">
              <label>Service Center</label>
              <input value={form.service_center} onChange={(e) => setForm({ ...form, service_center: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Next Service Due Date</label>
              <input type="date" value={form.next_service_due_date} onChange={(e) => setForm({ ...form, next_service_due_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Next Service Due Mileage</label>
              <input type="number" value={form.next_service_due_mileage} onChange={(e) => setForm({ ...form, next_service_due_mileage: e.target.value })} min="0" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            {editRecord ? 'Update' : 'Add'} Service
          </button>
        </form>
      </Modal>
    </div>
    </ScrollReveal>
  );
}
