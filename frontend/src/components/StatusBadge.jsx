export default function StatusBadge({ status, label }) {
  const classMap = {
    valid: 'badge-valid',
    expiring_soon: 'badge-warning',
    expired: 'badge-danger',
  };

  const displayLabel =
    label ||
    {
      valid: 'Valid',
      expiring_soon: 'Expiring Soon',
      expired: 'Expired',
    }[status] ||
    status;

  return (
    <span className={`badge ${classMap[status] || 'badge-warning'}`}>
      <span className="badge-dot" />
      {displayLabel}
    </span>
  );
}
