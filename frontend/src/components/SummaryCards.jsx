import { ArrowDownLeft, ArrowUpRight, ListOrdered, Wallet } from 'lucide-react';
import { formatCurrency } from '../utils/format';

export function SummaryCards({ summary, currency }) {
  const { totalIncome = 0, totalExpense = 0, balance = 0, transactionCount = 0 } = summary || {};

  const cards = [
    {
      label: 'Net Balance',
      value: formatCurrency(balance, currency),
      icon: Wallet,
      color: balance >= 0 ? 'var(--primary)' : 'var(--danger)',
      bg: balance >= 0 ? 'var(--primary-soft)' : 'var(--danger-soft)',
    },
    {
      label: 'Total Income',
      value: formatCurrency(totalIncome, currency),
      icon: ArrowDownLeft,
      color: 'var(--success)',
      bg: 'var(--success-soft)',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(totalExpense, currency),
      icon: ArrowUpRight,
      color: 'var(--danger)',
      bg: 'var(--danger-soft)',
    },
    {
      label: 'Transactions',
      value: String(transactionCount),
      icon: ListOrdered,
      color: '#0284c7',
      bg: '#e0f2fe',
    },
  ];

  return (
    <div className="summary-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div className="card stat-card" key={card.label}>
            <div>
              <div className="stat-label">{card.label}</div>
              <div className="stat-value" style={{ color: card.label === 'Net Balance' ? card.color : undefined }}>
                {card.value}
              </div>
            </div>
            <div className="stat-icon" style={{ background: card.bg, color: card.color }}>
              <Icon size={20} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
