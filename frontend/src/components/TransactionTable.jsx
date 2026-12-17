import { Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { CATEGORIES, formatCurrency, formatDate } from '../utils/format';

export function TransactionTable({
  transactions,
  pagination,
  filters,
  currency,
  loading,
  onFilterChange,
  onPageChange,
  onAdd,
  onEdit,
  onDelete,
  onExportCsv,
}) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Transactions</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={onExportCsv}
            disabled={transactions.length === 0}
          >
            <Download size={16} />
            CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={onAdd}>
            <Plus size={16} />
            Add
          </button>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: '0.7rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: '2.1rem' }}
            type="text"
            placeholder="Search title or notes..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
          />
        </div>

        <select
          className="select input-compact"
          value={filters.type}
          onChange={(e) => onFilterChange({ type: e.target.value, page: 1 })}
        >
          <option value="">All Types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <select
          className="select input-compact"
          value={filters.category}
          onChange={(e) => onFilterChange({ category: e.target.value, page: 1 })}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="select input-compact"
          value={`${filters.sortBy}:${filters.order}`}
          onChange={(e) => {
            const [sortBy, order] = e.target.value.split(':');
            onFilterChange({ sortBy, order, page: 1 });
          }}
        >
          <option value="date:desc">Newest First</option>
          <option value="date:asc">Oldest First</option>
          <option value="amount:desc">Highest Amount</option>
          <option value="amount:asc">Lowest Amount</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Loading transactions...</div>
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <p style={{ marginBottom: '0.75rem' }}>No transactions match your filters.</p>
          <button type="button" className="btn btn-primary" onClick={onAdd}>
            <Plus size={16} />
            Add First Transaction
          </button>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{tx.title}</div>
                      {tx.notes && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {tx.notes}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge">{tx.category}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatDate(tx.date)}
                    </td>
                    <td
                      className={tx.type === 'income' ? 'amount-income' : 'amount-expense'}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn-icon"
                        title="Edit"
                        onClick={() => onEdit(tx)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-danger-ghost"
                        title="Delete"
                        onClick={() => onDelete(tx._id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <span>
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </span>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={pagination.page <= 1}
                  onClick={() => onPageChange(pagination.page - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => onPageChange(pagination.page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
