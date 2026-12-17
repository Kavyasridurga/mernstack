import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, toDateInputValue } from '../utils/format';

export function TransactionFormModal({ isOpen, initialData, onClose, onSave }) {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: toDateInputValue(),
    notes: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        amount: String(initialData.amount ?? ''),
        type: initialData.type || 'expense',
        category: initialData.category || 'Food',
        date: toDateInputValue(initialData.date),
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        title: '',
        amount: '',
        type: 'expense',
        category: 'Food',
        date: toDateInputValue(),
        notes: '',
      });
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const numAmount = Number(form.amount);
    if (form.title.trim().length < 2) {
      return setError('Title must be at least 2 characters.');
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      return setError('Amount must be a positive number.');
    }

    setSaving(true);
    try {
      await onSave({
        title: form.title.trim(),
        amount: numAmount,
        type: form.type,
        category: form.category,
        date: form.date,
        notes: form.notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="card-header">
          <h2 className="card-title">{initialData ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="tx-title">Title</label>
            <input
              id="tx-title"
              className="input"
              type="text"
              placeholder="e.g., Groceries, Internship Stipend"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="field">
              <label htmlFor="tx-type">Type</label>
              <select
                id="tx-type"
                className="select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="tx-amount">Amount</label>
              <input
                id="tx-amount"
                className="input"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="field">
              <label htmlFor="tx-category">Category</label>
              <select
                id="tx-category"
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tx-date">Date</label>
              <input
                id="tx-date"
                className="input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="tx-notes">Notes (optional)</label>
            <textarea
              id="tx-notes"
              className="input"
              rows={2}
              maxLength={300}
              placeholder="Optional context..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initialData ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
