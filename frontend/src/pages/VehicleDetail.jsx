import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, formatDate, formatMileage } from '../api/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ScrollReveal from '../components/ScrollReveal';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import ServiceHistory from '../components/ServiceHistory';
import RepairHistory from '../components/RepairHistory';
import ExpenseReport from '../components/ExpenseReport';
import InsurancePuc from '../components/InsurancePuc';
import RemindersPanel from '../components/RemindersPanel';

const TABS = [
  { id: 'service', label: 'Service History' },
  { id: 'repair', label: 'Repair History' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'compliance', label: 'Insurance & PUC' },
  { id: 'reminders', label: 'Reminders' },
];

function VehicleHero({ vehicle, reminders, badges }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.15 });

  return (
    <div ref={ref} className={`vehicle-hero hero-reveal${isVisible ? ' is-visible' : ''}`}>
      <div className="vehicle-hero-main">
        <div className="vehicle-hero-icon">🚗</div>
        <div className={`vehicle-hero-content hero-stagger${isVisible ? ' is-visible' : ''}`}>
          <h1 className="page-title">{vehicle.make} {vehicle.model}</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>{vehicle.registration_number}</p>
          <div className="vehicle-hero-meta">
            <div className="vehicle-hero-meta-item">
              <span className="meta-label">Mileage</span>
              <span className="meta-value">{formatMileage(vehicle.current_mileage)}</span>
            </div>
            {vehicle.purchase_date && (
              <div className="vehicle-hero-meta-item">
                <span className="meta-label">Purchased</span>
                <span className="meta-value">{formatDate(vehicle.purchase_date)}</span>
              </div>
            )}
            {reminders?.active?.length > 0 && (
              <div className="vehicle-hero-meta-item">
                <span className="meta-label">Alerts</span>
                <span className="meta-value" style={{ color: 'var(--color-warning)' }}>
                  {reminders.active.length} active
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      {badges && (
        <div className={`badge-row hero-badges-stagger${isVisible ? ' is-visible' : ''}`} style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
          <StatusBadge status={badges.service?.status} label={`Service: ${badges.service?.label}`} />
          <StatusBadge status={badges.insurance?.status} label={`Insurance: ${badges.insurance?.label}`} />
          <StatusBadge status={badges.puc?.status} label={`PUC: ${badges.puc?.label}`} />
        </div>
      )}
    </div>
  );
}

export default function VehicleDetail() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [reminders, setReminders] = useState(null);
  const [activeTab, setActiveTab] = useState('service');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  async function loadData() {
    try {
      const [v, r] = await Promise.all([api.getVehicle(id), api.getReminders(id)]);
      setVehicle(v);
      setReminders(r);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner message="Loading vehicle details..." />;
  if (!vehicle) return <div className="empty-state panel"><div className="empty-state-icon">🔍</div><p>Vehicle not found</p></div>;

  const badges = reminders?.badges;

  return (
    <>
      <ScrollReveal variant="fade-up">
        <Link to="/" className="back-link">← Back to Dashboard</Link>
      </ScrollReveal>

      <VehicleHero vehicle={vehicle} reminders={reminders} badges={badges} />

      {reminders?.active?.length > 0 && (
        <ScrollReveal variant="fade-up" delay={100}>
          <div className={`reminder-banner ${reminders.active.some((r) => r.status === 'expired') ? 'danger' : ''}`}>
            <span className="reminder-banner-icon">⚠️</span>
            <div className="reminder-banner-text">
              <strong>Active Reminders ({reminders.active.length})</strong>
              {reminders.active.map((r, i) => (
                <div key={i}>{r.message}</div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal variant="fade-up" delay={80}>
        <div className="tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </ScrollReveal>

      <div key={activeTab}>
        {activeTab === 'service' && <ServiceHistory vehicleId={id} onUpdate={loadData} />}
        {activeTab === 'repair' && <RepairHistory vehicleId={id} />}
        {activeTab === 'expenses' && <ExpenseReport vehicleId={id} />}
        {activeTab === 'compliance' && <InsurancePuc vehicleId={id} onUpdate={loadData} />}
        {activeTab === 'reminders' && <RemindersPanel reminders={reminders} />}
      </div>
    </>
  );
}
