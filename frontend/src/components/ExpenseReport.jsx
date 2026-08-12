import { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { api, formatCurrency } from '../api/api';
import ScrollReveal from './ScrollReveal';
import { useTheme } from '../hooks/useTheme';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

const CATEGORY_COLORS = {
  service: '#2563eb',
  repair: '#d97706',
  insurance: '#16a34a',
  puc: '#64748b',
};

const CATEGORY_LABELS = {
  service: 'Service',
  repair: 'Repair',
  insurance: 'Insurance',
  puc: 'PUC',
};

export default function ExpenseReport({ vehicleId }) {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ from: '', to: '', category: '' });

  useEffect(() => {
    loadExpenses();
  }, [vehicleId, filter]);

  async function loadExpenses() {
    try {
      const params = {};
      if (filter.from) params.from = filter.from;
      if (filter.to) params.to = filter.to;
      if (filter.category) params.category = filter.category;
      const result = await api.getExpenses(vehicleId, params);
      setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div>Loading...</div>;
  if (!data) return <div className="empty-state">Unable to load expenses</div>;

  const { summary, expenses } = data;

  const categoryChartData = {
    labels: Object.keys(summary.byCategory).map((k) => CATEGORY_LABELS[k] || k),
    datasets: [
      {
        data: Object.values(summary.byCategory),
        backgroundColor: Object.keys(summary.byCategory).map((k) => CATEGORY_COLORS[k] || '#94a3b8'),
        borderWidth: 0,
      },
    ],
  };

  const timeChartData = {
    labels: summary.byMonth.map((m) => {
      const [year, month] = m.month.split('-');
      return `${month}/${year}`;
    }),
    datasets: [
      {
        label: 'Expenses (₹)',
        data: summary.byMonth.map((m) => m.amount),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const chartLegendColor = isDark ? '#94a3b8' : undefined;
  const chartGridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : undefined;
  const chartTickColor = isDark ? '#94a3b8' : undefined;

  return (
    <>
      <div className="summary-cards">
        <ScrollReveal variant="fade-scale" delay={0}>
          <div className="summary-card">
            <div className="label">Total Expenses</div>
            <div className="value">{formatCurrency(summary.total)}</div>
          </div>
        </ScrollReveal>
        <ScrollReveal variant="fade-scale" delay={120}>
          <div className="summary-card">
            <div className="label">Records</div>
            <div className="value">{summary.count}</div>
          </div>
        </ScrollReveal>
        {Object.entries(summary.byCategory).map(([cat, amount], i) => (
          <ScrollReveal key={cat} variant="fade-scale" delay={(i + 2) * 120}>
            <div className="summary-card">
              <div className="label">{CATEGORY_LABELS[cat] || cat}</div>
              <div className="value">{formatCurrency(amount)}</div>
            </div>
          </ScrollReveal>
        ))}
      </div>

      <ScrollReveal variant="fade-up" delay={80}>
      <div className="panel" style={{ marginBottom: '1rem' }}>
        <div className="form-row">
          <div className="form-group">
            <label>From</label>
            <input type="date" value={filter.from} onChange={(e) => setFilter({ ...filter, from: e.target.value })} />
          </div>
          <div className="form-group">
            <label>To</label>
            <input type="date" value={filter.to} onChange={(e) => setFilter({ ...filter, to: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value })}>
              <option value="">All</option>
              <option value="service">Service</option>
              <option value="repair">Repair</option>
              <option value="insurance">Insurance</option>
              <option value="puc">PUC</option>
            </select>
          </div>
        </div>
      </div>
      </ScrollReveal>

      <div className="chart-grid">
        <ScrollReveal variant="fade-scale" delay={0}>
        <div className="panel">
          <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
            Cost by Category
          </h3>
          <div className="chart-container">
            {Object.keys(summary.byCategory).length > 0 ? (
              <Doughnut
                data={categoryChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom', labels: { color: chartLegendColor } } },
                }}
              />
            ) : (
              <div className="empty-state">No data</div>
            )}
          </div>
        </div>
        </ScrollReveal>
        <ScrollReveal variant="fade-scale" delay={150}>
        <div className="panel">
          <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
            Expenses Over Time
          </h3>
          <div className="chart-container">
            {summary.byMonth.length > 0 ? (
              <Line
                data={timeChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: {
                      ticks: { color: chartTickColor },
                      grid: { color: chartGridColor },
                    },
                    y: {
                      ticks: {
                        color: chartTickColor,
                        callback: (v) => `₹${v.toLocaleString('en-IN')}`,
                      },
                      grid: { color: chartGridColor },
                    },
                  },
                }}
              />
            ) : (
              <div className="empty-state">No data</div>
            )}
          </div>
        </div>
        </ScrollReveal>
      </div>

      <ScrollReveal variant="fade-up" delay={100}>
      <div className="panel" style={{ marginTop: '1.25rem' }}>
        <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
          All Expenses
        </h3>
        {expenses.length === 0 ? (
          <div className="empty-state">No expenses found</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e, i) => (
                <tr key={i}>
                  <td>{e.expense_date?.split('T')[0]?.split('-').reverse().join('/')}</td>
                  <td>
                    <span className={`badge badge-${e.category === 'service' ? 'valid' : 'warning'}`}>
                      {CATEGORY_LABELS[e.category] || e.category}
                    </span>
                  </td>
                  <td>{e.description}</td>
                  <td>{formatCurrency(e.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      </ScrollReveal>
    </>
  );
}
