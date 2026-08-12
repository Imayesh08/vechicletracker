import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, formatCurrency, formatDate, formatMileage } from '../api/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ScrollReveal from '../components/ScrollReveal';
import Modal from '../components/Modal';
import DashboardRoadScene from '../components/DashboardRoadScene';

function countAlerts(badges) {
  if (!badges) return 0;
  return ['service', 'insurance', 'puc'].filter(
    (k) => badges[k]?.status === 'expired' || badges[k]?.status === 'expiring_soon'
  ).length;
}

export default function Dashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [remindersMap, setRemindersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    make: '',
    model: '',
    registration_number: '',
    current_mileage: '',
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadVehicles();
  }, []);

  async function loadVehicles() {
    try {
      const data = await api.getVehicles();
      setVehicles(data);

      const reminderPromises = data.map(async (v) => {
        try {
          const r = await api.getReminders(v.id);
          return [v.id, r];
        } catch {
          return [v.id, null];
        }
      });
      const results = await Promise.all(reminderPromises);
      setRemindersMap(Object.fromEntries(results));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddVehicle(e) {
    e.preventDefault();
    try {
      await api.createVehicle({
        ...form,
        current_mileage: parseInt(form.current_mileage, 10) || 0,
      });
      setShowAddModal(false);
      setForm({ make: '', model: '', registration_number: '', current_mileage: '' });
      loadVehicles();
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <LoadingSpinner message="Loading your vehicles..." />;

  const totalAlerts = vehicles.reduce((sum, v) => {
    const badges = remindersMap[v.id]?.badges;
    return sum + countAlerts(badges);
  }, 0);

  const overdueCount = vehicles.reduce((sum, v) => {
    const active = remindersMap[v.id]?.active || [];
    return sum + active.filter((r) => r.status === 'expired').length;
  }, 0);

  const statItems = [
    { icon: '🚗', cls: 'teal', label: 'Total Vehicles', value: vehicles.length },
    { icon: '🔔', cls: 'amber', label: 'Active Alerts', value: totalAlerts },
    { icon: '⚠️', cls: 'red', label: 'Overdue Items', value: overdueCount },
    {
      icon: '✓',
      cls: 'indigo',
      label: 'All Good',
      value: vehicles.length - vehicles.filter((v) => countAlerts(remindersMap[v.id]?.badges) > 0).length,
    },
  ];

  return (
    <div className="dashboard-page">
      <DashboardRoadScene />
      <div className="dashboard-page-content">
      <div className="page-header dashboard-enter-header">
        <div>
          <h1 className="page-title dashboard-enter-title">My Vehicles</h1>
          <p className="page-subtitle dashboard-enter-subtitle">
            {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} tracked
            {totalAlerts > 0 ? ` · ${totalAlerts} alert${totalAlerts !== 1 ? 's' : ''}` : ''}
          </p>
        </div>
        <button className="btn btn-primary dashboard-enter-action" onClick={() => setShowAddModal(true)}>
          + Add Vehicle
        </button>
      </div>

      {vehicles.length > 0 && (
        <div className="dashboard-stats">
          {statItems.map((stat, i) => (
            <div
              key={stat.label}
              className={`dashboard-stat dashboard-stat-enter dashboard-stat-enter-${i + 1}`}
            >
              <div className={`dashboard-stat-icon ${stat.cls}`}>{stat.icon}</div>
              <div className="dashboard-stat-info">
                <div className="label">{stat.label}</div>
                <div className="value">{stat.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {vehicles.length === 0 ? (
        <ScrollReveal variant="dash-up" delay={500}>
          <div className="empty-state panel">
            <div className="empty-state-icon">🚗</div>
            <p>No vehicles yet. Add your first vehicle to get started.</p>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              + Add Vehicle
            </button>
          </div>
        </ScrollReveal>
      ) : (
        <div className="card-grid">
          {vehicles.map((v, i) => {
            const reminders = remindersMap[v.id];
            const badges = reminders?.badges;
            const hasAlert = countAlerts(badges) > 0;

            return (
              <ScrollReveal key={v.id} variant="dash-up" delay={500 + i * 150}>
                <div
                  className={`vehicle-card ${hasAlert ? 'has-alert' : ''}`}
                  onClick={() => navigate(`/vehicles/${v.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/vehicles/${v.id}`)}
                >
                  <div className="vehicle-card-inner">
                    <div className="vehicle-card-header">
                      <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center' }}>
                        <div className="vehicle-card-icon">🚙</div>
                        <div>
                          <div className="vehicle-card-title">
                            {v.make} {v.model}
                          </div>
                          <div className="vehicle-card-reg">{v.registration_number}</div>
                        </div>
                      </div>
                    </div>
                    <div className="vehicle-card-stats">
                      <div className="stat-item">
                        <div className="stat-label">Mileage</div>
                        <div className="stat-value">{formatMileage(v.current_mileage)}</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-label">Last Service</div>
                        <div className="stat-value">{formatDate(v.last_service_date)}</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-label">Next Service</div>
                        <div className="stat-value">{formatDate(v.next_service_due_date)}</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-label">Last Cost</div>
                        <div className="stat-value">{formatCurrency(v.last_service_cost)}</div>
                      </div>
                    </div>
                    {badges && (
                      <div className="badge-row">
                        <StatusBadge status={badges.service?.status} label={`Service: ${badges.service?.label}`} />
                        <StatusBadge status={badges.insurance?.status} label={`Insurance: ${badges.insurance?.label}`} />
                        <StatusBadge status={badges.puc?.status} label={`PUC: ${badges.puc?.label}`} />
                      </div>
                    )}
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      <Modal id="add-vehicle-modal" title="Add Vehicle" isOpen={showAddModal} onClose={() => setShowAddModal(false)}>
        <form onSubmit={handleAddVehicle}>
          <div className="form-row">
            <div className="form-group">
              <label>Make</label>
              <input value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} placeholder="e.g. Hyundai" required />
            </div>
            <div className="form-group">
              <label>Model</label>
              <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="e.g. i20" required />
            </div>
          </div>
          <div className="form-group">
            <label>Registration Number</label>
            <input
              value={form.registration_number}
              onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
              placeholder="e.g. MH12AB1234"
              required
            />
          </div>
          <div className="form-group">
            <label>Current Mileage (km)</label>
            <input
              type="number"
              value={form.current_mileage}
              onChange={(e) => setForm({ ...form, current_mileage: e.target.value })}
              placeholder="e.g. 42500"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            Add Vehicle
          </button>
        </form>
      </Modal>
      </div>
    </div>
  );
}
