import { useCallback, useEffect, useState } from 'react';
import { LogOut, Wallet } from 'lucide-react';
import { apiRequest } from './api/client';
import { AuthPage } from './components/AuthPage';
import { BudgetPanel } from './components/BudgetPanel';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { SummaryCards } from './components/SummaryCards';
import { TransactionFormModal } from './components/TransactionFormModal';
import { TransactionTable } from './components/TransactionTable';
import { useAuth } from './context/AuthContext';

function Dashboard() {
  const { user, logout, updateProfile } = useAuth();
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: 'All',
    sortBy: 'date',
    order: 'desc',
    page: 1,
  });

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [summary, setSummary] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        month,
        sortBy: filters.sortBy,
        order: filters.order,
        page: String(filters.page),
        limit: '10',
      });
      if (filters.type) params.set('type', filters.type);
      if (filters.category && filters.category !== 'All') params.set('category', filters.category);
      if (filters.search.trim()) params.set('search', filters.search.trim());

      const [txRes, sumRes, budRes] = await Promise.all([
        apiRequest(`/transactions?${params.toString()}`),
        apiRequest(`/transactions/summary?month=${month}`),
        apiRequest(`/budgets?month=${month}`),
      ]);

      setTransactions(txRes.data);
      setPagination(txRes.pagination);
      setSummary(sumRes.data);
      setBudgets(budRes.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [month, filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveTransaction = async (payload) => {
    if (editingTx) {
      await apiRequest(`/transactions/${editingTx._id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    } else {
      await apiRequest('/transactions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await loadData();
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await apiRequest(`/transactions/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete transaction');
    }
  };

  const handleSaveBudget = async (payload) => {
    await apiRequest('/budgets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await loadData();
  };

  const handleDeleteBudget = async (id) => {
    try {
      await apiRequest(`/budgets/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete budget');
    }
  };

  const handleExportCsv = () => {
    const header = ['Title', 'Type', 'Category', 'Amount', 'Date', 'Notes'];
    const rows = transactions.map((t) => [
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.type,
      t.category,
      t.amount,
      new Date(t.date).toISOString().slice(0, 10),
      `"${(t.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spendwise-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <Wallet size={18} />
            </div>
            <span>SpendWise</span>
          </div>

          <div className="nav-controls">
            <input
              type="month"
              className="input input-compact"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setFilters((f) => ({ ...f, page: 1 }));
              }}
              aria-label="Select month"
            />

            <select
              className="select input-compact"
              value={user.currency}
              onChange={(e) => updateProfile({ currency: e.target.value })}
              aria-label="Currency"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>

            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Hi, <strong style={{ color: 'var(--text)' }}>{user.name}</strong>
            </span>

            <button type="button" className="btn btn-outline" onClick={logout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {error && (
          <div className="alert alert-error" style={{ marginTop: '1rem' }}>
            {error}
          </div>
        )}

        <SummaryCards summary={summary} currency={user.currency} />

        <div className="dashboard-grid">
          <TransactionTable
            transactions={transactions}
            pagination={pagination}
            filters={filters}
            currency={user.currency}
            loading={loading}
            onFilterChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            onAdd={() => {
              setEditingTx(null);
              setModalOpen(true);
            }}
            onEdit={(tx) => {
              setEditingTx(tx);
              setModalOpen(true);
            }}
            onDelete={handleDeleteTransaction}
            onExportCsv={handleExportCsv}
          />

          <div className="side-stack">
            <BudgetPanel
              budgets={budgets}
              month={month}
              currency={user.currency}
              onSaveBudget={handleSaveBudget}
              onDeleteBudget={handleDeleteBudget}
            />
            <CategoryBreakdown
              breakdown={summary?.categoryBreakdown}
              totalExpense={summary?.totalExpense}
              currency={user.currency}
            />
          </div>
        </div>
      </main>

      <TransactionFormModal
        isOpen={modalOpen}
        initialData={editingTx}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTransaction}
      />
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-wrapper">
        <div style={{ color: 'var(--text-muted)' }}>Loading SpendWise...</div>
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthPage />;
}
