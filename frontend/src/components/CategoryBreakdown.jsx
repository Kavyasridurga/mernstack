import { formatCurrency } from '../utils/format';

export function CategoryBreakdown({ breakdown = [], totalExpense = 0, currency }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Expense Breakdown</h2>
      </div>

      {breakdown.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          No expenses recorded for this period yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {breakdown.map((item) => {
            const pct = totalExpense > 0 ? Math.round((item.total / totalExpense) * 100) : 0;
            return (
              <div key={item.category}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.875rem',
                  }}
                >
                  <span style={{ fontWeight: 500 }}>
                    {item.category}{' '}
                    <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                      ({item.count})
                    </span>
                  </span>
                  <span style={{ fontWeight: 600 }}>
                    {formatCurrency(item.total, currency)} ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pct}%`, background: 'var(--primary)' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
