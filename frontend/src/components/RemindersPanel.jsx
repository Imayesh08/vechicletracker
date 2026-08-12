import StatusBadge from './StatusBadge';
import ScrollReveal from './ScrollReveal';

export default function RemindersPanel({ reminders }) {
  if (!reminders) return <div className="empty-state">No reminder data</div>;

  const { active, badges } = reminders;

  return (
    <>
      <ScrollReveal variant="fade-up">
        <div className="panel">
          <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
            Status Overview
          </h3>
          <div className="summary-cards">
            {badges &&
              Object.entries(badges).map(([key, badge], i) => (
                <ScrollReveal key={key} variant="fade-scale" delay={i * 120}>
                  <div className="summary-card">
                    <div className="label">{key.charAt(0).toUpperCase() + key.slice(1)}</div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <StatusBadge status={badge.status} label={badge.label} />
                    </div>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                      {badge.message}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal variant="fade-up" delay={100}>
        <div className="panel">
          <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
            Active Reminders
          </h3>
          {active?.length === 0 ? (
            <div className="empty-state">
              <p>All clear! No active reminders.</p>
            </div>
          ) : (
            active.map((r, i) => (
              <ScrollReveal key={i} variant="fade-up" delay={i * 100}>
                <div className={`reminder-banner ${r.status === 'expired' ? 'danger' : ''}`} style={{ marginBottom: '0.75rem' }}>
                  <span className="reminder-banner-icon">{r.status === 'expired' ? '🔴' : '🟡'}</span>
                  <div className="reminder-banner-text">
                    <strong>
                      {r.type.charAt(0).toUpperCase() + r.type.slice(1)} — {r.label}
                    </strong>
                    {r.message}
                  </div>
                </div>
              </ScrollReveal>
            ))
          )}
        </div>
      </ScrollReveal>

      <ScrollReveal variant="fade-up" delay={200}>
        <div className="panel">
          <h3 className="panel-title" style={{ marginBottom: '0.75rem' }}>
            Reminder Thresholds
          </h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Trigger</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Service</td>
                <td>14 days before due date OR 500 km before due mileage</td>
              </tr>
              <tr>
                <td>Insurance</td>
                <td>30 days and 7 days before expiry</td>
              </tr>
              <tr>
                <td>PUC</td>
                <td>15 days and 3 days before expiry</td>
              </tr>
            </tbody>
          </table>
        </div>
      </ScrollReveal>
    </>
  );
}
