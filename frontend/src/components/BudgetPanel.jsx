import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CATEGORIES, formatCurrency } from '../utils/format';

const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c !== 'Salary' && c !== 'Freelance');

export function BudgetPanel({ budgets, month, currency, onSaveBudget, onDeleteBudget }) {
  const [category, setCategory] = useState('Food');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const numLimit = Number(limit);
    if (!Number.isFinite(numLimit) || numLimit < 1) {
      return setError('Budget limit must be at least 1.');
    }
    setSaving(true);
    try {
      await onSaveBudget({ category, month, limit: numLimit });
      setLimit('');
    } catch (err) {
      setError(err.message || 'Failed to save budget');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Monthly Budgets ({month})</h2>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}
      >
        <select
          className="select"
          style={{ flex: '1 1 110px' }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          className="input"
          style={{ flex: '1 1 90px' }}
          type="number"
          min="1"
          step="1"
          placeholder="Limit"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Plus size={16} />
          Set
        </button>
      </form>

      {budgets.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          No category budgets set for {month}. Add one above to track spending limits.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {budgets.map((b) => {
            const pct = Math.min(100, b.percentage || 0);
            const barColor =
              b.percentage >= 100
                ? 'var(--danger)'
                : b.percentage >= 75
                ? 'var(--warning)'
                : 'var(--success)';

            return (
              <div key={b._id}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.875rem',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{b.category}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ color: b.percentage >= 100 ? 'var(--danger)' : 'var(--text-muted)' }}>
                      {formatCurrency(b.spent, currency)} / {formatCurrency(b.limit, currency)} ({b.percentage}%)
                    </span>
                    <button
                      type="button"
                      className="btn-danger-ghost"
                      title="Delete budget"
                      onClick={() => onDeleteBudget(b._id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pct}%`, background: barColor }}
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
